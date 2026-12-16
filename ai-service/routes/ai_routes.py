from fastapi import APIRouter
from pydantic import BaseModel
from logic.recommender import get_ai_recommendation

router = APIRouter()

class TaskRequest(BaseModel):
    task: str
    skills: list[str] = []

# ❌ Pehle: @router.post("/ai/recommend")  → banta tha /ai/ai/recommend
# ✅ Fix:
@router.post("/recommend")
def recommend(req: TaskRequest):
    result = get_ai_recommendation(req.task, req.skills)
    return {
        "task": req.task,
        "ai_output": result,
        "model": "llama3 (Groq)",
        "ai_powered": True
    }