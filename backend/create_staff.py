from app.database import SessionLocal
from app.models.user import User
from app.core.security import hash_password

db = SessionLocal()

try:
    email = "staff.test@example.com"
    password = "StaffPass123"

    existing_user = db.query(User).filter(User.email == email).first()

    if existing_user:
        existing_user.role = "staff"
        print("Existing account updated to staff.")
    else:
        staff_user = User(
            name="Test Staff",
            email=email,
            password_hash=hash_password(password),
            role="staff",
        )
        db.add(staff_user)
        print("Staff account created.")

    db.commit()

    staff = db.query(User).filter(User.email == email).first()

    print("Name:", staff.name)
    print("Email:", staff.email)
    print("Role:", staff.role)

finally:
    db.close()
