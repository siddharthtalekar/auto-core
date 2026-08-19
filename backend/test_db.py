import asyncio
from app.database import async_session_maker
from app.models.task import Task
from sqlalchemy.future import select

async def main():
    async with async_session_maker() as session:
        try:
            result = await session.execute(select(Task))
            tasks = result.scalars().all()
            print(f"Success! Found {len(tasks)} tasks.")
        except Exception as e:
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(main())
