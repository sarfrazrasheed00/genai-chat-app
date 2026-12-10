from app.models.conversation import Conversation
from app.db.session import SessionLocal
import app.models.message

with SessionLocal() as session:
    conversation = session.get(Conversation, 1)

    if conversation:

        # print("[BEFORE]", conversation.title)

        # 2. Update title
        conversation.title = "My Updated AI Chat"
    
        # 3. Save changes
        session.commit()

        # print("[AFTER]", conversation.title)
        
    # else:
        # print("[ERROR] Conversation not found")