import json
from core.llm_config import call_llm
from core.prompts import PLANNER_AGENT_PROMPT

def create_plan(refined_idea: dict, user_input: dict) -> dict:
    user_prompt = f"""
    Refined Idea: {json.dumps(refined_idea, indent=2)}
    Tech Stack: {', '.join(user_input['tech_stack'])}
    Duration: {user_input['duration_hours']} hours
    Team Size: {user_input['team_size']}
    
    Create a detailed architecture and time-boxed build plan.
    """
    result = call_llm(PLANNER_AGENT_PROMPT, user_prompt, temperature=0.4)
    return json.loads(result)