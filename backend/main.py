from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import reports, dashboard, feedback, barriers

app = FastAPI(title="SIF Precursor Intelligence Engine", version="2.0")

# CORS for frontend dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(reports.router, prefix="/reports", tags=["Reports"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
app.include_router(feedback.router, prefix="/feedback", tags=["Feedback"])
app.include_router(barriers.router, prefix="/barriers", tags=["Barriers"])

@app.on_event("startup")
async def startup_event():
    # create tables, seed DB, train classifier, load embeddings
    from backend.db import init_db
    from backend.nlp.classifier import ensure_model
    from backend.nlp.embeddings import load_embeddings
    init_db()
    ensure_model()
    load_embeddings()

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=5000, reload=True)
