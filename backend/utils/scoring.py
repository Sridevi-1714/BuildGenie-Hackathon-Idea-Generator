def select_best_idea(ideas: list, scored: list) -> tuple:
    """Returns (best_idea, best_score_dict)"""
    best_index = max(range(len(scored)), key=lambda i: scored[i]['total'])
    return ideas[best_index], scored[best_index]

def normalize_scores(score: dict) -> dict:
    total = score['innovation'] + score['feasibility'] + score['impact']
    return {**score, "total": round(total, 2)}