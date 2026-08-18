from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import httpx
import json

from app.database import get_db
from app.models.conversation import Conversation
from app.models.message import Message

router = APIRouter(prefix="/api/v1/chat", tags=["chat"])

OLLAMA_URL = "http://localhost:11434"

SYSTEM_PROMPTS = {
    "Study": "You are a patient tutor helping a student understand concepts.",
    "Developer": "You are an expert software engineer helping with code and architecture.",
    "Business": "You are a sharp business advisor helping with strategy and growth.",
}

@router.get("/models")
async def get_models():
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{OLLAMA_URL}/api/tags")
            response.raise_for_status()
            return response.json()
    except Exception as e:
        return {"models": []}

@router.post("")
async def chat(request: Request, db: AsyncSession = Depends(get_db)):
    body = await request.json()
    conversation_id = body.get("conversation_id")
    messages = body.get("messages", [])
    model = body.get("model", "llama3.1")
    hub = body.get("hub", "Study")

    if not conversation_id:
        # Create a new conversation if not provided
        db_conv = Conversation(hub=hub, title=messages[-1]["content"][:30] + "...")
        db.add(db_conv)
        await db.commit()
        await db.refresh(db_conv)
        conversation_id = db_conv.id
    
    # Save user message
    user_msg_content = messages[-1]["content"]
    user_msg = Message(conversation_id=conversation_id, role="user", content=user_msg_content)
    db.add(user_msg)
    await db.commit()

    # Prepend system prompt based on hub
    system_prompt = SYSTEM_PROMPTS.get(hub, SYSTEM_PROMPTS["Study"])
    ollama_messages = [{"role": "system", "content": system_prompt}] + messages

    async def stream_generator():
        assistant_content = ""
        try:
            async with httpx.AsyncClient() as client:
                async with client.stream(
                    "POST",
                    f"{OLLAMA_URL}/api/chat",
                    json={"model": model, "messages": ollama_messages, "stream": True},
                    timeout=None
                ) as response:
                    async for chunk in response.aiter_lines():
                        if chunk:
                            try:
                                data = json.loads(chunk)
                                if "message" in data and "content" in data["message"]:
                                    content_piece = data["message"]["content"]
                                    assistant_content += content_piece
                                    yield f"data: {json.dumps({'content': content_piece})}\n\n"
                            except json.JSONDecodeError:
                                pass
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
        
        # Save assistant message after stream ends
        if assistant_content:
            assistant_msg = Message(conversation_id=conversation_id, role="assistant", content=assistant_content)
            db.add(assistant_msg)
            await db.commit()

        yield f"data: {json.dumps({'done': True, 'conversation_id': conversation_id})}\n\n"

    return StreamingResponse(stream_generator(), media_type="text/event-stream")
