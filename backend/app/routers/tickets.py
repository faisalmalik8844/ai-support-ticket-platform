from typing import List
from pydantic import BaseModel

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.ticket import Ticket
from app.models.ticket_history import TicketHistory
from app.schemas.ticket import (
    TicketCreate,
    TicketUpdate,
    TicketResponse,
    TicketHistoryResponse,
)
from app.services.ticket_service import (
    create_ticket,
    get_ticket,
    get_all_tickets,
    update_ticket,
    delete_ticket,
)
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/api/tickets", tags=["Tickets"])


def require_staff(user: User):
    if user.role not in ["staff", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Staff access required"
        )


# CREATE TICKET
@router.post("/", response_model=TicketResponse, status_code=status.HTTP_201_CREATED)
def create_new_ticket(
    ticket_data: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_ticket(db=db, ticket_data=ticket_data, user_id=current_user.id)


# GET, SEARCH, FILTER AND PAGINATE TICKETS
@router.get("/", response_model=List[TicketResponse])
def list_tickets(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    search: str = Query(None, min_length=1),
    ticket_status: str = Query(None, alias="status"),
    priority: str = Query(None),
    category: str = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Ticket)

    # Customers can only access their own tickets.
    if current_user.role not in ["staff", "admin"]:
        query = query.filter(Ticket.created_by == current_user.id)

    # Search by ticket subject or description.
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Ticket.subject.ilike(search_term))
            | (Ticket.description.ilike(search_term))
        )

    # Filter by ticket status.
    if ticket_status:
        query = query.filter(Ticket.status == ticket_status)

    # Filter by priority.
    if priority:
        query = query.filter(Ticket.priority == priority)

    # Filter by final category.
    if category:
        query = query.filter(Ticket.final_category == category)

    return query.order_by(Ticket.created_at.desc()).offset(skip).limit(limit).all()


# GET TICKET BY ID
@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket_details(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ticket = get_ticket(db, ticket_id)

    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if current_user.role == "customer" and ticket.created_by != current_user.id:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if current_user.role not in ["customer", "staff", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied")

    return ticket


# UPDATE TICKET
@router.patch("/{ticket_id}", response_model=TicketResponse)
def update_ticket_endpoint(
    ticket_id: int,
    ticket_data: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_staff(current_user)

    ticket = update_ticket(
        db=db,
        ticket_id=ticket_id,
        ticket_data=ticket_data,
        changed_by_id=current_user.id,
    )

    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")

    return ticket


# ASSIGN TICKET (Direct Endpoint per Assessment Specification Section 5)
class TicketAssign(BaseModel):
    assigned_to: int


@router.post("/{ticket_id}/assign", response_model=TicketResponse)
def assign_ticket_endpoint(
    ticket_id: int,
    assign_data: TicketAssign,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_staff(current_user)

    ticket = update_ticket(
        db=db,
        ticket_id=ticket_id,
        ticket_data=TicketUpdate(assigned_to=assign_data.assigned_to),
        changed_by_id=current_user.id,
    )

    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")

    return ticket


# GET TICKET HISTORY
@router.get("/{ticket_id}/history", response_model=List[TicketHistoryResponse])
def get_ticket_history(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ticket = get_ticket(db, ticket_id)

    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")

    # Customers can only view their own ticket history.
    if current_user.role == "customer" and ticket.created_by != current_user.id:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if current_user.role not in ["customer", "staff", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied")

    return (
        db.query(TicketHistory)
        .filter(TicketHistory.ticket_id == ticket_id)
        .order_by(TicketHistory.created_at.desc())
        .all()
    )


# DELETE TICKET
@router.delete("/{ticket_id}")
def remove_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_staff(current_user)

    deleted = delete_ticket(db, ticket_id)

    if not deleted:
        raise HTTPException(status_code=404, detail="Ticket not found")

    return {"message": "Ticket deleted successfully", "ticket_id": ticket_id}
