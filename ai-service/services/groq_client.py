from dotenv import load_dotenv
import os
import re
import json
import logging
from groq import Groq

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

MODEL_CANDIDATES = [
    m for m in [
        os.getenv("GROQ_MODEL"),
        "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
        "qwen/qwen3.8-27b",
        "llama-3.3-70b-versatile",
    ] if m
]

def _extract_json(text: str) -> dict:
    text = re.sub(r"```(?:json)?", "", text).strip()
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        raise ValueError(f"No JSON found: {text[:200]}")
    return json.loads(match.group())

def generate_ai_guide(task: str) -> dict:
    prompt = f"""
    You are a learning assistant. A user wants to: {task}
    Return ONLY raw JSON, no markdown, no explanation:
    {{
      "steps": ["step1", "step2", "step3", "step4", "step5"],
      "tips":  ["tip1", "tip2", "tip3"],
      "resources": [
        {{"title": "Resource name", "url": "https://example.com"}},
        {{"title": "Resource name", "url": "https://example.com"}}
      ]
    }}
    Every resource must have a concise "title" and a real, working "https://" "url" (e.g., official docs, Coursera, YouTube, MDN, LeetCode, GeeksforGeeks).
    """
    for model_name in dict.fromkeys(MODEL_CANDIDATES):
        try:
            response = client.chat.completions.create(
                model=model_name,
                messages=[
                    {
                        "role": "system",
                        "content": "You are a JSON-only responder. Never use markdown. Output raw JSON only."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                max_tokens=1200,
                temperature=0.4,
            )
            raw = (response.choices[0].message.content or "").strip()
            logger.info(f"[Groq raw ({model_name})]: {raw[:300]}")
            return _extract_json(raw)

        except json.JSONDecodeError as e:
            logger.error(f"[Groq] JSON parse failed ({model_name}): {e}")
        except Exception as e:
            logger.error(f"[Groq] API failed ({model_name}): {e}")

    return _fallback(task)

def _fallback(task: str) -> dict:
    logger.warning(f"[Groq] Using fallback for: {task}")
    return {
        "steps": [
            f"Research the fundamentals of {task}",
            "Find structured learning resources",
            "Practice with small exercises",
            "Build a project applying the concepts",
            "Review and fill knowledge gaps"
        ],
        "tips": [
            "Start with basics before advanced topics",
            "Practice daily, even 30 minutes helps",
            "Teach others to solidify understanding"
        ],
        "resources": [
            {
                "title": f"{task} - Official Documentation Search",
                "url": f"https://www.google.com/search?q={task.replace(' ', '+')}+official+documentation",
            },
            {
                "title": f"{task} - YouTube Tutorials",
                "url": f"https://www.youtube.com/results?search_query={task.replace(' ', '+')}",
            },
            {
                "title": "LeetCode Practice Platform",
                "url": "https://leetcode.com/problemset/",
            },
        ]
    }