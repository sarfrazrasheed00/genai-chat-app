

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.schemas.chat import ChatRequest, ChatResponse, ConversationCreate
from app.services.gemini_service import gemini_service

from app.db.dependencies import get_db
from app.models.conversation import Conversation
import app.models.message

router = APIRouter()

@router.get("/health")
def health():
    return {"status": "healthy"}

@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    
    # print terminal me ayega
    print("[DEBUG] Request object:", request)
    print("[DEBUG] Request type:", type(request))
    print("[DEBUG] Request dictionary:", request.model_dump())
    print("[DEBUG] User message:", request.message)
    answer = gemini_service.generate(request.message)

    # this response variable comes from chat/ChatResponse
    return ChatResponse(response=answer)

@router.get("/conversations")
def get_conversations(db: Session = Depends(get_db)):
    print("[DEBUG] 3. Endpoint executing")

    statement = select(Conversation).order_by(Conversation.id)
    conversations = db.scalars(statement).all()

    return conversations

@router.post("/conversations")
def create_conversation(request: ConversationCreate, db: Session = Depends(get_db)):
    conversation = Conversation(title = request.title)

    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return conversation

@router.get("/conversations/{conversation_id}")
def get_conversation(
    conversation_id: int,
    db: Session = Depends(get_db)
):
    
    conversation = db.get(Conversation, conversation_id)

    if not conversation:
        raise HTTPException(
            status_code = 404,
            detail="Conversation not found."
        )

    return conversation

@router.put("/conversations/{conversation_id}")
def update_conversation(
    conversation_id: int,
    request: ConversationCreate,
    db: Session = Depends(get_db)):

    conversation = db.get(Conversation, conversation_id)

    if conversation:
        conversation.title = request.title
        db.commit()
        db.refresh(conversation)
        return conversation
    else:
        raise HTTPException(
            status_code=404,
            detail="conversation not found"
        )    

@router.delete("/conversations/{conversation_id}")
def delete_conversation(
    conversation_id: int,
    db: Session = Depends(get_db)):

    conversation = db.get(Conversation, conversation_id)

    if conversation:
        db.delete(conversation)
        db.commit()

        return {"message": "Conversation deleted successfully"}
    
    else:
        raise HTTPException(
            status_code=404,
            detail="conversation not found"
        )    