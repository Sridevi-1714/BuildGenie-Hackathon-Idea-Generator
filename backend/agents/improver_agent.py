import json
from core.llm_config import call_llm
from core.prompts import IMPROVER_AGENT_PROMPT

def improve_idea(idea: dict, scores: dict) -> dict:
    user_prompt = f"""
    Best Idea: {json.dumps(idea, indent=2)}
    Current Scores: {json.dumps(scores, indent=2)}
    
    Apply Chain-of-Ideas reasoning to refine and improve this idea.
    """
    result = call_llm(IMPROVER_AGENT_PROMPT, user_prompt, temperature=0.8)
    return json.loads(result)