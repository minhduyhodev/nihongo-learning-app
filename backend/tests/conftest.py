import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool
from sqlalchemy.schema import CreateSchema, DropSchema

from app.db import Base, transaction
from app.main import app

PREFERENCES = {"goal": "N5", "minutesPerDay": 30, "placement": "zero"}


@pytest.fixture
def isolated_engine():
    url = os.getenv("TEST_DATABASE_URL")
    if not url:
        engine = create_engine(
            "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
        )
        try:
            yield engine
        finally:
            engine.dispose()
        return

    target = make_url(url)
    if target.get_backend_name() != "postgresql" or not (
        target.database or ""
    ).endswith("_test"):
        pytest.fail(
            "TEST_DATABASE_URL must name a dedicated PostgreSQL *_test database"
        )
    schema = "test_" + uuid4().hex
    engine = create_engine(target, connect_args={"options": f"-csearch_path={schema}"})
    with engine.begin() as conn:
        conn.execute(CreateSchema(schema))
    try:
        yield engine
    finally:
        with engine.begin() as conn:
            conn.execute(DropSchema(schema, cascade=True))
        engine.dispose()


@pytest.fixture
def client(isolated_engine):
    Base.metadata.create_all(isolated_engine)

    def isolated():
        with Session(isolated_engine) as db, db.begin():
            yield db

    app.dependency_overrides[transaction] = isolated
    try:
        with TestClient(app, base_url="https://testserver/api/v1/") as client:
            yield client
    finally:
        app.dependency_overrides.clear()


@pytest.fixture
def student(client):
    assert client.post("session", json=PREFERENCES).status_code == 200
    return client
