# Smart Librarian

An AI-powered book recommendation assistant with RAG on local summaries, Text-to-Speech (TTS) playback, and optional Speech-to-Text (STT) voice input.

## Idea

Smart Librarian helps users discover books by combining:

* Local knowledge base: curated summaries in `tools.py` (BOOKS)
* Vector search (ChromaDB): finds the most relevant book
* LLM recommendation: explains why the book is a good match
* Voice interaction: TTS to listen, STT to ask with voice

## Tech Stack

Frontend

* React
* Tailwind CSS
* Framer Motion
* Web Speech API (speechSynthesis for TTS, SpeechRecognition for STT)

Backend

* FastAPI
* Uvicorn
* ChromaDB
* OpenAI
* python-dotenv
* pydantic

## Setup

1. Create `.env` in backend root:

```
OPENAI_API_KEY=sk-...
```

2. Install backend dependencies:

```
pip install requirements.txt
```

3. Install frontend dependencies:

```
npm install
npm install framer-motion
```

## Run

Backend:

```
uvicorn app:app --reload --port 8000
```

Frontend:

```
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## API

POST /chat
Body:

```json
{
  "username": "demo_user",
  "question": "Looking for dystopian novels"
}
```

Response:

```json
{
  "title": "1984",
  "recommendation": "Generated explanation",
  "summary": "Local book summary"
}
```
