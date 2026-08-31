import spacy

nlp = None
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    try:
        import subprocess
        subprocess.run(["python", "-m", "spacy", "download", "en_core_web_sm"])
        nlp = spacy.load("en_core_web_sm")
    except Exception as e:
        print(f"Failed to load or download spacy model: {e}")

def extract_spans(text: str):
    text_lower = text.lower()
    spans = {"HAZARD": [], "BARRIER_FAILURE": [], "CONSEQUENCE": []}

    hazard_phrases = [
        "live wire", "pressure high", "flammable", "swinging load", 
        "elevated platform", "gas accumulation", "speeding"
    ]
    barrier_phrases = [
        "loto not", "not closed", "lockout missing", "gas test not",
        "fire watch absent", "gas detector missing", "standby absent",
        "spotter absent", "barricade missing", "harness missing",
        "not tied", "seatbelt missing", "interlock bypassed",
        "alarm silenced", "permit expired"
    ]
    consequence_phrases = [
        "electrocution", "explosion", "burn hazard", "asphyxiation",
        "struck", "fall", "collision", "rollover", "overpressure"
    ]

    if nlp is not None:
        from spacy.matcher import Matcher
        doc = nlp(text_lower)
        matcher = Matcher(nlp.vocab)
        
        hazard_patterns = [[{"LOWER": w} for w in phrase.split()] for phrase in hazard_phrases]
        matcher.add("HAZARD", hazard_patterns)
        
        barrier_patterns = [[{"LOWER": w} for w in phrase.split()] for phrase in barrier_phrases]
        matcher.add("BARRIER_FAILURE", barrier_patterns)
        
        consequence_patterns = [[{"LOWER": w} for w in phrase.split()] for phrase in consequence_phrases]
        matcher.add("CONSEQUENCE", consequence_patterns)
        
        matches = matcher(doc)
        for match_id, start, end in matches:
            label = nlp.vocab.strings[match_id]
            span_text = doc[start:end].text
            spans[label].append(span_text)
    else:
        # Rule-based fallback if spacy model unavailable
        for phrase in hazard_phrases:
            if phrase in text_lower:
                spans["HAZARD"].append(phrase)
        for phrase in barrier_phrases:
            if phrase in text_lower:
                spans["BARRIER_FAILURE"].append(phrase)
        for phrase in consequence_phrases:
            if phrase in text_lower:
                spans["CONSEQUENCE"].append(phrase)
        
    return spans

if __name__ == "__main__":
    from backend.nlp.glossary import normalize_text
    # Unit test on some sample reports
    sample_reports = [
        "Worker doing maintenance on pump but loto not followed.",
        "Valve open during repair, band kora nai. Pressure high ase.",
        "Found energized live wire exposed, lockout nai.",
        "Welding done near tank but gas test not done.",
        "Hot work being performed, fire watch absent. Gas detector nai, risk of explosion.",
        "Lifting pipe but spotter absent. Load path not cleared, dhakka girna chance.",
        "Worker on scaffold, harness nai. Not tied off, fall from height risk.",
        "Truck reversing, spotter absent. Blind spot collision possible.",
        "Alarm silenced and interlock bypassed on compressor.",
        "Slight oil spill on the ground, zemin cleaning required."
    ]
    
    for i, report in enumerate(sample_reports):
        normalized = normalize_text(report)
        print(f"--- Report {i+1} ---")
        print(f"Original: {report}")
        print(f"Normalized: {normalized}")
        extracted = extract_spans(normalized)
        print(f"Spans: {extracted}")
