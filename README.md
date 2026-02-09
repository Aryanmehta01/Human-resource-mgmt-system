## HRMS Lite

A lightweight Human Resource Management System (HRMS Lite) for managing employees and daily attendance.

### Tech Stack

- **Backend**: FastAPI (Python) + SQLite via SQLAlchemy
- **Frontend**: React + Vite + TypeScript + Tailwind CSS

This stack is quick to develop, easy to reason about, and straightforward to deploy (e.g. Vercel for frontend, Render/Railway for backend).

### Running Locally

1. **Backend**
   - Create and activate a Python 3.11+ virtualenv.
   - Install dependencies:
     - `cd backend`
     - `pip install -r requirements.txt`
   - Run the API:
     - `uvicorn app.main:app --reload --port 8000`
   - Open the docs at `http://localhost:8000/docs`.

2. **Frontend**
   - `cd frontend`
   - Install dependencies: `npm install`
   - Start dev server: `npm run dev`
   - Open the URL shown in the terminal (default `http://localhost:5173`).

3. **Configuration**
   - The frontend expects the backend at `http://localhost:8000` by default.
   - To point to a hosted backend, create `frontend/.env` with:
     - `VITE_API_BASE_URL=https://your-backend-url`

    - cd backend
    - python3 -m venv .venv
    - source .venv/bin/activate
    - pip install -r requirements.txt

    - uvicorn app.main:app --reload --host 127.0.0.1 --port 8000



