from app.models.user import User
from app.models.ticket import Ticket
from app.models.ticket_history import TicketHistory

__all__ = ["User", "Ticket", "TicketHistory"]


# SQLAlchemy needs to know about all models before it can create their tables and relationships.
# This makes all three model classes available when we import app.models
