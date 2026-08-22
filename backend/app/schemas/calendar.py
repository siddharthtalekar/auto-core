from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TimeBlockBase(BaseModel):
    title: str
    description: Optional[str] = ""
    start_time: datetime
    end_time: datetime
    color: Optional[str] = "bg-blue-500"
    task_id: Optional[str] = None

class TimeBlockCreate(TimeBlockBase):
    pass

class TimeBlockResponse(TimeBlockBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True
