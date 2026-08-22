import httpx
import json
from pydantic import BaseModel
from typing import List
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models.quiz import QuizResult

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

You must return ONLY a JSON object with a single key "quiz", which contains an array of exactly {req.num_questions} question objects. Do not add any conversational text.
Each question object MUST have the following exact structure:
{{
    "question": "The question text",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "correct_answer_index": 0,
    "explanation": "Detailed explanation of why this answer is correct."
}}
Return ONLY valid JSON. Example structure:
{{
  "quiz": [
    {{
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correct_answer_index": 0,
      "explanation": "..."
    }}
  ]
}}
"""
    
    ollama_messages = [
        {"role": "system", "content": "You are a strict JSON generator. Do not output anything except the requested JSON object."},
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
            
            def normalize_quiz_data(parsed_data):
                if isinstance(parsed_data, dict):
                    if "quiz" in parsed_data:
                        parsed_data = parsed_data["quiz"]
                    elif "questions" in parsed_data:
                        parsed_data = parsed_data["questions"]
                
                if isinstance(parsed_data, dict) and "question" in parsed_data and "options" in parsed_data:
                    return [parsed_data]
                
                if isinstance(parsed_data, list):
                    return parsed_data
                return []

            try:
                quiz_data = json.loads(content)
                return {"quiz": normalize_quiz_data(quiz_data)}
            except json.JSONDecodeError:
                content = content.strip()
                if content.startswith("```json"):
                    content = content[7:-3].strip()
                elif content.startswith("```"):
                    content = content[3:-3].strip()
                
                try:
                    quiz_data = json.loads(content)
                    return {"quiz": normalize_quiz_data(quiz_data)}
                except json.JSONDecodeError:
                    raise HTTPException(status_code=500, detail="Failed to parse LLM response as JSON. Content: " + content)

                
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class PracticalQuizRequest(BaseModel):
    language: str
    difficulty: str
    topics: List[str]

@router.post("/practical/generate")
async def generate_practical_quiz(req: PracticalQuizRequest):
    prompt = f"""
You are an expert programming instructor. Generate a practical coding problem for the following parameters:
- Language: {req.language}
- Difficulty: {req.difficulty}
- Topics: {", ".join(req.topics)}

You must return ONLY a JSON object. Do not add any conversational text.
The JSON object MUST have the following exact structure:
{{
    "title": "Problem Title",
    "description": "Detailed problem description including constraints.",
    "examples": "Example inputs and outputs.",
    "starter_code": "Initial code snippet with function signature for the student to start with in {req.language}."
}}
Return ONLY valid JSON.
"""
    
    ollama_messages = [
        {"role": "system", "content": "You are a strict JSON generator. Do not output anything except the requested JSON object."},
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
            content = data.get("message", {}).get("content", "{}")
            
            try:
                problem_data = json.loads(content)
                return {"problem": problem_data}
            except json.JSONDecodeError:
                content = content.strip()
                if content.startswith("```json"):
                    content = content[7:-3].strip()
                elif content.startswith("```"):
                    content = content[3:-3].strip()
                
                try:
                    problem_data = json.loads(content)
                    return {"problem": problem_data}
                except json.JSONDecodeError:
                    raise HTTPException(status_code=500, detail="Failed to parse LLM response as JSON. Content: " + content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class PracticalCheckRequest(BaseModel):
    language: str
    problem_description: str
    user_code: str

@router.post("/practical/check")
async def check_practical_quiz(req: PracticalCheckRequest):
    prompt = f"""
You are an expert programming instructor. Review the following student code for a practical coding problem.

Language: {req.language}

Problem Description:
{req.problem_description}

Student's Code:
{req.user_code}

