from pydantic import BaseModel, Field
from typing import Literal


class TicketClassificationRequest(BaseModel):
    subject: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=10)


class TicketClassificationResponse(BaseModel):
    predicted_category: Literal["Billing", "Technical", "Account", "General"]
