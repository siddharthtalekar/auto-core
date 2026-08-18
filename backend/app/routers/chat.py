from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import httpx
import json

from app.database import get_db
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.task import Task
from app.models.note import Note

router = APIRouter(prefix="/api/v1/chat", tags=["chat"])

OLLAMA_URL = "http://localhost:11434"

SYSTEM_PROMPTS = {
    "Study": "You are a patient tutor helping a student understand concepts.",
    "Developer": "You are an expert software engineer helping with code and architecture.",
    "Business": "You are a sharp business advisor helping with strategy and growth.",
}

TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "create_task",
            "description": "Create a new task in the Kanban board.",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {"type": "string", "description": "The title of the task"},
                    "hub": {"type": "string", "enum": ["Study", "Developer", "Business"]},
                    "priority": {"type": "string", "enum": ["Low", "Medium", "High"]}
                },
                "required": ["title", "hub", "priority"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "create_note",
            "description": "Create a new note or document.",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {"type": "string", "description": "The title of the note"},
                    "content": {"type": "string", "description": "The content of the note (Markdown allowed)"},
                    "type": {"type": "string", "enum": ["snippet", "idea", "study"]}
                },
                "required": ["title", "content", "type"]
            }
        }
    }
]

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
        db_conv = Conversation(hub=hub, title=messages[-1]["content"][:30] + "...")
        db.add(db_conv)
        await db.commit()
        await db.refresh(db_conv)
        conversation_id = db_conv.id
    
    user_msg_content = messages[-1]["content"]
    user_msg = Message(conversation_id=conversation_id, role="user", content=user_msg_content)
    db.add(user_msg)
    await db.commit()

    system_prompt = SYSTEM_PROMPTS.get(hub, SYSTEM_PROMPTS["Study"])
    
    # Prepend instructions for tool usage
    system_prompt += "\n\nYou have access to tools. If the user asks you to create a task or note, you MUST call the respective tool. Do NOT explain how to create it, just use the tool."
    
    ollama_messages = [{"role": "system", "content": system_prompt}] + messages

    async def stream_generator():
        from app.database import SessionLocal
        assistant_content = ""
        try:
            async with SessionLocal() as stream_db:
                async with httpx.AsyncClient() as client:
                    async with client.stream(
                        "POST",
                        f"{OLLAMA_URL}/api/chat",
                        json={"model": model, "messages": ollama_messages, "stream": True, "tools": TOOLS},
                        timeout=None
                    ) as response:
                        async for chunk in response.aiter_lines():
                            if chunk:
                                try:
                                    data = json.loads(chunk)
                                    if "message" in data:
                                        msg = data["message"]
                                        
                                        # Handle Tool Calls
                                        if "tool_calls" in msg and msg["tool_calls"]:
                                            for tool_call in msg["tool_calls"]:
                                                func = tool_call["function"]
                                                name = func["name"]
                                                args = func["arguments"]
                                                
                                                if name == "create_task":
                                                    task_title = args.get("title", "New Task")
                                                    new_task = Task(
                                                        title=task_title,
                                                        hub=args.get("hub", hub),
                                                        priority=args.get("priority", "Medium"),
                                                        status="Todo"
                                                    )
                                                    stream_db.add(new_task)
                                                    await stream_db.commit()
                                                    
                                                    tool_msg = f"Created task **{task_title}** ✅\n\n"
                                                    assistant_content += tool_msg
                                                    yield f"data: {json.dumps({'content': tool_msg, 'tool_event': 'task_created'})}\n\n"
                                                    
                                                elif name == "create_note":
                                                    note_title = args.get("title", "New Note")
                                                    new_note = Note(
                                                        title=note_title,
                                                        content=args.get("content", ""),
                                                        type=args.get("type", "idea")
                                                    )
                                                    stream_db.add(new_note)
                                                    await stream_db.commit()
                                                    
                                                    tool_msg = f"Created note **{note_title}** ✅\n\n"
                                                    assistant_content += tool_msg
                                                    yield f"data: {json.dumps({'content': tool_msg, 'tool_event': 'note_created'})}\n\n"
                                        
                                        # Handle normal text content
                                        if "content" in msg and msg["content"]:
                                            content_piece = msg["content"]
                                            assistant_content += content_piece
                                            yield f"data: {json.dumps({'content': content_piece})}\n\n"
                                except json.JSONDecodeError:
                                    pass
                
                # Save assistant message after stream ends
                if assistant_content:
                    assistant_msg = Message(conversation_id=conversation_id, role="assistant", content=assistant_content)
                    stream_db.add(assistant_msg)
                    await stream_db.commit()

        except Exception as e:
            import traceback
            tb = traceback.format_exc()
            yield f"data: {json.dumps({'error': str(e), 'traceback': tb})}\n\n"

        yield f"data: {json.dumps({'done': True, 'conversation_id': conversation_id})}\n\n"

    return StreamingResponse(stream_generator(), media_type="text/event-stream")

@router.post("/simulate")
async def simulate_code(request: Request):
    body = await request.json()
    code = body.get("code", "")
    language = body.get("language", "python")
    model = body.get("model", "llama3.1")

    system_prompt = f"You are a strict code execution engine for {language}. The user will provide {language} code. You must simulate running it and provide ONLY the exact standard output (stdout) or compilation/runtime errors that would be produced. Do not explain the code. Do not wrap the output in markdown blocks, just output the raw text."

    ollama_messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": code}
    ]

    async def stream_generator():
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
                                    yield f"data: {json.dumps({'content': content_piece})}\n\n"
                            except json.JSONDecodeError:
                                pass
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(stream_generator(), media_type="text/event-stream")
