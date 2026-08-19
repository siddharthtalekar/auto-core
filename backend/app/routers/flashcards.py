from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional
from datetime import date, timedelta
import json

from app.database import get_db
from app.models.flashcard import FlashcardDeck, Flashcard
from app.schemas.flashcard import (
    DeckCreate, DeckResponse,
    FlashcardCreate, FlashcardUpdate, FlashcardReview, FlashcardResponse
)

router = APIRouter(prefix="/api/v1/flashcards", tags=["flashcards"])


# ─── Decks ─────────────────────────────────────────────────────────────────────

@router.get("/decks", response_model=List[DeckResponse])
async def get_decks(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(FlashcardDeck))
    return result.scalars().all()


@router.post("/decks", response_model=DeckResponse)
async def create_deck(deck: DeckCreate, db: AsyncSession = Depends(get_db)):
    db_deck = FlashcardDeck(**deck.model_dump())
    db.add(db_deck)
    await db.commit()
    await db.refresh(db_deck)
    return db_deck


@router.delete("/decks/{deck_id}")
async def delete_deck(deck_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(FlashcardDeck).where(FlashcardDeck.id == deck_id))
    deck = result.scalars().first()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    # Delete all cards in deck
    cards = await db.execute(select(Flashcard).where(Flashcard.deck_id == deck_id))
    for card in cards.scalars().all():
        await db.delete(card)
    await db.delete(deck)
    await db.commit()
    return {"ok": True}


# ─── Cards ─────────────────────────────────────────────────────────────────────

@router.get("/decks/{deck_id}/cards", response_model=List[FlashcardResponse])
async def get_cards(deck_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Flashcard).where(Flashcard.deck_id == deck_id))
    return result.scalars().all()


@router.get("/due", response_model=List[FlashcardResponse])
async def get_due_cards(db: AsyncSession = Depends(get_db)):
    """Get all cards due for review today or earlier."""
    today = date.today().isoformat()
    result = await db.execute(select(Flashcard))
    all_cards = result.scalars().all()
    due = [c for c in all_cards if c.next_review is None or c.next_review <= today]
    return due


@router.post("/cards", response_model=FlashcardResponse)
async def create_card(card: FlashcardCreate, db: AsyncSession = Depends(get_db)):
    db_card = Flashcard(**card.model_dump())
    db.add(db_card)
    await db.commit()
    await db.refresh(db_card)
    return db_card


@router.patch("/cards/{card_id}", response_model=FlashcardResponse)
async def update_card(card_id: str, update: FlashcardUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Flashcard).where(Flashcard.id == card_id))
    card = result.scalars().first()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
    for key, val in update.model_dump(exclude_unset=True).items():
        setattr(card, key, val)
    await db.commit()
    await db.refresh(card)
    return card


@router.post("/cards/{card_id}/review", response_model=FlashcardResponse)
async def review_card(card_id: str, review: FlashcardReview, db: AsyncSession = Depends(get_db)):
    """Apply SM-2 spaced repetition algorithm after reviewing a card."""
    result = await db.execute(select(Flashcard).where(Flashcard.id == card_id))
    card = result.scalars().first()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")

    q = max(0, min(5, review.quality))

    # SM-2 algorithm
    if q >= 3:
        if card.repetitions == 0:
            card.interval = 1
        elif card.repetitions == 1:
            card.interval = 6
        else:
            card.interval = round(card.interval * card.easiness)
        card.repetitions += 1
    else:
        card.repetitions = 0
        card.interval = 1

    card.easiness = max(1.3, card.easiness + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    card.next_review = (date.today() + timedelta(days=card.interval)).isoformat()

    await db.commit()
    await db.refresh(card)
    return card


@router.delete("/cards/{card_id}")
async def delete_card(card_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Flashcard).where(Flashcard.id == card_id))
    card = result.scalars().first()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
    await db.delete(card)
    await db.commit()
    return {"ok": True}
