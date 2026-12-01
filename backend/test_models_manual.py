from app.database import SessionLocal
from app.models import User, Ticket, TicketHistory

db = SessionLocal()

try:
    # Create a customer and support agent.
    customer = User(
        name="Test Customer",
        email="customer2@example.com",
        password_hash="test_hash",
        role="customer",
    )

    agent = User(
        name="Test Agent",
        email="agent2@example.com",
        password_hash="test_hash",
        role="staff",
    )

    db.add_all([customer, agent])
    db.flush()

    # Create a ticket.
    ticket = Ticket(
        subject="Payment not working",
        description="My payment is failing.",
        created_by=customer.id,
        assigned_to=agent.id,
        predicted_category="Billing",
        final_category="Billing",
        priority="High",
        status="Open",
    )

    db.add(ticket)
    db.flush()

    # Add a history entry.
    history = TicketHistory(
        ticket_id=ticket.id,
        changed_by=agent.id,
        old_status="Open",
        new_status="In Progress",
        note="Agent started reviewing the ticket.",
    )

    ticket.status = "In Progress"
    db.add(history)
    db.commit()

    # Reload and test relationships.
    saved_ticket = db.get(Ticket, ticket.id)

    print("Ticket ID:", saved_ticket.id)
    print("Created by:", saved_ticket.creator.name)
    print("Assigned to:", saved_ticket.assignee.name)
    print("Ticket history:", len(saved_ticket.history))
    print("Current status:", saved_ticket.status)

except Exception:
    db.rollback()
    raise

finally:
    db.close()
