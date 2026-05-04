from collections.abc import AsyncIterator
from unittest.mock import patch

from fastapi.testclient import TestClient

VALID_FORM = {
    "marital_status": "single",
    "dependent_children": "0",
    "salary_income_eur": "25000",
    "tax_withheld_employment_eur": "4000",
    "car_engine_cc": "1600",
    "language": "en",
}


async def _fake_stream(_req) -> AsyncIterator[str]:
    for chunk in ["Estimated ", "tax: ", "1234 €."]:
        yield chunk


def test_advice_requires_auth(client: TestClient) -> None:
    assert client.post("/api/v1/tax/advice", json=VALID_FORM).status_code == 401


def test_advice_streams_chunks(client: TestClient, auth_tokens: dict[str, str]) -> None:
    headers = {"Authorization": f"Bearer {auth_tokens['access_token']}"}
    with (
        patch("app.api.v1.tax.stream_tax_advice", _fake_stream),
        client.stream("POST", "/api/v1/tax/advice", json=VALID_FORM, headers=headers) as resp,
    ):
        assert resp.status_code == 200
        body = b"".join(resp.iter_bytes()).decode()
        assert body == "Estimated tax: 1234 €."


def test_advice_rejects_invalid_marital_status(
    client: TestClient, auth_tokens: dict[str, str]
) -> None:
    headers = {"Authorization": f"Bearer {auth_tokens['access_token']}"}
    bad = {**VALID_FORM, "marital_status": "polyamorous"}
    assert client.post("/api/v1/tax/advice", json=bad, headers=headers).status_code == 422
