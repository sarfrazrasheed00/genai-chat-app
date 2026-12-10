from collections.abc import Generator
from sqlalchemy.orm import Session
from app.db.session import SessionLocal

def get_db() -> Generator[Session, None, None]:
    print("[DEBUG] 1. Creating database session")

    with SessionLocal() as session:
        print("[DEBUG] 2. Yielding session to endpoint")
        yield session

    print("[DEBUG] 4. Database session closed")