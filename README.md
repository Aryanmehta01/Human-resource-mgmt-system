## HRMS Lite

A lightweight Human Resource Management System (HRMS Lite) for managing employees and daily attendance.

### Tech Stack

- **Backend**: FastAPI (Python) + SQLite via SQLAlchemy
- **Frontend**: React + Vite + TypeScript + Tailwind CSS

This stack is quick to develop, easy to reason about, and straightforward to deploy (e.g. Vercel for frontend, Render/Railway for backend).

### Deploying the Frontend to Vercel

This repository is organized as a monorepo. The frontend lives in the `frontend/` folder and is configured to deploy on Vercel as a static site.

1. Sign in to Vercel and create a new project from this repository.
2. Vercel will run the root `build` script (see `package.json`) which installs frontend deps and builds `frontend/`.
3. In the Vercel project settings, add an environment variable to point the frontend to your backend API (if hosted elsewhere):
  - `VITE_API_BASE_URL` = `https://your-backend-url` (or `http://localhost:8000` for local testing)
4. The default `vercel.json` in the repo tells Vercel to serve `frontend/dist` as the site output.

Note: This configuration deploys only the frontend to Vercel. The FastAPI backend should be deployed separately (Render, Railway, Fly, or Heroku are good options) and the resulting base URL set as `VITE_API_BASE_URL` in Vercel.

If you want, I can also add a small `api/` serverless shim for some endpoints on Vercel, but a full FastAPI deployment is better on a dedicated Python host.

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



