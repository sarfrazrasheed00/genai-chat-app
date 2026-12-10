from sqlalchemy import select

from app.models.conversation import Conversation
from app.db.session import SessionLocal
import app.models.message

with SessionLocal() as session:

    # 1. Get single conversation by ID
    conversation = session.get(Conversation, 1)

    if conversation:
        print("[DEBUG] ID:", conversation.id)
        print("[DEBUG] Title:", conversation.title)
        print("[DEBUG] Created At:", conversation.created_at)
    
    else:
        print("[ERROR] Conversation not found")

    # 2. Get all conversations
    statement = select(Conversation).order_by(Conversation.id)
    # equivalent to: SELECT * FROM conversations ORDER BY id ASC;

    conversations = session.scalars(statement).all()
    if conversations:
        for chat in conversations:
            print(f"ID: {chat.id} | title: {chat.title}")