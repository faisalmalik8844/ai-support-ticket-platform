from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship

from app.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(String(255), unique=True, index=True, nullable=False)

    password_hash = Column(String(255), nullable=False)

    role = Column(String(30), nullable=False, default="customer")

    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    # Tickets created by this user
    created_tickets = relationship(
        "Ticket", back_populates="creator", foreign_keys="Ticket.created_by"
    )

    # Tickets assigned to this user
    assigned_tickets = relationship(
        "Ticket", back_populates="assignee", foreign_keys="Ticket.assigned_to"
    )

    # History entries created by this user
    history_entries = relationship("TicketHistory", back_populates="changed_by_user")
