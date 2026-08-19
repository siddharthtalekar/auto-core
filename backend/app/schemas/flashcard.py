from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class DeckBase(BaseModel):
    name: str
    description: Optional[str] = ""


class DeckCreate(DeckBase):
    pass


class DeckResponse(DeckBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True


class FlashcardBase(BaseModel):
    deck_id: str
    front: str
    back: str


class FlashcardCreate(FlashcardBase):
    pass


class FlashcardUpdate(BaseModel):
    front: Optional[str] = None
    back: Optional[str] = None


class FlashcardReview(BaseModel):
    quality: int  # 0-5 (SM-2 quality rating)


class FlashcardResponse(FlashcardBase):
    id: str
    easiness: float
    interval: int
    repetitions: int
    next_review: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
