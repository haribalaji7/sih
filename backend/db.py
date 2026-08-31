from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

# Use SQLite by default; can be overridden by DATABASE_URL env var (e.g., PostgreSQL)
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./sif_engine.db")

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependency for FastAPI routes
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    import backend.models # Ensure models are imported
    Base.metadata.create_all(bind=engine)
