import json
from core.llm_config import call_llm
from core.prompts import SCAFFOLD_AGENT_PROMPT

def generate_scaffold(refined_idea: dict, user_input: dict) -> str:
    user_prompt = f"""
    Project: {json.dumps(refined_idea, indent=2)}
    Tech Stack: {', '.join(user_input['tech_stack'])}
    
    Generate starter code scaffold for this hackathon project.
    """
    result = call_llm(SCAFFOLD_AGENT_PROMPT, user_prompt, temperature=0.3)
    return json.loads(result)["scaffold"]