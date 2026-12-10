from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import BaseMessage, HumanMessage

from app.core.config import settings


class GeminiService:

    def __init__(self):
        self.llm = ChatGoogleGenerativeAI(
            model=settings.LLM_MODEL,
            api_key=settings.GEMINI_API_KEY,
            max_retries=1,
            timeout=60
        )

    def generate(self, prompt: str, history: list[BaseMessage]) -> str:
        
        messages = list(history or [])

        messages.append(HumanMessage(content=prompt))

        response = self.llm.invoke(messages)
        
        # For individual message, now we are sending entire history to llm.
        # response = self.llm.invoke([
        #     HumanMessage(content=prompt)
        # ])

        return response.text


gemini_service = GeminiService()