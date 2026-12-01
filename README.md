# Zenith Desk — AI-Powered Support Ticket Management Platform

A production-grade, full-stack enterprise support ticket management system featuring role-based workflows, automated NLP category prediction, live audit trails, and operational analytics.

---

## 1. Technology Stack

* **Frontend:** React 18, TypeScript, Tailwind CSS, Vite, Axios, Lucide React.
* **Backend:** Python 3.11+, FastAPI, SQLAlchemy, Pydantic v2, Uvicorn.
* **Database:** Relational SQLite / MySQL via SQLAlchemy ORM.
* **Machine Learning:** Scikit-Learn (TF-IDF Vectorizer + Classifier serialized with Joblib).
* **Testing:** Pytest, HTTPX TestClient.

---

## 2. Key Features & Workflows

### A. Customer Portal
* **Account Registration & Login:** JWT-based secure authentication.
* **Submit Support Ticket:** Form with debounced real-time AI domain classification preview.
* **My Tickets:** View personal tickets with real-time status updates and live search.
* **Ticket Timeline:** Track resolution progress and history without exposing internal notes.

### B. Support Staff & Admin Workspace
* **Triage Ticket Queue:** Multi-factor filtering (Status, Priority, Category), instant search, and quick status tabs (`Open`, `In Progress`, `Urgent`, `Resolved`).
* **Staff Workbench:** Update ticket status, severity priority, override AI category, and log internal notes.
* **Ticket Assignment:** Assign tickets to specific support agents.
* **Audit Trail:** Automatic historical logging of all status transitions and staff actions.
* **Operations Analytics Dashboard:** Database-calculated KPIs, 7-day ingestion volume trends, domain breakdown, and high-priority queues.

---

## 3. Getting Started & Setup

### Prerequisites
* Python 3.11 or higher
* Node.js v18+ and npm

### Backend Setup
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate      # On Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Backend API will be running at `http://localhost:8000` (Swagger UI at `/docs`).

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend application will be running at `http://localhost:5173`.

---

## 4. Demo Accounts

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Staff / Agent** | `staff.test@example.com` | `StaffPass123` | Full queue triage, status updates, analytics dashboard |
| **Customer** | `customer.test@example.com` | `Customer123!` | Create tickets, view personal tickets |

---

## 5. Automated Tests

Run the backend Pytest test suite:
```bash
cd backend
.\venv\Scripts\pytest.exe tests
```
Output:
```
tests/test_analytics.py ..
tests/test_auth.py .....
tests/test_ml.py ..
tests/test_tickets.py ..
======================== 11 passed in 4.39s ========================
```
