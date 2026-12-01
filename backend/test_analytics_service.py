from app.database import SessionLocal
from app.services.analytics_service import get_analytics_summary, get_ticket_trends

db = SessionLocal()

try:
    summary = get_analytics_summary(db)
    trends = get_ticket_trends(db, days=7)

    print("\n===== ANALYTICS SUMMARY =====")
    print("Total tickets:", summary["total_tickets"])
    print("Open high-priority tickets:", summary["open_high_priority_tickets"])

    print("\nTickets by status:")
    for item in summary["tickets_by_status"]:
        print(item)

    print("\nTickets by category:")
    for item in summary["tickets_by_category"]:
        print(item)

    print("\nTickets by priority:")
    for item in summary["tickets_by_priority"]:
        print(item)

    print("\n===== TICKET TRENDS =====")
    for item in trends:
        print(item)

finally:
    db.close()
