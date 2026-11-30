def distill_trade_lessons(lessons: list[str]) -> list[str] | None:
    # OpenAI is reserved for Food logging only (backend/app/food_ai.py). This always
    # falls back to the raw lessons_learnt list rather than calling the API.
    return None
