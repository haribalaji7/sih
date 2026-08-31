import json
import os
from datetime import datetime

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
BARRIER_HEALTH_FILE = os.path.join(DATA_DIR, "barrier_health.json")

def get_barrier_health():
    if os.path.exists(BARRIER_HEALTH_FILE):
        with open(BARRIER_HEALTH_FILE, "r") as f:
            return json.load(f)
    
    # Generate mock barrier health if not exist
    barriers = ["permit", "isolation", "PPE", "gas detector", "fire watch", "standby person", "harness", "barricade", "spotter"]
    sites = ["Duliajan", "Moran", "Digboi"]
    
    health_data = []
    for b in barriers:
        for s in sites:
            health_data.append({
                "barrier": b,
                "site": s,
                "health_index": round(1.0 - (hash(b+s) % 30) / 100.0, 2), # mock 0.70 to 1.00
                "trend": "down" if (hash(b+s)%2)==0 else "up"
            })
    
    with open(BARRIER_HEALTH_FILE, "w") as f:
        json.dump(health_data, f)
        
    return health_data

def update_barrier_health(barrier, site, failed=True):
    data = get_barrier_health()
    for item in data:
        if item["barrier"] == barrier and item["site"] == site:
            if failed:
                item["health_index"] = max(0.0, round(item["health_index"] - 0.05, 2))
                item["trend"] = "down"
            break
    with open(BARRIER_HEALTH_FILE, "w") as f:
        json.dump(data, f)
