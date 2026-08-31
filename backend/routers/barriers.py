from fastapi import APIRouter
from backend.services.barrier_health import get_barrier_health

router = APIRouter()

@router.get("/")
def get_all_barrier_health():
    return get_barrier_health()

@router.get("/{site}/health")
def get_site_barrier_health(site: str):
    all_data = get_barrier_health()
    # Filter by site
    site_data = [item for item in all_data if item["site"] == site]
    return site_data
