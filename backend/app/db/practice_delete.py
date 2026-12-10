from app.db.session import SessionLocal
from app.models.conversation import Conversation
import app.models.message

with SessionLocal() as session:
    conversation = session.get(Conversation, 2)

    if conversation:
        session.delete(conversation)
        session.commit()
        print("[SUCCESS] Conversation deleted")
    else:
        print("[ERROR] Conversation not found")