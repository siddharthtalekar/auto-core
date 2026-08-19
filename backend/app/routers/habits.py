from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from datetime import date

from app.database import get_db
from app.models.habit import Habit, HabitLog
from app.schemas.habit import HabitCreate, HabitUpdate, HabitResponse, HabitLogResponse

router = APIRouter(prefix="/api/v1/habits", tags=["habits"])


@router.get("", response_model=List[HabitResponse])
async def get_habits(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Habit))
    return result.scalars().all()


@router.post("", response_model=HabitResponse)
async def create_habit(habit: HabitCreate, db: AsyncSession = Depends(get_db)):
    db_habit = Habit(**habit.model_dump())
    db.add(db_habit)
    await db.commit()
    await db.refresh(db_habit)
    return db_habit


@router.patch("/{habit_id}", response_model=HabitResponse)
async def update_habit(habit_id: str, update: HabitUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Habit).where(Habit.id == habit_id))
    habit = result.scalars().first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    for key, val in update.model_dump(exclude_unset=True).items():
        setattr(habit, key, val)
    await db.commit()
    await db.refresh(habit)
    return habit


@router.delete("/{habit_id}")
async def delete_habit(habit_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Habit).where(Habit.id == habit_id))
    habit = result.scalars().first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    logs = await db.execute(select(HabitLog).where(HabitLog.habit_id == habit_id))
    for log in logs.scalars().all():
        await db.delete(log)
    await db.delete(habit)
    await db.commit()
    return {"ok": True}


@router.post("/{habit_id}/check")
async def toggle_habit(habit_id: str, db: AsyncSession = Depends(get_db)):
    """Toggle today's completion for a habit."""
    today = date.today().isoformat()
    result = await db.execute(
        select(HabitLog).where(HabitLog.habit_id == habit_id, HabitLog.date == today)
    )
    existing = result.scalars().first()
    if existing:
        await db.delete(existing)
        await db.commit()
        return {"done": False, "date": today}
    else:
        log = HabitLog(habit_id=habit_id, date=today)
        db.add(log)
        await db.commit()
        return {"done": True, "date": today}


@router.get("/{habit_id}/logs", response_model=List[HabitLogResponse])
async def get_habit_logs(habit_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(HabitLog).where(HabitLog.habit_id == habit_id))
    return result.scalars().all()


@router.get("/logs/all")
async def get_all_logs(db: AsyncSession = Depends(get_db)):
    """Get all logs for the heatmap."""
    result = await db.execute(select(HabitLog))
    logs = result.scalars().all()
    return [{"habit_id": l.habit_id, "date": l.date, "done": l.done} for l in logs]
