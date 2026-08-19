from sqlalchemy import Column, String, Text, Integer, Float, DateTime, Boolean
from app.database import Base
import uuid
from datetime import datetime, timezone


class FlashcardDeck(Base):
    __tablename__ = "flashcard_decks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True, default="")
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))


class Flashcard(Base):
    __tablename__ = "flashcards"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    deck_id = Column(String, nullable=False)
    front = Column(Text, nullable=False)
    back = Column(Text, nullable=False)
    # SM-2 spaced repetition fields
    easiness = Column(Float, nullable=False, default=2.5)
    interval = Column(Integer, nullable=False, default=1)      # days until next review
    repetitions = Column(Integer, nullable=False, default=0)
    next_review = Column(String, nullable=True, default=None)  # ISO date string
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
