from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import engine, Base
from app.routers import health, tasks, notes, conversations, chat, search, flashcards, habits, quiz, calendar

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database — creates all tables including new ones
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(title="Personal OS API", lifespan=lifespan)

# Allow Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(tasks.router)
app.include_router(notes.router)
app.include_router(conversations.router)
app.include_router(chat.router)
app.include_router(search.router)
app.include_router(flashcards.router)
app.include_router(habits.router)
app.include_router(quiz.router)
app.include_router(calendar.router)
