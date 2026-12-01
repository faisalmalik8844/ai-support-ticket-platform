from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class TicketHistory(Base):
    __tablename__ = "ticket_history"

    id = Column(Integer, primary_key=True, index=True)

    ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False, index=True)

    changed_by = Column(Integer, ForeignKey("users.id"), nullable=False)

    old_status = Column(String(30), nullable=True)

    new_status = Column(String(30), nullable=True)

    note = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    # Ticket associated with this history record
    ticket = relationship("Ticket", back_populates="history")

    # User who performed the change
    changed_by_user = relationship("User", back_populates="history_entries")
