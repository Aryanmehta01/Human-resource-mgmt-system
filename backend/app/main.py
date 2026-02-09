from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import date


app = FastAPI(title="HRMS Lite API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EmployeeBase(BaseModel):
    employee_id: str = Field(..., min_length=1, max_length=50)
    full_name: str = Field(..., min_length=1, max_length=200)
    email: EmailStr
    department: str = Field(..., min_length=1, max_length=100)


class EmployeeCreate(EmployeeBase):
    pass


class Employee(EmployeeBase):
    id: int

    class Config:
        from_attributes = True


class AttendanceBase(BaseModel):
    employee_id: str
    date: date
    status: str = Field(..., pattern="^(Present|Absent)$")


class AttendanceCreate(AttendanceBase):
    pass


class Attendance(AttendanceBase):
    id: int

    class Config:
        from_attributes = True


class LeaveBase(BaseModel):
    employee_id: str
    start_date: date
    end_date: date
    type: str = Field(..., min_length=1, max_length=50)
    reason: Optional[str] = Field(None, max_length=500)


class LeaveCreate(LeaveBase):
    pass


class Leave(LeaveBase):
    id: int
    status: str = Field(..., pattern="^(Pending|Approved|Rejected)$")

    class Config:
        from_attributes = True


class LeaveStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(Pending|Approved|Rejected)$")


class PayrollBase(BaseModel):
    employee_id: str
    period: str = Field(..., pattern=r"^\d{4}-\d{2}$")  # YYYY-MM
    base_salary: float = Field(..., ge=0)
    bonus: float = Field(0, ge=0)
    deductions: float = Field(0, ge=0)


class PayrollRecord(PayrollBase):
    id: int
    net_pay: float

    class Config:
        from_attributes = True


class JobOpeningBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    department: str = Field(..., min_length=1, max_length=100)
    status: str = Field("Open", pattern="^(Open|Closed)$")


class JobOpening(JobOpeningBase):
    id: int

    class Config:
        from_attributes = True


class CandidateBase(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=200)
    email: EmailStr
    job_id: int


class Candidate(CandidateBase):
    id: int
    status: str = Field(
        "Applied",
        pattern="^(Applied|Interviewing|Offered|Hired|Rejected)$",
    )

    class Config:
        from_attributes = True


class CandidateStatusUpdate(BaseModel):
    status: str = Field(
        ...,
        pattern="^(Applied|Interviewing|Offered|Hired|Rejected)$",
    )


class PerformanceReviewBase(BaseModel):
    employee_id: str
    period: str = Field(..., min_length=1, max_length=50)
    rating: int = Field(..., ge=1, le=5)
    notes: Optional[str] = Field(None, max_length=500)


class PerformanceReview(PerformanceReviewBase):
    id: int

    class Config:
        from_attributes = True


employees_db: List[Employee] = []
attendance_db: List[Attendance] = []
leave_db: List[Leave] = []
payroll_db: List[PayrollRecord] = []
job_openings_db: List[JobOpening] = []
candidates_db: List[Candidate] = []
performance_db: List[PerformanceReview] = []
_employee_pk = 1
_attendance_pk = 1
_leave_pk = 1
_payroll_pk = 1
_job_pk = 1
_candidate_pk = 1
_performance_pk = 1


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/employees", response_model=Employee, status_code=status.HTTP_201_CREATED)
def create_employee(payload: EmployeeCreate):
    global _employee_pk
    if any(e.employee_id == payload.employee_id for e in employees_db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee ID already exists",
        )
    if any(e.email == payload.email for e in employees_db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee with this email already exists",
        )

    employee = Employee(id=_employee_pk, **payload.model_dump())
    _employee_pk += 1
    employees_db.append(employee)
    return employee


@app.get("/employees", response_model=List[Employee])
def list_employees():
    return employees_db


@app.delete("/employees/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(employee_id: str):
    global employees_db
    existing = [e for e in employees_db if e.employee_id == employee_id]
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    employees_db = [e for e in employees_db if e.employee_id != employee_id]
    return


@app.post(
    "/attendance",
    response_model=Attendance,
    status_code=status.HTTP_201_CREATED,
)
def mark_attendance(payload: AttendanceCreate):
    global _attendance_pk
    if not any(e.employee_id == payload.employee_id for e in employees_db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee does not exist",
        )
    attendance = Attendance(id=_attendance_pk, **payload.model_dump())
    _attendance_pk += 1
    attendance_db.append(attendance)
    return attendance


@app.get("/attendance", response_model=List[Attendance])
def list_attendance(
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
):
    results = attendance_db
    if date_from is not None:
        results = [a for a in results if a.date >= date_from]
    if date_to is not None:
        results = [a for a in results if a.date <= date_to]
    return results


@app.get("/attendance/{employee_id}", response_model=List[Attendance])
def get_attendance_for_employee(employee_id: str):
    if not any(e.employee_id == employee_id for e in employees_db):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found",
        )
    return [a for a in attendance_db if a.employee_id == employee_id]


@app.post("/leave", response_model=Leave, status_code=status.HTTP_201_CREATED)
def create_leave(payload: LeaveCreate):
    global _leave_pk
    if not any(e.employee_id == payload.employee_id for e in employees_db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee does not exist",
        )
    leave = Leave(id=_leave_pk, status="Pending", **payload.model_dump())
    _leave_pk += 1
    leave_db.append(leave)
    return leave


@app.get("/leave", response_model=List[Leave])
def list_leave():
    return leave_db


@app.patch("/leave/{leave_id}/status", response_model=Leave)
def update_leave_status(leave_id: int, payload: LeaveStatusUpdate):
    for i, leave in enumerate(leave_db):
        if leave.id == leave_id:
            updated = leave.model_copy(update={"status": payload.status})
            leave_db[i] = updated
            return updated
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leave not found")


@app.post(
    "/payroll",
    response_model=PayrollRecord,
    status_code=status.HTTP_201_CREATED,
)
def create_payroll_record(payload: PayrollBase):
    global _payroll_pk
    if not any(e.employee_id == payload.employee_id for e in employees_db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee does not exist",
        )
    net_pay = payload.base_salary + payload.bonus - payload.deductions
    record = PayrollRecord(id=_payroll_pk, net_pay=net_pay, **payload.model_dump())
    _payroll_pk += 1
    payroll_db.append(record)
    return record


@app.get("/payroll", response_model=List[PayrollRecord])
def list_payroll(employee_id: Optional[str] = None, period: Optional[str] = None):
    results = payroll_db
    if employee_id is not None:
        results = [p for p in results if p.employee_id == employee_id]
    if period is not None:
        results = [p for p in results if p.period == period]
    return results


@app.post("/jobs", response_model=JobOpening, status_code=status.HTTP_201_CREATED)
def create_job(payload: JobOpeningBase):
    global _job_pk
    job = JobOpening(id=_job_pk, **payload.model_dump())
    _job_pk += 1
    job_openings_db.append(job)
    return job


@app.get("/jobs", response_model=List[JobOpening])
def list_jobs():
    return job_openings_db


@app.post(
    "/candidates",
    response_model=Candidate,
    status_code=status.HTTP_201_CREATED,
)
def create_candidate(payload: CandidateBase):
    global _candidate_pk
    if not any(j.id == payload.job_id for j in job_openings_db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Job opening does not exist",
        )
    candidate = Candidate(
        id=_candidate_pk,
        status="Applied",
        **payload.model_dump(),
    )
    _candidate_pk += 1
    candidates_db.append(candidate)
    return candidate


@app.get("/candidates", response_model=List[Candidate])
def list_candidates():
    return candidates_db


@app.patch("/candidates/{candidate_id}/status", response_model=Candidate)
def update_candidate_status(candidate_id: int, payload: CandidateStatusUpdate):
    for i, cand in enumerate(candidates_db):
        if cand.id == candidate_id:
            updated = cand.model_copy(update={"status": payload.status})
            candidates_db[i] = updated
            return updated
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found"
    )


@app.post(
    "/performance",
    response_model=PerformanceReview,
    status_code=status.HTTP_201_CREATED,
)
def create_performance_review(payload: PerformanceReviewBase):
    global _performance_pk
    if not any(e.employee_id == payload.employee_id for e in employees_db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee does not exist",
        )
    review = PerformanceReview(id=_performance_pk, **payload.model_dump())
    _performance_pk += 1
    performance_db.append(review)
    return review


@app.get("/performance", response_model=List[PerformanceReview])
def list_performance(employee_id: Optional[str] = None):
    if employee_id is None:
        return performance_db
    return [r for r in performance_db if r.employee_id == employee_id]


