from fastapi.testclient import TestClient


def test_register_creates_user(client: TestClient) -> None:
    resp = client.post(
        "/api/v1/auth/register",
        json={"email": "alice@example.com", "password": "password123"},
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["email"] == "alice@example.com"
    assert "id" in body


def test_register_rejects_duplicate_email(client: TestClient) -> None:
    payload = {"email": "alice@example.com", "password": "password123"}
    assert client.post("/api/v1/auth/register", json=payload).status_code == 201
    assert client.post("/api/v1/auth/register", json=payload).status_code == 409


def test_register_rejects_short_password(client: TestClient) -> None:
    resp = client.post(
        "/api/v1/auth/register",
        json={"email": "alice@example.com", "password": "short"},
    )
    assert resp.status_code == 422


def test_login_returns_token_pair(client: TestClient) -> None:
    client.post(
        "/api/v1/auth/register",
        json={"email": "bob@example.com", "password": "password123"},
    )
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": "bob@example.com", "password": "password123"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["access_token"] and body["refresh_token"]


def test_login_rejects_wrong_password(client: TestClient) -> None:
    client.post(
        "/api/v1/auth/register",
        json={"email": "bob@example.com", "password": "password123"},
    )
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": "bob@example.com", "password": "wrong-password"},
    )
    assert resp.status_code == 401


def test_me_requires_auth(client: TestClient) -> None:
    assert client.get("/api/v1/auth/me").status_code == 401


def test_me_with_valid_token(client: TestClient, auth_tokens: dict[str, str]) -> None:
    resp = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {auth_tokens['access_token']}"},
    )
    assert resp.status_code == 200
    assert resp.json()["email"] == "test@example.com"


def test_refresh_returns_new_access_token(client: TestClient, auth_tokens: dict[str, str]) -> None:
    resp = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": auth_tokens["refresh_token"]},
    )
    assert resp.status_code == 200
    assert resp.json()["access_token"]


def test_logout_blacklists_tokens(client: TestClient, auth_tokens: dict[str, str]) -> None:
    headers = {"Authorization": f"Bearer {auth_tokens['access_token']}"}
    resp = client.post(
        "/api/v1/auth/logout",
        json={"refresh_token": auth_tokens["refresh_token"]},
        headers=headers,
    )
    assert resp.status_code == 204

    # Access token should now be rejected
    assert client.get("/api/v1/auth/me", headers=headers).status_code == 401
    # Refresh token should now be rejected
    refresh_resp = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": auth_tokens["refresh_token"]},
    )
    assert refresh_resp.status_code == 401
