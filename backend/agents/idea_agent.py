import json
from core.llm_config import call_llm
from core.prompts import IDEA_AGENT_PROMPT

def generate_ideas(user_input: dict) -> list:
    user_prompt = f"""
    Domain: {user_input['domain']}
    Tech Stack: {', '.join(user_input['tech_stack'])}
    Theme: {user_input.get('theme', 'Open')}
    Team Size: {user_input['team_size']}
    Duration: {user_input['duration_hours']} hours
    Difficulty: {user_input['difficulty']}
    
    Generate 3 hackathon project ideas.
    """
    result = call_llm(IDEA_AGENT_PROMPT, user_prompt)
    return json.loads(result)["ideas"]