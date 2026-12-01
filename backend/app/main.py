from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.routers.ml import router as ml_router
from app.routers.auth import router as auth_router
from app.routers.tickets import router as ticket_router
from app.routers.analytics import router as analytics_router
from app.core.config import settings
from app.database import engine

app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered customer support ticket management API",
    version="1.0.0",
    debug=settings.DEBUG,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(auth_router)
app.include_router(ticket_router)
app.include_router(ml_router)
app.include_router(analytics_router)


@app.get("/")
def root():
    return {"message": "Support Ticket Management API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "application": settings.APP_NAME}


@app.get("/health/db")
def database_health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {"status": "connected", "database": "SQLite"}

    except Exception:
        raise HTTPException(status_code=503, detail="Database connection failed")
