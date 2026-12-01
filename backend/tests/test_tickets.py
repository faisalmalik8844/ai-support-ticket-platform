import pytest


def get_token(client, username, password):
    res = client.post(
        "/api/auth/login",
        data={"username": username, "password": password},
    )
    return res.json()["access_token"]


def test_customer_ticket_crud_and_ownership(client):
    customer_token = get_token(client, "customer.test@example.com", "Customer123!")
    headers = {"Authorization": f"Bearer {customer_token}"}

    # 1. Create Ticket
    create_res = client.post(
        "/api/tickets/",
        json={
            "subject": "Payment issue on checkout",
            "description": "My credit card was charged twice for the monthly billing subscription.",
        },
        headers=headers,
    )
    assert create_res.status_code == 201
    ticket = create_res.json()
    ticket_id = ticket["id"]
    assert ticket["subject"] == "Payment issue on checkout"
    assert ticket["status"] == "Open"
    assert ticket["predicted_category"] in ["Billing", "Technical", "Account", "General"]

    # 2. Customer can view own ticket
    get_res = client.get(f"/api/tickets/{ticket_id}", headers=headers)
    assert get_res.status_code == 200
    assert get_res.json()["id"] == ticket_id

    # 3. Other customer CANNOT access this ticket (404 enforced)
    other_token = get_token(client, "other.customer@example.com", "OtherPass123!")
    cross_res = client.get(
        f"/api/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {other_token}"},
    )
    assert cross_res.status_code == 404

    # 4. Customer CANNOT update ticket (Staff access required)
    patch_res = client.patch(
        f"/api/tickets/{ticket_id}",
        json={"status": "In Progress"},
        headers=headers,
    )
    assert patch_res.status_code == 403


def test_staff_ticket_management(client):
    customer_token = get_token(client, "customer.test@example.com", "Customer123!")
    staff_token = get_token(client, "staff.test@example.com", "StaffPass123!")

    # Customer creates a ticket
    create_res = client.post(
        "/api/tickets/",
        json={
            "subject": "Server 500 error on dashboard",
            "description": "The analytics page crashes with an internal server error when loading.",
        },
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    ticket_id = create_res.json()["id"]

    staff_headers = {"Authorization": f"Bearer {staff_token}"}

    # 1. Staff can view ticket
    get_res = client.get(f"/api/tickets/{ticket_id}", headers=staff_headers)
    assert get_res.status_code == 200

    # 2. Staff updates status, priority, and adds note
    patch_res = client.patch(
        f"/api/tickets/{ticket_id}",
        json={
            "status": "In Progress",
            "priority": "High",
            "final_category": "Technical",
            "note": "Assigned to engineering team for root cause analysis.",
        },
        headers=staff_headers,
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "In Progress"
    assert patch_res.json()["priority"] == "High"

    # 3. Verify history entry was created
    history_res = client.get(
        f"/api/tickets/{ticket_id}/history", headers=staff_headers
    )
    assert history_res.status_code == 200
    history = history_res.json()
    assert len(history) >= 1
    assert "In Progress" in history[0]["new_status"]
