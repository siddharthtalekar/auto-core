import httpx
import json
from pydantic import BaseModel
from typing import List
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api/v1/quiz", tags=["quiz"])

OLLAMA_URL = "http://localhost:11434"

class QuizRequest(BaseModel):
    language: str
    difficulty: str
    topics: List[str]
    num_questions: int

@router.post("/generate")
async def generate_quiz(req: QuizRequest):
    prompt = f"""
You are an expert programming instructor. Generate a quiz for the following parameters:
- Language: {req.language}
- Difficulty: {req.difficulty}
- Topics: {", ".join(req.topics)}
- Number of Questions: {req.num_questions}

You must return ONLY a JSON array of question objects. Do not wrap it in markdown block quotes. Do not add any conversational text.
Each question object MUST have the following exact structure:
{{
    "question": "The question text",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "correct_answer_index": 0,
    "explanation": "Detailed explanation of why this answer is correct."
}}
Output an array containing exactly {req.num_questions} such objects. Return ONLY valid JSON.
"""
    
    ollama_messages = [
        {"role": "system", "content": "You are a strict JSON generator. Do not output anything except the requested JSON array."},
        {"role": "user", "content": prompt}
    ]

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{OLLAMA_URL}/api/chat",
                json={
                    "model": "llama3.1",
                    "messages": ollama_messages,
                    "stream": False,
                    "format": "json"
                }
            )
            response.raise_for_status()
            data = response.json()
            content = data.get("message", {}).get("content", "[]")
            
            try:
                # attempt to parse to ensure it's valid JSON
                quiz_data = json.loads(content)
                return {"quiz": quiz_data}
            except json.JSONDecodeError:
                # Fallback if there's markdown wrapping
                content = content.strip()
                if content.startswith("```json"):
                    content = content[7:-3].strip()
                elif content.startswith("```"):
                    content = content[3:-3].strip()
                
                try:
                    quiz_data = json.loads(content)
                    return {"quiz": quiz_data}
                except json.JSONDecodeError:
                    raise HTTPException(status_code=500, detail="Failed to parse LLM response as JSON. Content: " + content)
                
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
