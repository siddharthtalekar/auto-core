from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class SubTask(BaseModel):
    id: str
    title: str
    done: bool = False


class TaskBase(BaseModel):
    title: str
    hub: str
    priority: str
    status: Optional[str] = "Backlog"
    description: Optional[str] = None
    due_date: Optional[str] = None
    sub_tasks: Optional[str] = None  # JSON string


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    hub: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[str] = None
    sub_tasks: Optional[str] = None  # JSON string


class TaskResponse(TaskBase):
    id: str

    class Config:
        from_attributes = True
