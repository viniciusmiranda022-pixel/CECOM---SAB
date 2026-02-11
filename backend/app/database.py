import os

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

DB_PATH = os.getenv("SQLITE_DB_PATH", "db/local.db")
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(DATABASE_URL, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, class_=Session, future=True)


def get_session() -> Session:
    return SessionLocal()
