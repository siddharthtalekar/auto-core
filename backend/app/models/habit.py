from sqlalchemy import Column, String, Text, Integer, Boolean, DateTime
from app.database import Base
import uuid
from datetime import datetime, timezone


class Habit(Base):
    __tablename__ = "habits"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True, default="")
    frequency = Column(String, nullable=False, default="daily")  # "daily" | "weekly"
    hub = Column(String, nullable=True, default=None)
    color = Column(String, nullable=True, default="#7c3aed")
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))


class HabitLog(Base):
    __tablename__ = "habit_logs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    habit_id = Column(String, nullable=False)
    date = Column(String, nullable=False)  # ISO date string "YYYY-MM-DD"
    done = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
