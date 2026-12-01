import pytest


def test_ml_classify_endpoint(client):
    # Login to get token
    login_res = client.post(
        "/api/auth/login",
        data={"username": "customer.test@example.com", "password": "Customer123!"},
    )
    token = login_res.json()["access_token"]

    # Classify billing inquiry
    res = client.post(
        "/api/ml/classify",
        json={
            "subject": "Invoice dispute for March billing",
            "description": "The amount on my credit card receipt does not match the invoice statement.",
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 200
    data = res.json()
    assert "predicted_category" in data
    assert data["predicted_category"] in ["Billing", "Technical", "Account", "General"]


def test_ml_classify_validation(client):
    login_res = client.post(
        "/api/auth/login",
        data={"username": "customer.test@example.com", "password": "Customer123!"},
    )
    token = login_res.json()["access_token"]

    # Invalid short text
    res = client.post(
        "/api/ml/classify",
        json={"subject": "Hi", "description": "Short"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 422
