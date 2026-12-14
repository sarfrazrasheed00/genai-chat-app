

from fastapi.responses import StreamingResponse
from app.db.session import SessionLocal
from fastapi import APIRouter, Depends, HTTPException
from langchain_core.messages import AIMessage, HumanMessage
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.schemas.chat import ConversationCreate
from app.services.gemini_service import gemini_service

from app.db.dependencies import get_db
from app.models.conversation import Conversation
from app.models.message import Message
from app.schemas.message import MessageCreate, MessageResponse
from app.core.config import settings
from app.services.token_service import limit_history

router = APIRouter()

@router.get("/conversations")
def get_conversations(db: Session = Depends(get_db)):
    # print("[DEBUG] 3. Endpoint executing")

    statement = select(Conversation).order_by(Conversation.created_at.desc(), Conversation.id.desc())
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

@router.post(
    "/conversations/{conversation_id}/messages",
    response_model=list[MessageResponse],
    status_code=201    
    )
def create_message(
    conversation_id: int,
    request: MessageCreate,
    db: Session = Depends(get_db)
    ) -> list[Message]:

    conversation = db.get(Conversation, conversation_id)

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="conversation not found"
        )

    # 1. Save user message
    user_message = Message(
        conversation_id = conversation_id,
        role="user",
        content=request.content
    )

    db.add(user_message)
    db.commit()
    db.refresh(user_message)

    # Retrieve previous conversation messages
    statement = (
        select(Message)
        .where(
            Message.conversation_id == conversation_id,
            Message.id != user_message.id
        )
        .order_by(Message.created_at, Message.id)
    )

    previous_messages = db.scalars(statement).all()

    # Convert database messages into LangChain messages
    history = []

    for msg in previous_messages:
        if msg.role == "user":
            history.append(HumanMessage(content=msg.content))

        elif msg.role == "assistant":
            history.append(AIMessage(content=msg.content))

    print("[DEBUG] Previous messages:", len(history))

    limited_history = limit_history(
    history=history,
        max_tokens=settings.MAX_HISTORY_TOKENS
    )

    print("[DEBUG] Total History:", len(history))
    print("[DEBUG] Limited History:", len(limited_history))

    # Generate Gemini response
    try:
        answer = gemini_service.generate(
            prompt=request.content,
            history=limited_history
        )

    except Exception as error:
        print("[ERROR] Gemini API failed:", repr(error))

        raise HTTPException(
            status_code=503,
            detail="AI service is temporarily unavailable. Please try again."
        ) from error
    
    # 2. Save assistant message
    assistant_message = Message(
        conversation_id = conversation_id,
        role="assistant",
        content=answer
    )

    db.add(assistant_message)
    db.commit()
    db.refresh(assistant_message)

    print("[DEBUG] Conversation title:", repr(conversation.title))
    print("[DEBUG] Previous messages:", len(previous_messages))

    if conversation.title == "New Chat" and len(previous_messages) == 0:
        try:
            print("[DEBUG] Generating AI title...")

            generated_title = gemini_service.generate_title(
                request.content
            )

            print("[DEBUG] Generated title:", generated_title)

            conversation.title = generated_title
            db.commit()

            print("[DEBUG] Title saved successfully")

        except Exception as error:
            print("[ERROR] Title generation failed:", repr(error))

    return [user_message, assistant_message]

@router.get(
    "/conversations/{conversation_id}/messages",
    response_model=list[MessageResponse]        
    )
def get_messages(
    conversation_id: int,
    db:Session = Depends(get_db)
    ):
    conversation = db.get(Conversation, conversation_id)

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="conversation not found"
        )

    # statement = (
    #     select(Message)
    #     .where(Message.conversation_id == conversation_id)
    #     .order_by(Message.created_at, Message.id)         
    #     )

    statement = select(Message)
    # print("[DEBUG 1] Basic SELECT: It means data will be retrieved from Message table.")
    # print(statement)

    statement = statement.where(
        Message.conversation_id == conversation_id
    )
    # print("[DEBUG 2] After WHERE:")
    # print(statement)

    statement = statement.order_by(
        Message.created_at,
        Message.id
    )
    # print("[DEBUG 3] After ORDER BY:")
    # print(statement)
    
    messages = db.scalars(statement).all()

    return messages


@router.post("/conversations/{conversation_id}/messages/stream")
def stream_message(
    conversation_id: int,
    request: MessageCreate,
    db: Session = Depends(get_db)
):
    conversation = db.get(Conversation, conversation_id)

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    # Save user message
    user_message = Message(
        conversation_id=conversation_id,
        role="user",
        content=request.content
    )

    db.add(user_message)
    db.commit()
    db.refresh(user_message)

    # Retrieve previous messages
    statement = (
        select(Message)
        .where(
            Message.conversation_id == conversation_id,
            Message.id != user_message.id
        )
        .order_by(Message.created_at, Message.id)
    )

    previous_messages = db.scalars(statement).all()

    history = []

    for msg in previous_messages:
        if msg.role == "user":
            history.append(HumanMessage(content=msg.content))
        elif msg.role == "assistant":
            history.append(AIMessage(content=msg.content))

    limited_history = limit_history(
        history=history,
        max_tokens=settings.MAX_HISTORY_TOKENS
    )

    is_first_message = (
        conversation.title == "New Chat"
        and len(previous_messages) == 0
    )

    def generate_stream():
        full_response = ""

        try:
            for chunk in gemini_service.stream_generate(
                prompt=request.content,
                history=limited_history
            ):
                full_response += chunk
                yield chunk

        except Exception as error:
            print("[ERROR] Gemini streaming failed:", repr(error))
            return

        # Save complete assistant response
        with SessionLocal() as session:
            assistant_message = Message(
                conversation_id=conversation_id,
                role="assistant",
                content=full_response
            )

            session.add(assistant_message)
            session.commit()

        # Generate AI title after first message
        if is_first_message:
            try:
                title = gemini_service.generate_title(
                    request.content
                )

                with SessionLocal() as session:
                    saved_conversation = session.get(
                        Conversation, conversation_id
                    )

                    if saved_conversation:
                        saved_conversation.title = title
                        session.commit()

            except Exception as error:
                print("[ERROR] Title generation failed:", repr(error))

    return StreamingResponse(
        generate_stream(),
        media_type="text/plain; charset=utf-8"
    )
    