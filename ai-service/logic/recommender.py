from services.groq_client import generate_ai_guide

def get_ai_recommendation(task, user_skills=None):

    guide = generate_ai_guide(task)

    # 🔥 personalization layer
    if user_skills:
        guide["personalized"] = f"Based on your skills: {', '.join(user_skills)}"

    return guide