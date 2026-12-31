import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.db import Base, transaction
from app.main import app

PREFERENCES = {"goal": "N5", "minutesPerDay": 30, "placement": "zero"}


@pytest.fixture
def client():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)

    def isolated():
        with Session(engine) as db, db.begin():
            yield db

    app.dependency_overrides[transaction] = isolated
    try:
        with TestClient(app, base_url="https://testserver/api/v1/") as client:
            yield client
    finally:
        app.dependency_overrides.clear()
        engine.dispose()


@pytest.fixture
def student(client):
    assert client.post("session", json=PREFERENCES).status_code == 200
    return client
