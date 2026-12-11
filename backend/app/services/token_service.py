from google import genai
from app.core.config import settings
from langchain_core.messages import BaseMessage

client = genai.Client(api_key=settings.GEMINI_API_KEY)


def count_tokens(text: str) -> int:
    response = client.models.count_tokens(
        model=settings.LLM_MODEL,
        contents=text
    )

    return response.total_tokens



def limit_history(
    history: list[BaseMessage],
    max_tokens: int
) -> list[BaseMessage]:

    selected_messages = []
    total_tokens = 0

    for message in reversed(history):

        tokens = count_tokens(str(message.content))

        if total_tokens + tokens > max_tokens:
            break

        selected_messages.append(message)
        total_tokens += tokens

    selected_messages.reverse()

    print("[DEBUG] History tokens:", total_tokens)
    print("[DEBUG] Selected messages:", len(selected_messages))

    return selected_messages