from fastapi import APIRouter, Depends
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.ml import TicketClassificationRequest, TicketClassificationResponse
from app.services.ml_service import predict_category

router = APIRouter(prefix="/api/ml", tags=["Machine Learning"])


@router.post("/classify", response_model=TicketClassificationResponse)
def classify_ticket(
    ticket_data: TicketClassificationRequest,
    current_user: User = Depends(get_current_user),
):
    # Combine subject and description
    ticket_text = f"{ticket_data.subject} {ticket_data.description}"

    # Get prediction from trained ML model
    predicted_category = predict_category(ticket_text)

    return {"predicted_category": predicted_category}
