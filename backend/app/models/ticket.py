from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)

    subject = Column(String(200), nullable=False)

    description = Column(Text, nullable=False)

    # Customer who created the ticket
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    # Support agent assigned to the ticket
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)

    # Original ML prediction
    predicted_category = Column(String(50), nullable=True)

    # Final category, which staff can correct
    final_category = Column(String(50), nullable=True)

    priority = Column(String(20), nullable=False, default="Medium")

    status = Column(String(30), nullable=False, default="Open")

    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    updated_at = Column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    # Relationship to the customer who created this ticket
    creator = relationship(
        "User", back_populates="created_tickets", foreign_keys=[created_by]
    )

    # Relationship to the assigned support agent
    assignee = relationship(
        "User", back_populates="assigned_tickets", foreign_keys=[assigned_to]
    )

    # All history records belonging to this ticket
    history = relationship(
        "TicketHistory",
        back_populates="ticket",
        cascade="all, delete-orphan",
        order_by="TicketHistory.created_at",
    )
