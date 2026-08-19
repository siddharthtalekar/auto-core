from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class HabitBase(BaseModel):
    name: str
    description: Optional[str] = ""
    frequency: Optional[str] = "daily"
    hub: Optional[str] = None
    color: Optional[str] = "#7c3aed"


class HabitCreate(HabitBase):
    pass


class HabitUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    frequency: Optional[str] = None
    hub: Optional[str] = None
    color: Optional[str] = None


class HabitResponse(HabitBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True


class HabitLogResponse(BaseModel):
    id: str
    habit_id: str
    date: str
    done: bool

    class Config:
        from_attributes = True
