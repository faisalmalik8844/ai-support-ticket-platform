# System Architecture Documentation

## 1. High-Level Architecture Overview

The **AI-Powered Support Ticket Management Platform** is structured as a decoupled, multi-tier client-server architecture:

```
┌────────────────────────────────────────────────────────┐
│                   React + TypeScript                   │
│        (Tailwind CSS, Vite, Axios, Lucide Icons)       │
└───────────────────────────┬────────────────────────────┘
                            │ HTTP / JSON + JWT Bearer
                            ▼
┌────────────────────────────────────────────────────────┐
│                   FastAPI Application                  │
│  ├── /api/auth       (OAuth2 Password, JWT, /me)       │
│  ├── /api/tickets    (CRUD, RBAC, Filters, Audit)      │
│  ├── /api/ml         (Scikit-Learn Classifier Service) │
│  └── /api/analytics  (KPIs, Trends, Metrics Aggregation│
└──────────────┬──────────────────────────┬──────────────┘
               │                          │
               ▼                          ▼
┌─────────────────────────────┐ ┌────────────────────────┐
│      SQLite Database        │ │  Saved ML Artifacts    │
│  ├── users                  │ │  ├── tfidf_vectorizer  │
│  ├── tickets                │ │  └── ticket_classifier │
│  └── ticket_history (audit) │ └────────────────────────┘
└─────────────────────────────┘
```

---

## 2. Security & Role-Based Access Control (RBAC)

1. **Authentication:**
   - Password hashing with **Argon2 / pwdlib** (no plaintext passwords).
   - Stateless JWT tokens signed with **HMAC-SHA256 (`HS256`)**.
   - Standard OAuth2 password flow with `Bearer` tokens.

2. **Server-Side Authorization Enforced on Endpoints:**
   - **Customer Role:**
     - Can only view tickets where `Ticket.created_by == current_user.id`.
     - Cross-customer access attempts return `HTTP 404 Not Found` (preventing ID enumeration).
     - Cannot access staff-only endpoints (`PATCH /tickets/{id}`, `POST /tickets/{id}/assign`, `GET /analytics/*`).
   - **Staff / Admin Role:**
     - Global access to ticket queue.
     - Can update `status`, `priority`, `final_category`, `assigned_to`, and internal resolution notes.
     - Access to operational analytics summary and trend reporting.

---

## 3. Real-Time ML Classification & Priority Logic

1. **Text Preprocessing:**
   - Lowercases input, strips URLs, removes non-alphabetic characters, and normalizes whitespace.
2. **TF-IDF Vectorization:**
   - Extracts character and word n-grams matching the model training distribution.
3. **Multinomial Naive Bayes / SGD Classifier:**
   - Predicts one of 4 target domains: `Billing`, `Technical`, `Account`, `General`.
4. **Transparent Rule-Based Urgency Baseline:**
   - Scans ticket content against documented high-severity keywords (`urgent`, `critical`, `outage`, `fail`, `crash`, `error 500`) to assign initial `High` priority, or `Low` for cosmetic/feedback inquiries.
   - Transparently documented as a rule-based baseline per candidate assessment guidelines.
