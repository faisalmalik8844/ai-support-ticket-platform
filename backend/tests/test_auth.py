import pytest


def test_register_success(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "New User",
            "email": "newuser@example.com",
            "password": "StrongPassword123!",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "newuser@example.com"
    assert data["role"] == "customer"
    assert "password" not in data


def test_register_duplicate_email(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Duplicate",
            "email": "customer.test@example.com",
            "password": "Password123!",
        },
    )
    assert response.status_code == 409
    assert response.json()["detail"] == "Email is already registered"


def test_login_success(client):
    response = client.post(
        "/api/auth/login",
        data={"username": "customer.test@example.com", "password": "Customer123!"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_invalid_password(client):
    response = client.post(
        "/api/auth/login",
        data={"username": "customer.test@example.com", "password": "WrongPassword"},
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password"


def test_get_current_user_profile(client):
    # 1. Login
    login_res = client.post(
        "/api/auth/login",
        data={"username": "customer.test@example.com", "password": "Customer123!"},
    )
    token = login_res.json()["access_token"]

    # 2. Get /me
    me_res = client.get(
        "/api/auth/me", headers={"Authorization": f"Bearer {token}"}
    )
    assert me_res.status_code == 200
    data = me_res.json()
    assert data["email"] == "customer.test@example.com"
    assert data["role"] == "customer"
