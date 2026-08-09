from fastapi import APIRouter, HTTPException
from models.schema import UserInput
from services.pipeline import run_pipeline

router = APIRouter()

@router.post("/generate")
async def generate(user_input: UserInput):
    try:
        result = run_pipeline(user_input.dict())
        return {"status": "success", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/health")
async def health():
    return {"status": "ok"}
