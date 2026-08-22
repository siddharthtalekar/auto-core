from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List

from app.database import get_db
from app.models.calendar import TimeBlock
from app.schemas.calendar import TimeBlockCreate, TimeBlockResponse

router = APIRouter(prefix="/api/v1/calendar", tags=["calendar"])

@router.get("/blocks", response_model=List[TimeBlockResponse])
async def get_blocks(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TimeBlock).order_by(TimeBlock.start_time))
    return result.scalars().all()

@router.post("/blocks", response_model=TimeBlockResponse)
async def create_block(block: TimeBlockCreate, db: AsyncSession = Depends(get_db)):
    db_block = TimeBlock(**block.model_dump())
    db.add(db_block)
    await db.commit()
    await db.refresh(db_block)
    return db_block

@router.delete("/blocks/{block_id}")
async def delete_block(block_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TimeBlock).where(TimeBlock.id == block_id))
    block = result.scalars().first()
    if not block:
        raise HTTPException(status_code=404, detail="Time block not found")
    await db.delete(block)
    await db.commit()
    return {"ok": True}
