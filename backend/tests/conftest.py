import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

# Import all models so metadata knows about them
from app.database import Base, get_db
import app.models.user  # noqa: F401
import app.models.ticket  # noqa: F401
import app.models.ticket_history  # noqa: F401
from app.main import app
from app.core.security import hash_password
from app.models.user import User

# Use StaticPool so all threads/sessions share the same in-memory SQLite database
engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()

    # Pre-seed test users
    customer = User(
        name="Test Customer",
        email="customer.test@example.com",
        password_hash=hash_password("Customer123!"),
        role="customer",
    )
    staff = User(
        name="Test Staff",
        email="staff.test@example.com",
        password_hash=hash_password("StaffPass123!"),
        role="staff",
    )
    other_customer = User(
        name="Other Customer",
        email="other.customer@example.com",
        password_hash=hash_password("OtherPass123!"),
        role="customer",
    )
    db.add_all([customer, staff, other_customer])
    db.commit()

    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
