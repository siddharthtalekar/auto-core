from sqlalchemy import Column, String, DateTime
from app.database import Base
import uuid
from datetime import datetime, timezone

class Note(Base):
    __tablename__ = "notes"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    type = Column(String, nullable=False) # "snippet" | "idea" | "study"
    content = Column(String, nullable=False, default="")
    updated_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
