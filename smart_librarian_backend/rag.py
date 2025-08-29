# rag.py
import chromadb
from chromadb.utils import embedding_functions
import os
from dotenv import load_dotenv
from tools import BOOKS

load_dotenv()

# Set up Chroma client
chroma_client = chromadb.PersistentClient(path="./chroma_db")

# OpenAI embedding
openai_ef = embedding_functions.OpenAIEmbeddingFunction(
    api_key=os.getenv("OPENAI_API_KEY"),
    model_name="text-embedding-3-small",
)

# Colecție unică
collection = chroma_client.get_or_create_collection(
    name="books",
    embedding_function=openai_ef,
)

def load_books():
    """Încarcă o singură dată rezumatele în vector store."""
    if collection.count() > 0:
        return
    print("Loading books into ChromaDB...")
    for i, (title, summary) in enumerate(BOOKS.items()):
        collection.add(
            documents=[summary],
            ids=[f"id_{i}"],
            metadatas=[{"title": title}],
        )
    print("Books loaded.")

def search_books(query: str) -> str | None:
    """Returnează titlul celui mai apropiat rezultat pentru interogarea dată."""
    result = collection.query(query_texts=[query], n_results=1)
    if result["metadatas"] and result["metadatas"][0]:
        return result["metadatas"][0][0]["title"]
    return None
