from app.database import SessionLocal
from app.models.user import User
from app.schemas.ticket import TicketCreate, TicketUpdate
from app.services.ticket_service import (
    create_ticket,
    get_ticket,
    get_all_tickets,
    update_ticket,
)

db = SessionLocal()

try:
    # 1. Find an existing customer
    customer = db.query(User).filter(User.email == "customer2@example.com").first()

    if customer is None:
        print("Customer not found. Check your existing test users.")
    else:
        # 2. CREATE
        ticket_data = TicketCreate(
            subject="Payment gateway error",
            description="My payment was deducted but my order was not confirmed.",
        )

        new_ticket = create_ticket(db=db, ticket_data=ticket_data, user_id=customer.id)

        print("\nCREATE TEST PASSED")
        print("Ticket ID:", new_ticket.id)
        print("Subject:", new_ticket.subject)
        print("Status:", new_ticket.status)

        # 3. READ BY ID
        retrieved_ticket = get_ticket(db, new_ticket.id)

        print("\nREAD TEST PASSED")
        print("Retrieved:", retrieved_ticket.subject)

        # 4. UPDATE
        update_data = TicketUpdate(priority="High", status="In Progress")

        updated_ticket = update_ticket(
            db=db, ticket_id=new_ticket.id, ticket_data=update_data
        )

        print("\nUPDATE TEST PASSED")
        print("Priority:", updated_ticket.priority)
        print("Status:", updated_ticket.status)

        # 5. READ ALL WITH PAGINATION
        tickets = get_all_tickets(db=db, skip=0, limit=5)

        print("\nLIST TEST PASSED")
        print("Tickets returned:", len(tickets))

finally:
    db.close()
