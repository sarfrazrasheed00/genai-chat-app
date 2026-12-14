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


    
    def stream_generate(self, prompt: str, history: list[BaseMessage]):
        messages = list(history or [])
        messages.append(HumanMessage(content=prompt))

        for chunk in self.llm.stream(messages):
            if chunk.text:
                yield chunk.text


    def generate_title(self, message: str) -> str:
        prompt = f"""
        Generate a short, meaningful title for this conversation.

        Rules:
        - Summarize the user's main topic.
        - Maximum 6 words.
        - No quotation marks.
        - No markdown.
        - Return only the title.
        - Use the same language as the user.

        User message:
        {message}
        """

        title = self.generate(prompt=prompt, history=[])

        return title.strip().strip('"').strip("'")


gemini_service = GeminiService()