from sqlalchemy import Column, String
from app.database import Base
import uuid

class Task(Base):
    __tablename__ = "tasks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    hub = Column(String, nullable=False) # "Study" | "Developer" | "Business"
    priority = Column(String, nullable=False) # "Low" | "Medium" | "High"
    status = Column(String, nullable=False, default="Backlog") # "Backlog" | "Todo" | "In Progress" | "Done"
