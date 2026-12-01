from sqlalchemy.orm import Session
from app.models.ticket import Ticket
from app.models.ticket_history import TicketHistory
from app.schemas.ticket import TicketCreate, TicketUpdate
from app.services.ml_service import predict_category, determine_rule_based_priority


def create_ticket(db: Session, ticket_data: TicketCreate, user_id: int):
    # Combine subject and description for classification
    ticket_text = f"{ticket_data.subject} {ticket_data.description}"

    # Predict ticket category using the trained ML model
    predicted_category = predict_category(ticket_text)

    # Determine priority using the rule-based baseline
    rule_priority = determine_rule_based_priority(ticket_text)

    # Create ticket with ML prediction and rule-based priority
    new_ticket = Ticket(
        subject=ticket_data.subject,
        description=ticket_data.description,
        created_by=user_id,
        predicted_category=predicted_category,
        final_category=predicted_category,
        priority=rule_priority,
        status="Open",
    )

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return new_ticket


def get_ticket(db: Session, ticket_id: int):
    return db.query(Ticket).filter(Ticket.id == ticket_id).first()


def get_all_tickets(db: Session, skip: int = 0, limit: int = 10):
    return (
        db.query(Ticket)
        .order_by(Ticket.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def update_ticket(
    db: Session, ticket_id: int, ticket_data: TicketUpdate, changed_by_id: int
):
    ticket = get_ticket(db, ticket_id)

    if ticket is None:
        return None

    update_data = ticket_data.model_dump(exclude_unset=True)
    staff_note = update_data.pop("note", None)

    changes = {}

    for field, new_value in update_data.items():
        if hasattr(ticket, field):
            old_value = getattr(ticket, field)
            if old_value != new_value:
                changes[field] = (old_value, new_value)

    if not changes and not staff_note:
        return ticket

    old_status = ticket.status

    try:
        # Apply ticket updates
        for field, (_, new_value) in changes.items():
            setattr(ticket, field, new_value)

        # Describe all changed fields
        change_details = []

        for field, (old_value, new_value) in changes.items():
            change_details.append(f"{field}: {old_value} -> {new_value}")

        note_parts = []
        if change_details:
            note_parts.append("; ".join(change_details))
        if staff_note:
            note_parts.append(f"Note: {staff_note}")

        final_note = " | ".join(note_parts) if note_parts else "Ticket updated"

        # Create audit history record
        history = TicketHistory(
            ticket_id=ticket.id,
            changed_by=changed_by_id,
            old_status=old_status,
            new_status=ticket.status,
            note=final_note,
        )

        db.add(history)

        # Save ticket and history together
        db.commit()
        db.refresh(ticket)

        return ticket

    except Exception:
        db.rollback()
        raise


def delete_ticket(db: Session, ticket_id: int):
    ticket = get_ticket(db, ticket_id)

    if ticket is None:
        return False

    db.delete(ticket)
    db.commit()

    return True
