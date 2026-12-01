import pytest


def test_analytics_endpoints_require_staff(client):
    # Customer token
    login_res = client.post(
        "/api/auth/login",
        data={"username": "customer.test@example.com", "password": "Customer123!"},
    )
    customer_token = login_res.json()["access_token"]

    # Customer forbidden from analytics
    summary_res = client.get(
        "/api/analytics/summary",
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    assert summary_res.status_code == 403


def test_analytics_endpoints_staff_access(client):
    staff_login = client.post(
        "/api/auth/login",
        data={"username": "staff.test@example.com", "password": "StaffPass123!"},
    )
    staff_token = staff_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {staff_token}"}

    # Summary
    summary_res = client.get("/api/analytics/summary", headers=headers)
    assert summary_res.status_code == 200
    data = summary_res.json()
    assert "total_tickets" in data
    assert "open_high_priority_tickets" in data
    assert "tickets_by_status" in data
    assert "tickets_by_category" in data

    # Trends
    trends_res = client.get("/api/analytics/trends?days=7", headers=headers)
    assert trends_res.status_code == 200
    assert "trends" in trends_res.json()
