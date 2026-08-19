from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class NoteBase(BaseModel):
    title: str
    type: str
    content: Optional[str] = ""
    hub: Optional[str] = None
    tags: Optional[str] = "[]"  # JSON string list
    is_pinned: Optional[bool] = False


class NoteCreate(NoteBase):
    pass


class NoteUpdate(BaseModel):
    title: Optional[str] = None
    type: Optional[str] = None
    content: Optional[str] = None
    hub: Optional[str] = None
    tags: Optional[str] = None
    is_pinned: Optional[bool] = None


class NoteResponse(NoteBase):
    id: str
    updated_at: datetime

    class Config:
        from_attributes = True
