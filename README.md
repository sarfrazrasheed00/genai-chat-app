# GenAI Chat App

A FastAPI-based AI chatbot using Google Gemini, with PostgreSQL for conversation storage. The backend foundation is implemented; chat persistence and the frontend are planned.

## Tech Stack

- **Backend:** Python, FastAPI, Pydantic
- **AI:** Google Gemini via LangChain
- **Database:** PostgreSQL, SQLAlchemy ORM, Alembic
- **Frontend (planned):** Vue 3, TypeScript

## Project Structure

```text
backend/
├── app/
│   ├── main.py                 # FastAPI application
│   ├── api/routes.py           # Health and chat endpoints
│   ├── core/config.py          # Environment configuration
│   ├── schemas/chat.py         # Request/response schemas
│   ├── services/gemini_service.py
│   ├── db/
│   │   ├── connection.py      # PostgreSQL engine
│   │   ├── base.py            # SQLAlchemy declarative base
│   │   └── session.py         # SessionLocal factory
│   └── models/
│       ├── conversation.py
│       └── message.py
├── migrations/                 # Alembic migration scripts
├── alembic.ini                 # Generated during local setup
├── requirements.txt
└── .env                        # Local only; never commit
```

## Setup

Run the following commands from the `backend` directory unless stated otherwise.

**1. Create and activate the virtual environment (one time):**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**2. Install dependencies:**

```powershell
python -m pip install -r requirements.txt
```

For reference, the database packages were installed with:

```powershell
python -m pip install sqlalchemy "psycopg[binary]" alembic
```

**3. Create a local PostgreSQL database** named `genai_chat_db` using pgAdmin 4.

**4. Configure `backend/.env`:**

```dotenv
GEMINI_API_KEY=your_api_key
LLM_MODEL=gemini-3.5-flash-lite
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/genai_chat_db
```

**5. Test the PostgreSQL connection:**

```powershell
python -m app.db.connection
```

This runs `SELECT 1` through the SQLAlchemy engine. A successful test prints `PostgreSQL connected!`.

## Database Models

- `app/db/base.py` defines the SQLAlchemy `Base` class.
- `Conversation` maps to `conversations` (`id`, `title`, `created_at`).
- `Message` maps to `messages` (`id`, `conversation_id`, `role`, `content`, `created_at`).
- One conversation has many messages; `messages.conversation_id` references `conversations.id`.
- `app/db/connection.py` configures the database engine; `app/db/session.py` defines `SessionLocal` for ORM operations.

## Alembic Migrations

These are the steps used to create the database tables.

**1. Initialize Alembic (one time per project):**

```powershell
python -m alembic init migrations
```

Creates `alembic.ini` and the `migrations/` directory. It does **not** create database tables. This step is already completed.

**2. Configure `migrations/env.py` (one-time setup, update imports for new models):**

```python
from app.core.config import settings
from app.db.base import Base
import app.models.conversation
import app.models.message

config.set_main_option(
    "sqlalchemy.url",
    settings.DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1).replace("%", "%%")
)
target_metadata = Base.metadata
```

Alembic uses the imported models and `Base.metadata` to detect schema changes. Import any newly added models here (or through a centralized model import).

**3. Generate the initial migration:**

```powershell
python -m alembic revision --autogenerate -m "create conversations and messages tables"
```

Compares registered SQLAlchemy models with the current database schema and generates a migration file. The text after `-m` is **only a description**; it does not determine table names.

Generated file: `migrations/versions/65ebf479ddbf_create_conversations_and_messages_tables.py`.

**4. Review the generated migration, then apply it:**

```powershell
python -m alembic upgrade head
```

Runs pending migrations. The initial migration creates `conversations` and `messages`; Alembic also tracks the applied revision in `alembic_version`.

**For future model/schema changes, use only these two commands:**

```powershell
python -m alembic revision --autogenerate -m "describe schema change"
# Review the generated migration file first.
python -m alembic upgrade head
```

Other useful commands:

```powershell
python -m alembic current   # Show the database's current revision
python -m alembic history   # Show available migrations
```

Do not rerun `alembic init migrations` for each new table. Running `upgrade head` alone does not generate a migration for newly edited models.

## SQLAlchemy Session

`app/db/session.py` defines the `SessionLocal` session factory:

```python
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
```

Session creation was verified using:

```powershell
python -c "from app.db.session import SessionLocal; session = SessionLocal(); print(type(session)); session.close()"
```

This checks that a Session object can be created; it does not insert a database record.

## Run and Test the API

```powershell
python -m uvicorn app.main:app --reload
```

- Swagger UI: `http://127.0.0.1:8000/docs`
- `GET /api/v1/health` — API health check
- `POST /api/v1/chat` — Send a message to Gemini

Example chat request:

```json
{"message": "Hello!"}
```

The endpoint currently returns a generated response but does **not** save messages to PostgreSQL.

## Development Status

- [x] FastAPI and Gemini integration
- [x] PostgreSQL connection tested
- [x] SQLAlchemy `Conversation` and `Message` models
- [x] Alembic initial migration generated and applied
- [x] SQLAlchemy session factory created and tested
- [ ] Insert and query conversations using sessions
- [ ] CRUD endpoints and persisted chat history
- [ ] Conversation-aware AI context and streaming
- [ ] Vue frontend and authentication

## Updating This README

When adding a new database feature, document: **model change → migration command → generated migration → upgrade command → verification**. Keep this file updated alongside the code.
