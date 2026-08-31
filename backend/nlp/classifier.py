import os
import joblib
import json
import sqlite3
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
from backend.nlp.glossary import normalize_text

MODEL_DIR = os.path.dirname(__file__)
SIF_MODEL_PATH = os.path.join(MODEL_DIR, "sif_classifier.pkl")
LSR_MODEL_PATH = os.path.join(MODEL_DIR, "lsr_classifier.pkl")
DB_PATH = os.path.join(MODEL_DIR, "..", "..", "sif_engine.db")

def ensure_model():
    if os.path.exists(SIF_MODEL_PATH) and os.path.exists(LSR_MODEL_PATH):
        return
    train_models()

def train_models():
    print("Loading data from database...")
    conn = sqlite3.connect(DB_PATH)
    df = pd.read_sql_query("SELECT original_text, is_sif_potential, life_saving_rule FROM reports", conn)
    conn.close()

    if df.empty:
        print("No data found to train models.")
        return

    print(f"Loaded {len(df)} records. Training SIF classifier...")
    # Normalize texts
    df['normalized_text'] = df['original_text'].apply(normalize_text)

    # Train SIF Classifier
    X = df['normalized_text']
    y_sif = df['is_sif_potential'].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(X, y_sif, test_size=0.2, random_state=42)

    sif_pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(ngram_range=(1, 2), max_features=1000)),
        ('clf', LogisticRegression(random_state=42, class_weight='balanced'))
    ])
    
    sif_pipeline.fit(X_train, y_train)
    y_pred = sif_pipeline.predict(X_test)
    print("SIF Classification Accuracy:", accuracy_score(y_test, y_pred))
    print(classification_report(y_test, y_pred))

    joblib.dump(sif_pipeline, SIF_MODEL_PATH)

    # Train LSR Classifier (Only on SIF potential cases)
    print("Training LSR classifier...")
    df_sif = df[df['is_sif_potential'] == 1]
    if not df_sif.empty:
        X_lsr = df_sif['normalized_text']
        y_lsr = df_sif['life_saving_rule']

        X_train_l, X_test_l, y_train_l, y_test_l = train_test_split(X_lsr, y_lsr, test_size=0.2, random_state=42)
        
        lsr_pipeline = Pipeline([
            ('tfidf', TfidfVectorizer(ngram_range=(1, 2), max_features=1000)),
            ('clf', LogisticRegression(random_state=42, max_iter=1000, class_weight='balanced'))
        ])
        
        lsr_pipeline.fit(X_train_l, y_train_l)
        y_pred_l = lsr_pipeline.predict(X_test_l)
        print("LSR Classification Accuracy:", accuracy_score(y_test_l, y_pred_l))
        joblib.dump(lsr_pipeline, LSR_MODEL_PATH)
    else:
        print("Not enough SIF data for LSR model.")

    print("Models saved successfully.")

def classify_report(text: str):
    """
    Returns prediction dictionary for a single report.
    """
    ensure_model()
    sif_model = joblib.load(SIF_MODEL_PATH)
    lsr_model = joblib.load(LSR_MODEL_PATH)
    
    norm_text = normalize_text(text)
    
    sif_prob = sif_model.predict_proba([norm_text])[0][1]
    is_sif = bool(sif_prob >= 0.896)
    
    lsr_tag = "None"
    if is_sif:
        lsr_tag = lsr_model.predict([norm_text])[0]
        
    return {
        "is_sif": is_sif,
        "sif_score": round(float(sif_prob), 2),
        "lsr_tag": lsr_tag,
        "normalized_text": norm_text
    }

if __name__ == "__main__":
    train_models()
