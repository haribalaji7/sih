from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import json

from backend.db import get_db
from backend.models import Report
from backend.nlp.classifier import classify_report
from backend.nlp.extractor import extract_spans
from backend.nlp.embeddings import get_similar
from backend.services.whatif import simulate_whatif
from backend.services.barrier_health import update_barrier_health, get_barrier_health

router = APIRouter()

class ReportIngest(BaseModel):
    text: str
    site: str
    activity: str = "Unknown"
    report_type: str = "UA"
    date: Optional[str] = None

@router.post("/ingest")
def ingest(req: ReportIngest, db: Session = Depends(get_db)):
    classification = classify_report(req.text)
    spans = extract_spans(classification["normalized_text"])
    
    # Simple extraction mapping from spans
    hazard = ", ".join(spans["HAZARD"]) if spans["HAZARD"] else "None"
    barrier_failed = ", ".join(spans["BARRIER_FAILURE"]) if spans["BARRIER_FAILURE"] else "None"
    consequence = ", ".join(spans["CONSEQUENCE"]) if spans["CONSEQUENCE"] else "None"
    severity = "Unknown"
    
    barrier_impact = None
    
    if classification["is_sif"]:
        whatif = simulate_whatif(classification["lsr_tag"], barrier_failed)
        if whatif["fatal"] > 0: severity = "Fatal"
        elif whatif["lti"] > 0: severity = "LTI"
        else: severity = "First Aid"
        
        # update barrier health
        if barrier_failed != "None":
            from backend.services.whatif import get_base_barrier
            base_barrier = get_base_barrier(barrier_failed)
            update_barrier_health(base_barrier, req.site, failed=True)
            barrier_impact = {"barrier": base_barrier, "site": req.site, "delta": "-0.05"}

    r = Report(
        site=req.site,
        activity=req.activity,
        report_type=req.report_type,
        date=datetime.fromisoformat(req.date) if req.date else datetime.utcnow(),
        original_text=req.text,
        normalized_text=classification["normalized_text"],
        is_sif_potential=classification["is_sif"],
        sif_score=classification["sif_score"],
        life_saving_rule=classification["lsr_tag"],
        hazard=hazard,
        barrier_failed=barrier_failed,
        consequence_if_unmitigated=consequence,
        severity_if_escalated=severity,
        spans_json=json.dumps(spans)
    )
    db.add(r)
    db.commit()
    db.refresh(r)
    
    whatif_result = simulate_whatif(classification["lsr_tag"], barrier_failed) if classification["is_sif"] else simulate_whatif("None", "None")
    
    similar = get_similar(req.text, top_k=4) # get top 4 just in case we match ourselves exactly
    similar = [s for s in similar if s["id"] != r.id][:3]

    return {
        "status": "success", 
        "id": r.id, 
        "classification": classification,
        "is_sif_potential": classification["is_sif"],
        "life_saving_rule": classification["lsr_tag"],
        "spans": spans,
        "whatif": whatif_result,
        "similar_incidents": similar,
        "barrier_impact": barrier_impact
    }

@router.get("/{id}")
def get_report_detail(id: int, db: Session = Depends(get_db)):
    r = db.query(Report).filter(Report.id == id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Report not found")
        
    spans = json.loads(r.spans_json) if r.spans_json else extract_spans(r.normalized_text)
    
    whatif = simulate_whatif(r.life_saving_rule, r.barrier_failed or "None")
    
    similar = get_similar(r.original_text, top_k=3)
    # filter out exact match if it returns itself
    similar = [s for s in similar if s["id"] != r.id][:3]
    
    return {
        "id": r.id,
        "date": r.date,
        "site": r.site,
        "activity": r.activity,
        "report_type": r.report_type,
        "text": r.original_text,
        "is_sif_potential": r.is_sif_potential,
        "sif_score": r.sif_score,
        "life_saving_rule": r.life_saving_rule,
        "hazard": r.hazard,
        "barrier_failed": r.barrier_failed,
        "consequence_if_unmitigated": r.consequence_if_unmitigated,
        "severity_if_escalated": r.severity_if_escalated,
        "spans": spans,
        "whatif": whatif,
        "similar_incidents": similar
    }

@router.get("/")
def get_reports(skip: int = 0, limit: int = 50, is_sif: Optional[bool] = None, db: Session = Depends(get_db)):
    query = db.query(Report)
    if is_sif is not None:
        query = query.filter(Report.is_sif_potential == is_sif)
    reports = query.order_by(Report.date.desc()).offset(skip).limit(limit).all()
    
    return [
        {
            "id": r.id,
            "date": r.date,
            "site": r.site,
            "activity": r.activity,
            "report_type": r.report_type,
            "text": r.original_text,
            "is_sif_potential": r.is_sif_potential,
            "sif_score": r.sif_score,
            "life_saving_rule": r.life_saving_rule
        } for r in reports
    ]
