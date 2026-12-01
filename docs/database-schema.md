# Database Schema & Entity Relationship Diagram

## 1. Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ TICKETS : "creates (created_by)"
    USERS ||--o{ TICKETS : "assigned to (assigned_to)"
    USERS ||--o{ TICKET_HISTORY : "performed change (changed_by)"
    TICKETS ||--o{ TICKET_HISTORY : "audit records"

    USERS {
        int id PK
        string name "User Full Name"
        string email UK "Unique Email"
        string password_hash "Argon2 Hash"
        string role "customer | staff | admin"
        datetime created_at "UTC Timestamp"
    }

    TICKETS {
        int id PK
        string subject "Issue title (5-200 chars)"
        text description "Full customer message"
        int created_by FK "References users.id"
        int assigned_to FK "Nullable, references users.id"
        string predicted_category "Original ML prediction"
        string final_category "Staff-verified category"
        string priority "Low | Medium | High"
        string status "Open | In Progress | Waiting | Resolved | Closed"
        datetime created_at "UTC Timestamp"
        datetime updated_at "UTC Timestamp"
    }

    TICKET_HISTORY {
        int id PK
        int ticket_id FK "References tickets.id (Cascade Delete)"
        int changed_by FK "References users.id"
        string old_status "Previous status"
        string new_status "Updated status"
        text note "Change details & staff resolution note"
        datetime created_at "UTC Timestamp"
    }
```

---

## 2. Schema Entities Explanation

### `users` Table
* **`id`** (`INTEGER`, Primary Key): Unique identifier for each user.
* **`name`** (`VARCHAR(100)`): Display name of user.
* **`email`** (`VARCHAR(255)`, Unique, Indexed): Email used for authentication.
* **`password_hash`** (`VARCHAR(255)`): Argon2 hashed password.
* **`role`** (`VARCHAR(20)`): Access tier (`customer`, `staff`, or `admin`).
* **`created_at`** (`DATETIME`): Account registration timestamp.

### `tickets` Table
* **`id`** (`INTEGER`, Primary Key): Sequential ticket number.
* **`subject`** (`VARCHAR(200)`): Concise description of customer issue.
* **`description`** (`TEXT`): Full customer message with steps/details.
* **`created_by`** (`INTEGER`, Indexed, Foreign Key &rarr; `users.id`): Creator ID.
* **`assigned_to`** (`INTEGER`, Nullable, Indexed, Foreign Key &rarr; `users.id`): Assigned staff agent.
* **`predicted_category`** (`VARCHAR(50)`): The original automated ML prediction (`Billing`, `Technical`, `Account`, `General`). Never overwritten.
* **`final_category`** (`VARCHAR(50)`): The operational category, which staff can override.
* **`priority`** (`VARCHAR(20)`): Severity level (`Low`, `Medium`, `High`).
* **`status`** (`VARCHAR(30)`): Lifecycle status (`Open`, `In Progress`, `Waiting`, `Resolved`, `Closed`).
* **`created_at`** / **`updated_at`** (`DATETIME`): UTC timestamps.

### `ticket_history` Table (Audit Trail)
* **`id`** (`INTEGER`, Primary Key): Unique audit entry ID.
* **`ticket_id`** (`INTEGER`, Indexed, Foreign Key &rarr; `tickets.id` on delete cascade).
* **`changed_by`** (`INTEGER`, Foreign Key &rarr; `users.id`): User who made the change.
* **`old_status`** (`VARCHAR(30)`): State prior to update.
* **`new_status`** (`VARCHAR(30)`): State after update.
* **`note`** (`TEXT`): Details of field modifications and internal staff resolution notes.
* **`created_at`** (`DATETIME`): Time of transition.
