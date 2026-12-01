from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

TicketCategory = Literal["Billing", "Technical", "Account", "General"]

TicketPriority = Literal["Low", "Medium", "High"]

TicketStatus = Literal["Open", "In Progress", "Waiting", "Resolved", "Closed"]


class TicketCreate(BaseModel):
    subject: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=10)


class TicketUpdate(BaseModel):
    final_category: Optional[TicketCategory] = None
    priority: Optional[TicketPriority] = None
    status: Optional[TicketStatus] = None
    assigned_to: Optional[int] = None
    note: Optional[str] = None


class TicketResponse(BaseModel):
    id: int
    subject: str
    description: str
    created_by: int
    assigned_to: Optional[int]
    predicted_category: Optional[str]
    final_category: Optional[str]
    priority: TicketPriority
    status: TicketStatus
    created_at: datetime
    updated_at: datetime


class TicketHistoryResponse(BaseModel):
    id: int
    ticket_id: int
    changed_by: int
    old_status: Optional[str] = None
    new_status: Optional[str] = None
    note: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
