from sqlalchemy import Column, String, DateTime
from app.database import Base
import uuid
from datetime import datetime, timezone

class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False, default="New Conversation")
    hub = Column(String, nullable=False, default="Study") # "Study" | "Developer" | "Business"
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
