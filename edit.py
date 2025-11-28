import json

# Input file from Google Maps export
INPUT_FILE = "timeline.json"
OUTPUT_FILE = "timeline_semantic.json"

with open(INPUT_FILE, "r", encoding="utf-8") as f:
    data = json.load(f)

# Keep only semanticSegments if present
semantic_data = {}
if "semanticSegments" in data:
    semantic_data["semanticSegments"] = data["semanticSegments"]
else:
    print("No 'semanticSegments' found in the JSON.")

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    json.dump(semantic_data, f, indent=2, ensure_ascii=False)

print(f"Saved semantic data to {OUTPUT_FILE}")
