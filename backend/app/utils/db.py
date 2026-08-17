import os
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

def get_database_uri():
    """
    Returns PostgreSQL URI if DATABASE_URL is set, otherwise falls back
    to a local SQLite database for effortless standalone testing.
    """
    database_url = os.getenv("DATABASE_URL")
    if database_url:
        # Handle postgres:// vs postgresql://
        if database_url.startswith("postgres://"):
            database_url = database_url.replace("postgres://", "postgresql://", 1)
        return database_url
    return "sqlite:///green_energy.db"
