from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def pretty(label, resp):
    try:
        body = resp.json()
    except Exception:
        body = resp.text
    print(f"\n== {label} ==\nStatus: {resp.status_code}\n{body}\n")


def run():
    pretty('HEALTH', client.get('/health'))

    emp_payload = {
        'employee_id': 'SMK1',
        'full_name': 'Smoke Tester',
        'email': 'smoke.tester@example.com',
        'department': 'QA'
    }
    pretty('CREATE EMPLOYEE', client.post('/employees', json=emp_payload))
    pretty('LIST EMPLOYEES', client.get('/employees'))

    att_payload = {'employee_id': 'SMK1', 'date': '2026-02-09', 'status': 'Present'}
    pretty('CREATE ATTENDANCE', client.post('/attendance', json=att_payload))
    pretty('LIST ATTENDANCE', client.get('/attendance'))

    leave_payload = {'employee_id': 'SMK1', 'start_date': '2026-03-01', 'end_date': '2026-03-05', 'type': 'Annual', 'reason': 'Vacation'}
    pretty('CREATE LEAVE', client.post('/leave', json=leave_payload))
    pretty('LIST LEAVE', client.get('/leave'))

    payroll_payload = {'employee_id': 'SMK1', 'period': '2026-02', 'base_salary': 3000, 'bonus': 100, 'deductions': 10}
    pretty('CREATE PAYROLL', client.post('/payroll', json=payroll_payload))
    pretty('LIST PAYROLL', client.get('/payroll'))

    job_payload = {'title': 'Test Job', 'department': 'QA'}
    pretty('CREATE JOB', client.post('/jobs', json=job_payload))
    pretty('LIST JOBS', client.get('/jobs'))

    cand_payload = {'full_name': 'Cand One', 'email': 'cand.one@example.com', 'job_id': 1}
    pretty('CREATE CANDIDATE', client.post('/candidates', json=cand_payload))
    pretty('LIST CANDIDATES', client.get('/candidates'))

    pretty('UPDATE CANDIDATE STATUS', client.patch('/candidates/1/status', json={'status': 'Interviewing'}))

    perf_payload = {'employee_id': 'SMK1', 'period': '2026-Q1', 'rating': 5, 'notes': 'Great'}
    pretty('CREATE PERFORMANCE', client.post('/performance', json=perf_payload))
    pretty('LIST PERFORMANCE', client.get('/performance'))


if __name__ == '__main__':
    run()
