from app.db.session import SessionLocal
from app.models.conversation import Conversation
import app.models.message

with SessionLocal() as session:
    conversation = Conversation(title="My second AI chat")

    print("[DEBUG] Before add:", conversation.id)
    
    session.add(conversation)

    print("[DEBUG] After add:", conversation.id)

    session.commit()

    print("[DEBUG] after commit", conversation.id)

    session.refresh(conversation)

    print("[SUCCESS] saved", conversation.title)
