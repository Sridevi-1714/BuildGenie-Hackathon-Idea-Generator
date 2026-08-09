import chromadb
from sentence_transformers import SentenceTransformer

# Initialize once at startup
_client = chromadb.Client()
_collection = _client.get_or_create_collection("hackathon_knowledge")
_embedder = SentenceTransformer("all-MiniLM-L6-v2")

# Seed with domain knowledge (call this once)
def seed_knowledge_base():
    docs = [
        "Healthcare AI projects can use symptom checkers and telemedicine APIs.",
        "Education tech benefits from gamification and spaced repetition algorithms.",
        "Finance apps should prioritize data security and use OAuth 2.0.",
        "Transport solutions can leverage OpenStreetMap and real-time GPS APIs.",
        "React with FastAPI is a proven full-stack combo for hackathons.",
    ]
    embeddings = _embedder.encode(docs).tolist()
    _collection.add(
        documents=docs,
        embeddings=embeddings,
        ids=[f"doc_{i}" for i in range(len(docs))]
    )

def retrieve_context(query: str, n_results: int = 3) -> str:
    query_embedding = _embedder.encode([query]).tolist()
    results = _collection.query(query_embeddings=query_embedding, n_results=n_results)
    docs = results.get("documents", [[]])[0]
    return "\n".join(docs)