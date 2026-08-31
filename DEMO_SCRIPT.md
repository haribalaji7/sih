# SIF Precursor Intelligence Engine - Demo Script

Use these 5 sample reports during the live judging to demonstrate the core novelty features of the platform. Paste these into the **Analyze New** page.

## 1. Code-Mixed Normalization (Assamese/Hindi)
**Report:** "Valve open during repair, band kora nai. Pressure high ase."
**Site:** Moran
**Activity:** Pipeline maintenance
**Feature Fired:** Code-mix normalizer kicks in, translates "band kora nai" to "not closed", and extracts it as a barrier failure. SIF is flagged (Energy Isolation).

## 2. Explainable Span Highlighting & What-If Escalation
**Report:** "Worker inside confined space but buddy nai. Atmosphere not tested, CO present."
**Site:** Digboi
**Activity:** Confined-space entry
**Feature Fired:** Span highlighter colors "CO present" (hazard), "buddy missing" (barrier failure). What-If simulator instantly maps this to Confined Space + Standby Person missing, projecting a high fatality rate based on historical IOGP escalation tables.

## 3. Similar Incident Retrieval
**Report:** "Lifting pipe but spotter absent. Load path not cleared, dhakka girna chance."
**Site:** Duliajan
**Activity:** Material handling
**Feature Fired:** The report gets classified as Line of Fire. The "Similar Incidents" panel on the right immediately surfaces 3 nearest historical records from the corpus that share semantic intent, giving judges a look at how institutional memory is leveraged.

## 4. Barrier Health Degradation (Leading Indicator)
**Report:** "Found energized live wire exposed, lockout nai."
**Site:** Naharkatia
**Activity:** Electrical work
**Feature Fired:** The AI identifies "LOTO not applied" (isolation barrier). Because this barrier failed, you will see its Health Index decay in the backend stats, which reflects in the overall site dashboard, proving we can track *controls* instead of just counting incidents.

## 5. Feedback Loop & Non-SIF Example
**Report:** "Housekeeping is poor, safai kora nai. Minor trip hazard."
**Site:** Tinsukia
**Activity:** General
**Feature Fired:** The model correctly identifies this as Non-SIF (low SIF score) and does not map it to a Life-Saving Rule. Use the "Verify AI Classification" button (if triggered) to demonstrate the feedback loop that logs the HSE officer's agreement.
