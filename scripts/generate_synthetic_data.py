import sys
import os
import random
import json
from datetime import datetime, timedelta

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.db import SessionLocal, init_db
from backend.models import Report

SITES = ["Duliajan", "Moran", "Digboi", "Naharkatia", "Tinsukia", "Moran Field", "Makum", "Baghjan"]
ACTIVITIES = ["drilling", "well-testing", "pipeline maintenance", "confined-space entry", "hot work", "driving", "material handling", "electrical work"]
REPORT_TYPES = ["UA", "UC", "Near-Miss"]

GLOSSARY_TERMS = {
    "band kora nai": "not closed",
    "nai": "missing/no",
    "aag jalise": "caught fire",
    "pora": "from/fell",
    "dhakka girna": "collision",
    "safai kora nai": "not cleaned",
    "pani girise": "water leaking",
    "unkh porile": "falling from height",
    "zemin": "floor"
}

def generate_data():
    init_db()
    db = SessionLocal()
    
    # Check if already seeded
    db.query(Report).delete() # clear old data
    
    templates_sif = [
        {
            "lsr": "Energy Isolation", 
            "hazard": "Live electrical equipment / Pressurized line", 
            "barrier_failed": "LOTO not applied", 
            "consequence_if_unmitigated": "Electrocution / Explosion", 
            "severity_if_escalated": "Fatal",
            "texts": [
                "Worker doing maintenance on pump but loto not followed. No isolation was applied.",
                "Valve open during repair, band kora nai. Pressure high ase, sudden release possible.",
                "Found energized live wire exposed, lockout nai. Maintenance bypass not removed."
            ]
        },
        {
            "lsr": "Hot Work", 
            "hazard": "Flammable gas / sparks", 
            "barrier_failed": "Gas test not done / Fire watch absent", 
            "consequence_if_unmitigated": "Fire / Explosion", 
            "severity_if_escalated": "Fatal",
            "texts": [
                "Welding done near tank but gas test not done. Aag jalise, serious burn hazard.",
                "Hot work being performed, fire watch absent. Gas detector nai, risk of explosion.",
                "Open flame used but permit expired. Flammable material present nearby."
            ]
        },
        {
            "lsr": "Confined Space", 
            "hazard": "Toxic atmosphere", 
            "barrier_failed": "Gas detector missing / No standby person", 
            "consequence_if_unmitigated": "Asphyxiation", 
            "severity_if_escalated": "Fatal",
            "texts": [
                "Entering tank, gas detector nai. Standby absent. Asphyxiation possible.",
                "Worker inside confined space but buddy nai. Atmosphere not tested, CO present.",
                "Entering sewer without permit. Gas accumulation and rescue required."
            ]
        },
        {
            "lsr": "Line of Fire", 
            "hazard": "Swinging load / Dropped object", 
            "barrier_failed": "Spotter absent / Barricade missing", 
            "consequence_if_unmitigated": "Struck by object", 
            "severity_if_escalated": "Severe Injury",
            "texts": [
                "Lifting pipe but spotter absent. Load path not cleared, dhakka girna chance.",
                "Rigging work, barricade absent. Pora dropped object risk.",
                "Working under swinging load, no exclusion zone. Struck by risk."
            ]
        },
        {
            "lsr": "Working at Height", 
            "hazard": "Elevated work area", 
            "barrier_failed": "Harness missing / Not tied off", 
            "consequence_if_unmitigated": "Fall from height", 
            "severity_if_escalated": "Fatal",
            "texts": [
                "Worker on scaffold, harness nai. Not tied off, fall from height risk.",
                "Working at height above 2m without fall arrest. Unkh porile death possible.",
                "Guardrail absent on elevated platform. Harness not worn."
            ]
        },
        {
            "lsr": "Driving", 
            "hazard": "Moving vehicle", 
            "barrier_failed": "Seatbelt missing / Speeding / No spotter", 
            "consequence_if_unmitigated": "Vehicle collision", 
            "severity_if_escalated": "Severe Injury",
            "texts": [
                "Truck reversing, spotter absent. Blind spot collision possible.",
                "Gaari speeding, seatbelt not worn. Rollover crash.",
                "Forklift driving in pedestrian zone, speed limit exceeded."
            ]
        },
        {
            "lsr": "Bypassing Safety Systems", 
            "hazard": "Overpressure / Gas leak", 
            "barrier_failed": "Interlock bypassed / Alarm silenced", 
            "consequence_if_unmitigated": "Catastrophic equipment failure", 
            "severity_if_escalated": "Fatal",
            "texts": [
                "Alarm silenced and interlock bypassed on compressor.",
                "Detector isolated. Safety system defeated.",
                "PSV bypass valve open, overpressure and explosion risk."
            ]
        }
    ]
    
    templates_nonsif = [
        {
            "hazard": "Slip/Trip",
            "barrier_failed": "Poor housekeeping",
            "consequence_if_unmitigated": "Minor injury",
            "severity_if_escalated": "First Aid",
            "texts": [
                "Housekeeping is poor, safai kora nai.",
                "Small water leak near the pump, pani girise.",
                "Slight oil spill on the ground, zemin cleaning required.",
                "Worker forgot to wear safety glasses during normal inspection.",
                "Minor scratch from sharp edge, first aid given.",
                "Tools left on the floor, trip hazard."
            ]
        }
    ]

    reports_added = 0
    now = datetime.utcnow()
    
    for i in range(400):
        is_sif_potential = random.random() < 0.6  # 60% SIF
        date = now - timedelta(days=random.randint(0, 365), hours=random.randint(0, 24))
        site = random.choice(SITES)
        activity = random.choice(ACTIVITIES)
        report_type = random.choice(REPORT_TYPES)
        
        if is_sif_potential:
            tpl = random.choice(templates_sif)
            life_saving_rule = tpl["lsr"]
            text = random.choice(tpl["texts"])
            hazard = tpl["hazard"]
            barrier_failed = tpl["barrier_failed"]
            consequence_if_unmitigated = tpl["consequence_if_unmitigated"]
            severity_if_escalated = tpl["severity_if_escalated"]
            sif_score = random.uniform(0.7, 0.99)
        else:
            tpl = random.choice(templates_nonsif)
            life_saving_rule = "None"
            text = random.choice(tpl["texts"])
            hazard = tpl["hazard"]
            barrier_failed = tpl["barrier_failed"]
            consequence_if_unmitigated = tpl["consequence_if_unmitigated"]
            severity_if_escalated = tpl["severity_if_escalated"]
            sif_score = random.uniform(0.1, 0.4)
            is_sif_potential = False
            
        r = Report(
            date=date,
            site=site,
            activity=activity,
            report_type=report_type,
            original_text=text,
            is_sif_potential=is_sif_potential,
            sif_score=sif_score,
            life_saving_rule=life_saving_rule,
            hazard=hazard,
            barrier_failed=barrier_failed,
            consequence_if_unmitigated=consequence_if_unmitigated,
            severity_if_escalated=severity_if_escalated
        )
        db.add(r)
        reports_added += 1

    db.commit()
    db.close()
    print(f"Seeded {reports_added} reports successfully.")

if __name__ == "__main__":
    generate_data()
