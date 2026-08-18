from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ConversationBase(BaseModel):
    title: Optional[str] = "New Conversation"
    hub: Optional[str] = "Study"

class ConversationCreate(ConversationBase):
    pass

class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    hub: Optional[str] = None

class ConversationResponse(ConversationBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True
