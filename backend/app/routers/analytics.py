from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User

from app.schemas.analytics import AnalyticsSummaryResponse, TicketTrendsResponse

from app.services.analytics_service import get_analytics_summary, get_ticket_trends

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


def require_staff(user: User):
    if user.role not in ["staff", "admin"]:
        raise HTTPException(status_code=403, detail="Staff access required")


@router.get("/summary", response_model=AnalyticsSummaryResponse)
def analytics_summary(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    require_staff(current_user)

    return get_analytics_summary(db)


@router.get("/trends", response_model=TicketTrendsResponse)
def analytics_trends(
    days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_staff(current_user)

    return {"trends": get_ticket_trends(db, days)}
