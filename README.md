# GenAI Chat App

A full-stack AI chatbot learning project built with React, FastAPI, Google Gemini, and PostgreSQL. It supports multiple conversations, saved messages, and conversation-aware AI responses. The React interface is currently a static prototype; frontend API integration is next.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, CSS, ESLint
- **Backend:** Python, FastAPI, Pydantic
- **AI:** Google Gemini via LangChain; Gemini token counting
- **Database:** PostgreSQL, SQLAlchemy ORM, Alembic

## Project Structure

```text
genai-chat-app/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI application and router registration
│   │   ├── api/routes.py            # Conversation and message endpoints
│   │   ├── core/config.py           # Environment settings
│   │   ├── schemas/                 # Request/response validation
│   │   ├── services/
│   │   │   ├── gemini_service.py    # Gemini responses with chat history
│   │   │   └── token_service.py     # Token counting and recent-history limit
│   │   ├── db/
│   │   │   ├── connection.py        # SQLAlchemy engine
│   │   │   ├── base.py              # Declarative Base
│   │   │   ├── session.py           # SessionLocal factory
│   │   │   └── dependencies.py      # FastAPI database-session dependency
│   │   └── models/
│   │       ├── conversation.py
│   │       └── message.py
│   ├── migrations/                  # Alembic migrations
│   ├── alembic.ini
│   ├── requirements.txt
│   └── .env                         # Local only; do not commit
└── frontend/
    ├── src/
    │   ├── main.tsx                # React entry point
    │   ├── App.tsx                 # Main layout and temporary local state
    │   ├── App.css                 # Light-theme styling
    │   ├── index.css               # Global styling
    │   └── components/
    │       ├── ChatHeader.tsx
    │       ├── ChatSidebar.tsx
    │       ├── ConversationList.tsx
    │       ├── ChatMessage.tsx
    │       ├── ChatInput.tsx
    │       └── WelcomeScreen.tsx
    └── package.json
```

## Local Setup

### 1. Backend

From the project root, on Windows PowerShell:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Create a local PostgreSQL database named `genai_chat_db` and configure `backend/.env`:

```dotenv
GEMINI_API_KEY=your_api_key
LLM_MODEL=gemini-3.5-flash-lite
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/genai_chat_db
MAX_HISTORY_TOKENS=4000
```

Verify the connection and apply the existing migrations:

```powershell
python -m app.db.connection
python -m alembic upgrade head
```

Start the API:

```powershell
python -m uvicorn app.main:app --reload
```

Swagger UI: http://127.0.0.1:8000/docs

### 2. Frontend

In another terminal, from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically http://localhost:5173/).

## API Endpoints

All endpoints use the `/api/v1` prefix.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/conversations` | List conversations |
| POST | `/conversations` | Create conversation from `{ "title": "..." }` |
| GET | `/conversations/{conversation_id}` | Get conversation by ID |
| PUT | `/conversations/{conversation_id}` | Update conversation title |
| DELETE | `/conversations/{conversation_id}` | Delete conversation and associated messages |
| GET | `/conversations/{conversation_id}/messages` | Get conversation message history |
| POST | `/conversations/{conversation_id}/messages` | Save user message, generate Gemini reply, save assistant message |

Example POST message body:

```json
{"content": "What is Python?"}
```

The message endpoint returns both saved messages. The earlier standalone `/health` and `/chat` endpoints have been removed.

## Database and Migrations

`Conversation` maps to `conversations` (`id`, `title`, `created_at`). `Message` maps to `messages` (`id`, `conversation_id`, `role`, `content`, `created_at`). One conversation has many messages, and deleting the conversation cascades to its messages through the ORM relationship.

The initial Alembic setup was performed once:

```powershell
python -m alembic init migrations
```

Alembic's `migrations/env.py` imports the SQLAlchemy models and sets `target_metadata = Base.metadata`. The initial migration was generated and applied using:

```powershell
python -m alembic revision --autogenerate -m "create conversations and messages tables"
python -m alembic upgrade head
```

Initial migration: `migrations/versions/65ebf479ddbf_create_conversations_and_messages_tables.py`. The message after `-m` is a description, not a list of tables to create.

**For future database schema changes:**

1. Update or add SQLAlchemy models; ensure new models are imported into Alembic metadata.
2. Generate and review a migration:

   ```powershell
   python -m alembic revision --autogenerate -m "describe schema change"
   ```

3. Apply pending migrations:

   ```powershell
   python -m alembic upgrade head
   ```

Useful inspection commands:

```powershell
python -m alembic current
python -m alembic history
```

Do **not** rerun `alembic init` on an already configured project. On another computer, clone/pull the code and run `alembic upgrade head` to apply existing schema migrations. Local database records are **not** synchronized by Git; use a database backup/restore if the same records are required.

## Conversation Memory

- User and assistant messages are stored in PostgreSQL.
- Previous messages from the current conversation are loaded in chronological order and converted to LangChain `HumanMessage` / `AIMessage` objects.
- `MAX_HISTORY_TOKENS` controls a recent-history selection budget. Current implementation counts individual message contents with Gemini's token-count API; it is **not** a strict limit on the model's entire input.
- The current user message is appended separately before the Gemini call.
- If Gemini fails, the already committed user message remains saved; the endpoint returns a service error.

## Current Progress

- [x] FastAPI, Gemini, PostgreSQL, SQLAlchemy, and Alembic setup
- [x] Conversation CRUD endpoints
- [x] Message persistence and conversation-specific history
- [x] Initial token-aware recent-history selection
- [x] React + TypeScript + Vite setup
- [x] Static light-theme chat UI and reusable components
- [ ] Connect React UI to FastAPI APIs
- [ ] Conversation selection and new-chat state
- [ ] Summarization / advanced history optimization
- [ ] Authentication, final testing, and deployment

> This is a learning project. The React interface currently uses temporary in-memory messages and dummy conversations; the backend database is functional separately.
