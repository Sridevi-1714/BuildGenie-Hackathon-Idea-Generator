from pydantic import BaseModel
from typing import List, Optional

class UserInput(BaseModel):
    domain: str           # e.g. "Healthcare"
    tech_stack: List[str] # e.g. ["React", "FastAPI", "MongoDB"]
    theme: Optional[str] = ""
    team_size: int = 2
    duration_hours: int = 24
    difficulty: str = "intermediate"  # beginner / intermediate / advanced

class IdeaScore(BaseModel):
    innovation: float
    feasibility: float
    impact: float
    total: float
    reasoning: str

class Idea(BaseModel):
    title: str
    description: str
    key_features: List[str]
    tech_stack: List[str]
    score: Optional[IdeaScore] = None

class RefinedIdea(BaseModel):
    title: str
    description: str
    key_features: List[str]
    tech_stack: List[str]
    improvements: List[str]

class Architecture(BaseModel):
    components: List[str]
    data_flow: str
    api_endpoints: List[str]

class BuildPlan(BaseModel):
    phases: List[dict]   # [{phase, duration, tasks}]
    architecture: Architecture

class PipelineOutput(BaseModel):
    raw_ideas: List[Idea]
    best_idea: Idea
    refined_idea: RefinedIdea
    build_plan: BuildPlan
    code_scaffold: str