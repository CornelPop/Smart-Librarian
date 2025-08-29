# app.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI

from rag import load_books, search_books
from tools import get_summary_by_title

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI()

load_books()

class Query(BaseModel):
    username: str
    question: str

@app.post("/chat")
def chat(query: Query):
    title = search_books(query.question)
    if not title:
        return {"answer": "Sorry, I couldn’t find a good match."}

    prompt = (
        f"User asked: {query.question}\n"
        f"Recommend the book: {title}.\n"
        f"Explain why it’s a good match. Keep it concise and friendly."
    )

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
    )
    recommendation = response.choices[0].message.content
    summary = get_summary_by_title(title)

    return {"title": title, "recommendation": recommendation, "summary": summary}
