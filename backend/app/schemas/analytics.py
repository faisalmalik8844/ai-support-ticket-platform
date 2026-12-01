from datetime import date
from pydantic import BaseModel


class CountItem(BaseModel):
    name: str
    count: int


class AnalyticsSummaryResponse(BaseModel):
    total_tickets: int
    open_high_priority_tickets: int
    tickets_by_status: list[CountItem]
    tickets_by_category: list[CountItem]
    tickets_by_priority: list[CountItem]


class TicketTrendItem(BaseModel):
    date: date
    count: int


class TicketTrendsResponse(BaseModel):
    trends: list[TicketTrendItem]
