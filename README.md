# BuildGenie ⚡
AI-Powered Hackathon Idea Generator

## What It Does
BuildGenie uses a 5-stage multi-agent AI pipeline to generate,
evaluate, refine, and plan complete hackathon project ideas.

## Tech Stack
- Backend: Python, FastAPI, Groq API (llama-3.1-8b-instant)
- AI/ML: LLM Agents, ChromaDB, SentenceTransformers
- Frontend: React.js, Axios

## How to Run

### Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload

### Frontend
cd frontend/buildgenie-ui
npm install
npm start

## Pipeline Stages
1. Idea Agent — generates 3 ideas
2. Critic Agent — scores on Innovation, Feasibility, Impact
3. Improver Agent — refines best idea using COI + RAG
4. Planner Agent — creates build plan and architecture
5. Scaffold Agent — generates starter code files
