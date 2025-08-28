import chromadb
from chromadb.utils import embedding_functions
import os
from dotenv import load_dotenv

load_dotenv()

# Set up Chroma client
chroma_client = chromadb.PersistentClient(path="./chroma_db")
collection = chroma_client.get_or_create_collection(name="books_openai")

# Load embedding function from OpenAI
openai_key = os.getenv("OPENAI_API_KEY")
openai_ef = embedding_functions.OpenAIEmbeddingFunction(
    api_key=openai_key,
    model_name="text-embedding-3-small"
)

# Attach embedding function to collection
collection = chroma_client.get_or_create_collection(
    name="books",
    embedding_function=openai_ef
)

# Load book summaries from tools.py
from tools import BOOKS

def load_books():
    if collection.count() > 0:
        return  # already loaded

    print("Loading books into ChromaDB...")
    for i, (title, summary) in enumerate(BOOKS.items()):
        collection.add(
            documents=[summary],
            ids=[f"id_{i}"],
            metadatas=[{"title": title}]
        )
    print("Books loaded.")

def search_books(query: str) -> str:
    result = collection.query(
        query_texts=[query],
        n_results=1
    )

    if result["metadatas"] and result["metadatas"][0]:
        return result["metadatas"][0][0]["title"]

    return None
