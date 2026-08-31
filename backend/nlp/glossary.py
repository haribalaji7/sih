import re

GLOSSARY = {
    "band kora nai": "not closed",
    "nai": "missing",
    "aag jalise": "caught fire",
    "pora": "from",
    "dhakka girna": "collision",
    "safai kora nai": "not cleaned",
    "pani girise": "water leaking",
    "unkh porile": "falling from height",
    "zemin": "floor",
    "hoise": "happened",
    "thakise": "was there",
    "gaari": "vehicle"
}

def normalize_text(text: str) -> str:
    """
    Replaces Assamese/Hindi code-mixed safety terms with English equivalents.
    """
    normalized = text.lower()
    for term, replacement in sorted(GLOSSARY.items(), key=lambda x: len(x[0]), reverse=True):
        # Use regex with word boundaries to avoid partial matches
        pattern = r'\b' + re.escape(term) + r'\b'
        normalized = re.sub(pattern, replacement, normalized)
    return normalized
