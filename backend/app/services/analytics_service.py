from sqlalchemy.orm import Session
from sqlalchemy import func, case

from app.models.ticket import Ticket


def get_analytics_summary(db: Session):
    # Total number of tickets
    total_tickets = db.query(func.count(Ticket.id)).scalar() or 0

    # Count tickets with Open status and High priority
    open_high_priority = (
        db.query(func.count(Ticket.id))
        .filter(Ticket.status == "Open", Ticket.priority == "High")
        .scalar()
        or 0
    )

    # Group tickets by status
    status_results = (
        db.query(Ticket.status, func.count(Ticket.id)).group_by(Ticket.status).all()
    )

    # Group tickets by category
    category_results = (
        db.query(Ticket.final_category, func.count(Ticket.id))
        .group_by(Ticket.final_category)
        .all()
    )

    # Group tickets by priority
    priority_results = (
        db.query(Ticket.priority, func.count(Ticket.id)).group_by(Ticket.priority).all()
    )

    return {
        "total_tickets": total_tickets,
        "open_high_priority_tickets": open_high_priority,
        "tickets_by_status": [
            {"name": name, "count": count} for name, count in status_results
        ],
        "tickets_by_category": [
            {"name": name or "Uncategorized", "count": count}
            for name, count in category_results
        ],
        "tickets_by_priority": [
            {"name": name, "count": count} for name, count in priority_results
        ],
    }


from datetime import date, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.ticket import Ticket


def get_ticket_trends(db: Session, days: int = 7):
    end_date = date.today()
    start_date = end_date - timedelta(days=days - 1)

    results = (
        db.query(
            func.date(Ticket.created_at).label("ticket_date"),
            func.count(Ticket.id).label("ticket_count"),
        )
        .filter(
            Ticket.created_at >= start_date.isoformat(),
            Ticket.created_at < (end_date + timedelta(days=1)).isoformat(),
        )
        .group_by(func.date(Ticket.created_at))
        .all()
    )

    counts = {str(ticket_date): count for ticket_date, count in results}

    return [
        {
            "date": start_date + timedelta(days=offset),
            "count": counts.get((start_date + timedelta(days=offset)).isoformat(), 0),
        }
        for offset in range(days)
    ]

    return [{"date": ticket_date, "count": count} for ticket_date, count in results]
