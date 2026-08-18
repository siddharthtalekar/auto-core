from pydantic import BaseModel
from typing import Optional

class TaskBase(BaseModel):
    title: str
    hub: str
    priority: str
    status: Optional[str] = "Backlog"

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    hub: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None

class TaskResponse(TaskBase):
    id: str

    class Config:
        from_attributes = True
