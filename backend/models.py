from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from datetime import datetime
from backend.db import Base

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, default=datetime.utcnow)
    site = Column(String, index=True)
    activity = Column(String)
    report_type = Column(String)
    original_text = Column(Text)
    normalized_text = Column(Text)
    
    # Ground truth labels / AI Classification fields
    is_sif_potential = Column(Boolean, default=False)
    sif_score = Column(Float, default=0.0)
    life_saving_rule = Column(String, index=True) # e.g. "Energy Isolation"
    hazard = Column(String)
    barrier_failed = Column(String)
    consequence_if_unmitigated = Column(String)
    severity_if_escalated = Column(String)
    
    # UI display spans (could be JSON stored as string, but for now just basic text or omit if generated on fly)
    spans_json = Column(Text) # JSON string of highlighting spans

class Feedback(Base):
    __tablename__ = "feedback"
    
    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"))
    agree = Column(Boolean)
    comments = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
