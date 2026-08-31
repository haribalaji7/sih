import os
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from backend.db import SessionLocal
from backend.models import Report

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
EMBEDDINGS_FILE = os.path.join(DATA_DIR, "embeddings.npy")
REPORT_IDS_FILE = os.path.join(DATA_DIR, "report_ids.npy")

model = None
embeddings = None
report_ids = None
model_unavailable = False

def load_embeddings():
    global model, embeddings, report_ids, model_unavailable
    try:
        from sentence_transformers import SentenceTransformer
        print("Loading Sentence Transformer model...")
        model = SentenceTransformer('all-MiniLM-L6-v2')
        
        if os.path.exists(EMBEDDINGS_FILE) and os.path.exists(REPORT_IDS_FILE):
            embeddings = np.load(EMBEDDINGS_FILE)
            report_ids = np.load(REPORT_IDS_FILE)
        else:
            print("Generating embeddings for all reports...")
            db = SessionLocal()
            reports = db.query(Report).all()
            texts = [r.original_text for r in reports]
            r_ids = [r.id for r in reports]
            
            if texts:
                embeddings = model.encode(texts)
                report_ids = np.array(r_ids)
                np.save(EMBEDDINGS_FILE, embeddings)
                np.save(REPORT_IDS_FILE, report_ids)
            db.close()
    except Exception as e:
        print(f"Failed to load or download SentenceTransformer: {e}")
        print("Using rule-based fallback for similarity search.")
        model_unavailable = True

def rule_based_similarity(text, top_k):
    db = SessionLocal()
    reports = db.query(Report).all()
    query_words = set(text.lower().split())
    
    scores = []
    for r in reports:
        r_words = set(r.original_text.lower().split())
        overlap = len(query_words.intersection(r_words))
        score = float(overlap) / max(len(query_words), 1)
        scores.append((score, r))
        
    scores.sort(key=lambda x: x[0], reverse=True)
    
    results = []
    for score, r in scores[:top_k]:
        results.append({
            "id": r.id,
            "text": r.original_text,
            "similarity": round(score, 3),
            "life_saving_rule": r.life_saving_rule,
            "is_sif_potential": r.is_sif_potential
        })
    db.close()
    return results

def get_similar(text, top_k=3):
    global model, embeddings, report_ids, model_unavailable
    if model is None and not model_unavailable:
        load_embeddings()
        
    if model_unavailable or model is None or embeddings is None:
        return rule_based_similarity(text, top_k)
        
    query_emb = model.encode([text])
    similarities = cosine_similarity(query_emb, embeddings)[0]
    
    top_indices = np.argsort(similarities)[::-1][:top_k]
    
    db = SessionLocal()
    results = []
    for idx in top_indices:
        r_id = int(report_ids[idx])
        r = db.query(Report).filter(Report.id == r_id).first()
        if r:
            results.append({
                "id": r.id,
                "text": r.original_text,
                "similarity": round(float(similarities[idx]), 3),
                "life_saving_rule": r.life_saving_rule,
                "is_sif_potential": r.is_sif_potential
            })
    db.close()
    return results

