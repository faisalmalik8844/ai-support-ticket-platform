# Import models so SQLAlchemy registers their tables.
import app.models

from app.database import Base, engine


def create_tables():
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully.")

    print("\nRegistered tables:")

    for table_name in Base.metadata.tables:
        print(f"- {table_name}")


if __name__ == "__main__":
    create_tables()
