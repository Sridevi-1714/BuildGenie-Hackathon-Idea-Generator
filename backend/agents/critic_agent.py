import json
from core.llm_config import call_llm
from core.prompts import CRITIC_AGENT_PROMPT

def evaluate_ideas(ideas: list, duration_hours: int) -> dict:
    user_prompt = f"""
    Evaluate these {len(ideas)} hackathon ideas for a {duration_hours}-hour hackathon:
    {json.dumps(ideas, indent=2)}
    """
    result = call_llm(CRITIC_AGENT_PROMPT, user_prompt, temperature=0.3)
    return json.loads(result)