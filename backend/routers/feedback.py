from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from backend.db import get_db
from backend.models import Feedback

router = APIRouter()

class FeedbackRequest(BaseModel):
    agree: bool
    comments: str = ""

@router.post("/{report_id}")
def submit_feedback(report_id: int, req: FeedbackRequest, db: Session = Depends(get_db)):
    f = Feedback(report_id=report_id, agree=req.agree, comments=req.comments)
    db.add(f)
    db.commit()
    return {"status": "success"}
