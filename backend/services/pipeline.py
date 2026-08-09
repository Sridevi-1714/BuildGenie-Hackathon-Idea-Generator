from agents.idea_agent import generate_ideas
from agents.critic_agent import evaluate_ideas
from agents.improver_agent import improve_idea
from agents.planner_agent import create_plan
from agents.architecture_agent import generate_architecture_diagram
from core.coi_engine import retrieve_context, seed_knowledge_base
from utils.scoring import select_best_idea
from agents.scaffold_agent import generate_scaffold

# Seed RAG on startup
seed_knowledge_base()

def run_pipeline(user_input: dict) -> dict:
    # Stage 1: Generate ideas
    ideas = generate_ideas(user_input)
    
    # Stage 2: Evaluate with critic
    evaluation = evaluate_ideas(ideas, user_input["duration_hours"])
    scored = evaluation["scored_ideas"]
    
    # Stage 3: Select best idea
    best_idea, best_score = select_best_idea(ideas, scored)
    
    # Stage 4: Improve with RAG context
    rag_context = retrieve_context(f"{user_input['domain']} {best_idea['title']}")
    best_idea_enriched = {**best_idea, "rag_context": rag_context}
    refined_idea = improve_idea(best_idea_enriched, best_score)
    
    # Stage 5: Plan and architecture
    build_plan = create_plan(refined_idea, user_input)
    
    # Stage 6: Code scaffold
    code_scaffold = generate_scaffold(refined_idea, user_input)
    
    # Stage 7: Architecture diagram (Mermaid)
    arch_diagram = generate_architecture_diagram(refined_idea, build_plan)
    
    return {
        "raw_ideas": ideas,
        "scores": scored,
        "best_idea": best_idea,
        "best_score": best_score,
        "refined_idea": refined_idea,
        "build_plan": build_plan,
        "code_scaffold": code_scaffold,
        "arch_diagram": arch_diagram
    }
