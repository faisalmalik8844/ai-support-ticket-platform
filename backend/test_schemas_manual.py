from pydantic import ValidationError

from app.schemas import (
    UserCreate,
    TicketCreate,
    TicketUpdate,
)

# Test 1: Valid user registration
user = UserCreate(
    name="Faisal Malik", email="faisal@example.com", password="securepass123"
)

print("USER VALIDATION PASSED")
print(user)


# Test 2: Valid ticket creation
ticket = TicketCreate(
    subject="Payment failed",
    description="My payment was deducted but the order was not confirmed.",
)

print("\nTICKET VALIDATION PASSED")
print(ticket)


# Test 3: Valid ticket update
update = TicketUpdate(status="In Progress", priority="High")

print("\nTICKET UPDATE VALIDATION PASSED")
print(update.model_dump(exclude_unset=True))


# Test 4: Invalid ticket status
try:
    invalid_update = TicketUpdate(status="Processing")
except ValidationError as error:
    print("\nINVALID STATUS REJECTED")
    print(error)


# Test 5: Invalid email
try:
    invalid_user = UserCreate(
        name="Test User", email="invalid-email", password="securepass123"
    )
except ValidationError as error:
    print("\nINVALID EMAIL REJECTED")
    print(error)
