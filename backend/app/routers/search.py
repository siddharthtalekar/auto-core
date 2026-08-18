from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import or_

from app.database import get_db
from app.models.task import Task
from app.models.note import Note

router = APIRouter(prefix="/api/v1/search", tags=["search"])

@router.get("")
async def search(q: str = Query(..., min_length=1), db: AsyncSession = Depends(get_db)):
    """Full-text search across tasks and notes using SQLite LIKE matching."""
    pattern = f"%{q}%"

    task_result = await db.execute(
        select(Task).where(
            or_(Task.title.ilike(pattern))
        ).limit(10)
    )
    tasks = task_result.scalars().all()

    note_result = await db.execute(
        select(Note).where(
            or_(Note.title.ilike(pattern), Note.content.ilike(pattern))
        ).limit(10)
    )
    notes = note_result.scalars().all()

    return {
        "tasks": [
            {"id": t.id, "title": t.title, "hub": t.hub, "status": t.status, "priority": t.priority}
            for t in tasks
        ],
        "notes": [
            {"id": n.id, "title": n.title, "type": n.type, "snippet": n.content[:80]}
            for n in notes
        ],
    }
