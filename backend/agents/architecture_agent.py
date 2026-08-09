from core.llm_config import call_llm
import json, re

ARCH_PROMPT = """
You are a software architecture expert generating Mermaid flowchart diagrams.

STRICT MERMAID SYNTAX RULES — follow every rule or the diagram will break:
1. Node IDs must be SHORT alphanumeric only: A1, ORCH, LLM, OUT. NO spaces, NO special chars in IDs.
2. Node labels MUST always use double quotes: A1["Label Here"] — never A1[Label Here]
3. Subgraph labels MUST use double quotes: subgraph BLOCK["Block Title"]
4. Edge labels must be short, single-word or hyphenated: -->|submit| -->|ideas| -->|refine|
5. NEVER create a self-loop (a node pointing to itself): A1 --> A1 is FORBIDDEN
6. Every node ID must be globally unique across all subgraphs
7. Use flowchart TD as the first line

Diagram structure to follow:
- subgraph INPUT["INPUT LAYER"] — user + UI entry points
- subgraph ORCH["ORCHESTRATOR"] — backend controller
- subgraph KNOW["KNOWLEDGE LAYER"] — DB, RAG, prompt templates
- subgraph AGENTS["AGENT FLOW"] — AI agents in sequence (A1->A2->A3->A4)
- subgraph LLM_BLOCK["LLM ENGINE"] — the AI model
- subgraph OUTPUT["OUTPUT LAYER"] — formatter + final output

Connect layers with labeled arrows. Use real names from the project idea.

Return ONLY valid JSON, no markdown, no backticks:
{
  "mermaid_code": "flowchart TD\\n  subgraph INPUT[\\"INPUT LAYER\\"]\\n    USER[\\"User Web/API\\"]\\n  end\\n  ...",
  "summary": "One sentence describing the architecture."
}
"""

def generate_architecture_diagram(refined_idea: dict, build_plan: dict) -> dict:
    user_prompt = f"""
Project: {refined_idea.get('title', '')}
Description: {refined_idea.get('description', '')}
Key Features: {', '.join(refined_idea.get('key_features', []))}
Tech Stack: {', '.join(refined_idea.get('tech_stack', []))}
Data Flow: {build_plan.get('architecture', {}).get('data_flow', '')}
API Endpoints: {', '.join(build_plan.get('architecture', {}).get('api_endpoints', []))}

Generate the Mermaid architecture diagram following all syntax rules strictly.
"""
    raw = call_llm(ARCH_PROMPT, user_prompt, temperature=0.2)
    try:
        data = json.loads(raw)
        code = data.get("mermaid_code", "")
        code = re.sub(r"```mermaid|```", "", code).strip()
        return {
            "mermaid_code": code,
            "summary": data.get("summary", "")
        }
    except Exception:
        return {
            "mermaid_code": _fallback_diagram(refined_idea),
            "summary": f"System architecture for {refined_idea.get('title', 'project')}"
        }

def _fallback_diagram(refined_idea: dict) -> str:
    title = refined_idea.get("title", "Project")
    stack = refined_idea.get("tech_stack", ["React", "FastAPI"])
    fe = stack[0] if stack else "React"
    be = stack[1] if len(stack) > 1 else "FastAPI"
    return f"""flowchart TD
  subgraph INPUT["INPUT LAYER"]
    USER["User Web / API"]
    UI["{fe} UI"]
  end

  subgraph ORCH["ORCHESTRATOR"]
    PARSER["Request Parser & Coordinator"]
  end

  subgraph AGENTS["AGENT FLOW"]
    A1["Idea Agent"]
    A2["Critic Agent"]
    A3["Improver Agent"]
    A4["Planner Agent"]
    A1 -->|ideas| A2
    A2 -->|feedback| A3
    A3 -->|refined| A4
  end

  subgraph LLM_BLOCK["LLM ENGINE"]
    ENGINE["Groq / OpenAI API"]
  end

  subgraph OUTPUT["OUTPUT LAYER"]
    FMT["{be} Formatter"]
    FINAL["{title}"]
  end

  USER --> UI
  UI -->|submit| PARSER
  PARSER -->|coordinate| AGENTS
  AGENTS -->|generate| ENGINE
  ENGINE -->|response| FMT
  FMT -->|deliver| FINAL
"""
