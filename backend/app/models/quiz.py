from sqlalchemy import Column, String, Integer, DateTime
from datetime import datetime
from app.database import Base
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class QuizResult(Base):
    __tablename__ = "quiz_results"

    id = Column(String, primary_key=True, default=generate_uuid)
    mode = Column(String, nullable=False) # "MCQ" or "Practical"
    language = Column(String, nullable=False)
    topics = Column(String, nullable=False) # comma separated topics
    score = Column(Integer, nullable=True) # for MCQ
    total_questions = Column(Integer, nullable=True) # for MCQ
    is_correct = Column(Integer, nullable=True) # for Practical: 1 if true, 0 if false
    details = Column(String, nullable=False) # JSON string of full problem/answers
    created_at = Column(DateTime, default=datetime.utcnow)