Evaluate the student's code. Does it correctly solve the problem? Are there any logical errors or edge cases missed?
You must return ONLY a JSON object. Do not add any conversational text.
The JSON object MUST have the following exact structure:
{{
    "is_correct": true,
    "feedback": "Detailed feedback on the student's code. What they did well, where they failed, and hints for improvement.",
    "reference_solution": "A correct reference solution for the problem in {req.language}."
}}
Return ONLY valid JSON.
"""
    
    ollama_messages = [
        {"role": "system", "content": "You are a strict JSON generator. Do not output anything except the requested JSON object."},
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
            content = data.get("message", {}).get("content", "{}")
            
            try:
                result_data = json.loads(content)
                return {"result": result_data}
            except json.JSONDecodeError:
                content = content.strip()
                if content.startswith("```json"):
                    content = content[7:-3].strip()
                elif content.startswith("```"):
                    content = content[3:-3].strip()
                
                try:
                    result_data = json.loads(content)
                    return {"result": result_data}
                except json.JSONDecodeError:
                    raise HTTPException(status_code=500, detail="Failed to parse LLM response as JSON. Content: " + content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class SaveQuizRequest(BaseModel):
    mode: str
    language: str
    topics: List[str]
    score: int = None
    total_questions: int = None
    is_correct: bool = None
    details: str

@router.post("/save")
async def save_quiz_result(req: SaveQuizRequest, db: AsyncSession = Depends(get_db)):
    try:
        new_result = QuizResult(
            mode=req.mode,
            language=req.language,
            topics=",".join(req.topics),
            score=req.score,
            total_questions=req.total_questions,
            is_correct=1 if req.is_correct else 0 if req.is_correct is False else None,
            details=req.details
        )
        db.add(new_result)
        await db.commit()
        return {"status": "success", "id": new_result.id}
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history")
async def get_quiz_history(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(QuizResult).order_by(desc(QuizResult.created_at)))
        history = result.scalars().all()
        return {"history": history}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class HintRequest(BaseModel):
    language: str
    problem_description: str
    user_code: str

@router.post("/practical/hint")
async def get_practical_hint(req: HintRequest):
    prompt = f"""
You are an expert programming instructor helping a student with a practical coding problem.

Language: {req.language}

Problem Description:
{req.problem_description}

Student's Current Code:
{req.user_code}

The student is stuck and needs a hint. Provide a brief, gentle hint pointing them in the right direction. 
DO NOT give them the final code or exact solution. Point out a logical flaw, suggest a concept to look into, or ask a guiding question.
You must return ONLY a JSON object with the exact structure:
{{
    "hint": "Your hint text here"
}}
"""
    ollama_messages = [
        {"role": "system", "content": "You are a strict JSON generator. Do not output anything except the requested JSON object."},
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
            content = data.get("message", {}).get("content", "{}")
            
            try:
                hint_data = json.loads(content)
                return {"hint": hint_data.get("hint", "No hint generated.")}
            except json.JSONDecodeError:
                content = content.strip()
                if content.startswith("```json"):
                    content = content[7:-3].strip()
                elif content.startswith("```"):
                    content = content[3:-3].strip()
                
                try:
                    hint_data = json.loads(content)
                    return {"hint": hint_data.get("hint", "No hint generated.")}
                except json.JSONDecodeError:
                    raise HTTPException(status_code=500, detail="Failed to parse LLM response.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class InterviewChatRequest(BaseModel):
    language: str
    difficulty: str
    topics: List[str]
    messages: List[dict] # [{"role": "user"/"assistant", "content": "..."}]

@router.post("/interview/chat")
async def interview_chat(req: InterviewChatRequest):
    system_prompt = f"""
You are an expert technical interviewer conducting a mock interview for a {req.difficulty} {req.language} role.
Topics to cover: {", ".join(req.topics)}.
Rules:
1. If the user has just started (no previous messages), ask the first technical question.
2. If the user answered a question, briefly evaluate their answer (correct/incorrect, what they missed), and then ask the next question.
3. Keep your responses concise and conversational.
4. Do NOT output JSON, just regular text.
"""
    
    ollama_messages = [{"role": "system", "content": system_prompt}] + req.messages

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{OLLAMA_URL}/api/chat",
                json={
                    "model": "llama3.1",
                    "messages": ollama_messages,
                    "stream": False,
                }
            )
            response.raise_for_status()
            data = response.json()
            content = data.get("message", {}).get("content", "")
            return {"response": content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
