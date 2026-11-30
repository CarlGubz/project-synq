import os
import tempfile

# Must be set before app modules are imported.
_tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp.name}"
os.environ["LLM_API_KEY"] = ""
os.environ["FOURSQUARE_API_KEY"] = ""

import pytest
from fastapi.testclient import TestClient

from app.db import Base, engine
from app.main import app


@pytest.fixture(autouse=True)
def _no_network(monkeypatch):
    """Never hit real external APIs in tests."""
    from app.routers import availability, recommendations

    monkeypatch.setattr(availability, "holidays_between", lambda a, b: {})
    monkeypatch.setattr(recommendations, "holidays_between", lambda a, b: {})
    monkeypatch.setattr(recommendations, "forecast", lambda *a, **k: None)
    monkeypatch.setattr(recommendations, "search_places", lambda *a, **k: [])


@pytest.fixture
def client():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    with TestClient(app) as c:
        yield c


def signup(client, name: str) -> dict:
    email = f"{name.lower()}@example.com"
    r = client.post("/api/auth/register", json={"email": email, "name": name, "password": "password123"})
    assert r.status_code == 201, r.text
    headers = {"Authorization": f"Bearer {r.json()['access_token']}"}
    me = client.get("/api/me", headers=headers).json()
    return {"headers": headers, "id": me["id"], "email": email}


def befriend(client, a: dict, b: dict) -> None:
    r = client.post("/api/friends/requests", json={"email": b["email"]}, headers=a["headers"])
    assert r.status_code == 201, r.text
    r = client.post(f"/api/friends/requests/{r.json()['id']}/accept", headers=b["headers"])
    assert r.status_code == 200, r.text
