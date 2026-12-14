# GenAI Chat App

A full-stack AI chatbot built for learning React, FastAPI, Gemini, and PostgreSQL.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, CSS
- **Backend:** Python, FastAPI, Pydantic
- **AI:** Google Gemini, LangChain
- **Database:** PostgreSQL, SQLAlchemy ORM, Alembic

## Features

- Chat with Gemini with **live streaming responses** and Markdown formatting.
- Save conversations and messages in PostgreSQL.
- AI-generated conversation titles; manually rename or delete chats.
- View previous chats and continue with conversation history.
- Create a new conversation when the first message is sent.
- Recent-message history limiting, auto-scrolling, and basic error notifications.

## How to Run Locally (Windows / PowerShell)

### Before you start

Install **Python**, **Node.js (with npm)**, and **PostgreSQL**. You also need a **Google Gemini API key**. Make sure PostgreSQL is running.

Open the `genai-chat-app` folder in VS Code. Run the **backend and frontend in separate terminals**.

### 1. Backend — first-time setup

Open terminal 1 in the project root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

In **pgAdmin 4**, create an empty PostgreSQL database named `genai_chat_db`. You do **not** need to create the tables manually.

Create `backend/.env` (or update your existing local file):

```dotenv
GEMINI_API_KEY=your_gemini_api_key
LLM_MODEL=gemini-3.5-flash-lite
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/genai_chat_db
MAX_HISTORY_TOKENS=4000
```

Replace the placeholders with your own values. If your password has special URL characters (such as `@`), URL-encode them in the connection string. **Never commit `.env` to GitHub.** Use a Gemini model available to your account if the example model is unavailable.

Now, **inside the `backend` folder**, run:

```powershell
python -m app.db.connection
python -m alembic upgrade head
python -m uvicorn app.main:app --reload
```

- `python -m app.db.connection` checks the PostgreSQL connection (using the project's connection test).
- `python -m alembic upgrade head` creates/updates the database tables from the existing migration files.
- `uvicorn` starts the FastAPI server.

**Backend:** http://127.0.0.1:8000  
**Swagger API docs:** http://127.0.0.1:8000/docs

Leave this terminal running.

### 2. Frontend — first-time setup

Open **terminal 2** in the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL shown in the terminal, usually **http://localhost:5173/**.

Both terminals must stay running while using the application. The React API service expects FastAPI at `http://127.0.0.1:8000/api/v1`; update `frontend/src/services/api.ts` if your backend URL changes. If Vite uses a different port, update FastAPI's CORS allowed origins accordingly.

### Daily use — after the first setup

You do **not** need to reinstall packages or recreate the database every day.

**Terminal 1 — backend:**

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload
```

**Terminal 2 — frontend:**

```powershell
cd frontend
npm run dev
```

If you have just pulled **new database migration files** from GitHub, run `python -m alembic upgrade head` from `backend` before starting the server.

## PostgreSQL and Alembic — Easy Guide

### What creates the tables?

1. In pgAdmin, you manually create only the **empty database** `genai_chat_db`.
2. SQLAlchemy models describe the tables: `Conversation` and `Message`.
3. Alembic migration files contain the instructions to create/change those tables.
4. `python -m alembic upgrade head` **runs those instructions** against your database.

The project currently has these tables:

| Table | Main columns | Purpose |
|---|---|---|
| `conversations` | `id`, `title`, `created_at` | Saved chats |
| `messages` | `id`, `conversation_id`, `role`, `content`, `created_at` | User and Gemini messages |
| `alembic_version` | `version_num` | Tracks which migration has been applied |

`messages.conversation_id` connects each message to its conversation.

### Which migration command do I run?

| Situation | Command (run from `backend/`) |
|---|---|
| **First time on a new PC/database** | `python -m alembic upgrade head` |
| **After `git pull` brings new migrations** | `python -m alembic upgrade head` |
| **After you change/add a SQLAlchemy model** | `python -m alembic revision --autogenerate -m "describe change"` |
| **After generating and reviewing that new migration** | `python -m alembic upgrade head` |
| **Check current database revision** | `python -m alembic current` |
| **See migration history** | `python -m alembic history` |

**Remember:** `revision --autogenerate` *writes a new migration file*; it does **not** change database tables. `upgrade head` *applies the pending migration files* to the database.

### Alembic setup was already done for this project

These commands were used when the project was initially created:

```powershell
python -m alembic init migrations
python -m alembic revision --autogenerate -m "create conversations and messages tables"
python -m alembic upgrade head
```

- `init migrations` creates Alembic configuration and folders **one time only**.
- The initial generated migration is `migrations/versions/65ebf479ddbf_create_conversations_and_messages_tables.py`.
- `migrations/env.py` registers the SQLAlchemy models via `Base.metadata` so Alembic can detect changes.

**Do not rerun `alembic init migrations` or regenerate the initial migration after cloning this repository.** The migration files are already included. On a new PC, create your empty database, set `.env`, and run **only `python -m alembic upgrade head`** to create the tables.

### When you add a new database field later

For example, after adding a column to a SQLAlchemy model (and ensuring any new model is imported in Alembic's metadata):

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m alembic revision --autogenerate -m "add conversation field"
```

**Review the generated file** in `migrations/versions/` before applying it, then:

```powershell
python -m alembic upgrade head
```

Commit the new migration file to Git so the other PC can run `upgrade head` too.

> **PC and laptop database note:** `git push` / `git pull` sync **code and migration files**, not PostgreSQL chat records. For the same chat data on both computers, use a database backup/restore or a shared hosted database. Never commit a database password or `.env`.

## Project Structure

```text
genai-chat-app/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app and CORS
│   │   ├── api/routes.py            # Conversation, message and streaming APIs
│   │   ├── core/config.py           # Environment settings
│   │   ├── models/                  # SQLAlchemy database models
│   │   ├── schemas/                 # Pydantic request/response schemas
│   │   ├── services/                # Gemini and token services
│   │   └── db/                      # Database engine and sessions
│   ├── migrations/                  # Alembic schema changes
│   ├── alembic.ini
│   ├── requirements.txt
│   └── .env                         # Local secret; gitignored
└── frontend/
    ├── src/
    │   ├── App.tsx                 # Chat state and API integration
    │   ├── App.css                 # App styling
    │   ├── components/             # Sidebar, messages, input, etc.
    │   └── services/api.ts         # FastAPI HTTP requests and streaming
    └── package.json
```

## API Reference

All routes start with `/api/v1`. Use http://127.0.0.1:8000/docs for interactive testing.

| Method | Path | Use |
|---|---|---|
| GET | `/conversations` | List chats (newest first) |
| POST | `/conversations` | Create a chat |
| GET | `/conversations/{id}` | Get one chat |
| PUT | `/conversations/{id}` | Rename a chat |
| DELETE | `/conversations/{id}` | Delete a chat and its messages |
| GET | `/conversations/{id}/messages` | Load saved messages |
| POST | `/conversations/{id}/messages` | Generate and save a complete reply |
| POST | `/conversations/{id}/messages/stream` | Stream Gemini reply and save it |

Example request body for the message endpoints:

```json
{ "content": "Explain React Hooks" }
```

## Project Status

Core learning features are working locally: React/FastAPI integration, PostgreSQL persistence, Gemini conversation memory, AI titles, rename/delete, Markdown output, and real-time streaming. Basic error notifications have been added. Authentication, extensive error recovery, code refactoring, production hardening, and deployment are **not part of the current learning milestone**.
