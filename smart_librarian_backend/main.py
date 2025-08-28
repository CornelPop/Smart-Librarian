from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import SessionLocal, init_db
from models import User, ChatHistory
from rag import load_books, search_books
from tools import get_summary_by_title
from openai import OpenAI

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI()
init_db()
load_books()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class Query(BaseModel):
    username: str
    question: str

@app.post("/chat")
def chat(query: Query, db: Session = Depends(get_db)):
    # find/create user
    user = db.query(User).filter(User.username == query.username).first()
    if not user:
        user = User(username=query.username)
        db.add(user)
        db.commit()
        db.refresh(user)

    # find book
    title = search_books(query.question)
    if not title:
        return {"answer": "Sorry, I couldn’t find a good match."}

    # GPT recommendation
    prompt = f"User asked: {query.question}\nRecommend the book: {title}.\nExplain why it’s a good match."
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}]
    )
    recommendation = response.choices[0].message.content
    summary = get_summary_by_title(title)
    final_answer = f"{recommendation}\n\n📖 Summary: {summary}"

    # save to DB
    chat_entry = ChatHistory(user_id=user.id, question=query.question, answer=final_answer)
    db.add(chat_entry)
    db.commit()

    return {"title": title, "recommendation": recommendation, "summary": summary}

@app.get("/history/{username}")
def get_history(username: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        return []
    history = db.query(ChatHistory).filter(ChatHistory.user_id == user.id).all()
    return [{"q": h.question, "a": h.answer, "time": h.created_at} for h in history]
