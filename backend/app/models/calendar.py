from sqlalchemy import Column, String, DateTime, ForeignKey, Boolean
from datetime import datetime
import uuid
from app.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class TimeBlock(Base):
    __tablename__ = "time_blocks"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=False)
    color = Column(String, default="bg-blue-500")
    
    # Optional link to a task
    task_id = Column(String, ForeignKey("tasks.id"), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
