from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, Integer, cast
from backend.db import get_db
from backend.models import Report
from backend.services.barrier_health import get_barrier_health

router = APIRouter()

@router.get("/site-ranking")
def get_site_ranking(db: Session = Depends(get_db)):
    # sites ranked by SIF-precursor density
    site_stats = db.query(
        Report.site, 
        func.count(Report.id).label('total'),
        func.sum(cast(Report.is_sif_potential, Integer)).label('sif_count')
    ).group_by(Report.site).all()
    
    results = []
    for s in site_stats:
        total = s.total or 0
        sif = s.sif_count or 0
        density = (sif / total * 100) if total > 0 else 0
        results.append({
            "site": s.site,
            "total_reports": total,
            "sif_reports": sif,
            "sif_density": round(density, 1)
        })
        
    return sorted(results, key=lambda x: x["sif_density"], reverse=True)

@router.get("/lsr-breakdown")
def get_lsr_breakdown(db: Session = Depends(get_db)):
    lsr_counts = db.query(Report.life_saving_rule, func.count(Report.id)).group_by(Report.life_saving_rule).all()
    lsr_dict = [{"rule": tag, "count": count} for tag, count in lsr_counts if tag != "None"]
    return sorted(lsr_dict, key=lambda x: x["count"], reverse=True)

@router.get("/")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total = db.query(Report).count()
    sif_count = db.query(Report).filter(Report.is_sif_potential == True).count()
    return {
        "total_reports": total,
        "sif_potential": sif_count,
    }
