import json
import os

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")

with open(os.path.join(DATA_DIR, "escalation_table.json"), "r", encoding="utf-8") as f:
    ESCALATION_DATA = json.load(f)["distributions"]

def get_base_barrier(barrier_text: str):
    barrier_text = barrier_text.lower()
    if "loto" in barrier_text or "isolation" in barrier_text: return "isolation"
    if "permit" in barrier_text: return "permit"
    if "gas" in barrier_text or "detector" in barrier_text or "test" in barrier_text: return "gas detector"
    if "watch" in barrier_text: return "fire watch"
    if "standby" in barrier_text: return "standby person"
    if "ppe" in barrier_text or "harness" in barrier_text or "seatbelt" in barrier_text: return "PPE"
    if "barricade" in barrier_text: return "barricade"
    if "spotter" in barrier_text: return "spotter"
    return "procedure"

def simulate_whatif(lsr: str, barrier_failed: str):
    if lsr == "None":
        return ESCALATION_DATA["default"]
        
    base_barrier = get_base_barrier(barrier_failed)
    key = f"{lsr}|{base_barrier}"
    
    if key in ESCALATION_DATA:
        return ESCALATION_DATA[key]
    return ESCALATION_DATA["default"]
