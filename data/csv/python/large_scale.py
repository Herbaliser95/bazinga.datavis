import json
from pathlib import Path
import pandas as pd

# large_scale.py is in: DATA VIZ\mazinga-waffle-timeline\data\csv\python
# CSV is one level up in: DATA VIZ\mazinga-waffle-timeline\data\csv
base_dir = Path(__file__).resolve().parent.parent

csv_path = base_dir / "large-scale-ai-per-country.csv"
js_path = base_dir / "large-scale-ai-per-country.js"

df = pd.read_csv(csv_path)

# Replace missing country codes (such as "All large-scale AI systems") with empty string
df["Code"] = df["Code"].fillna("")

# Rename columns to camelCase for clean JavaScript usage
df = df.rename(columns={
    "Entity": "entity",
    "Code": "code",
    "Year": "year",
    "Cumulative number of large-scale AI systems by country": "cumulativeCount",
})

records = df.to_dict(orient="records")

# Option A: ES module export (use if importing via `import { largeScaleAiPerCountry } from ...`)
js_content = (
    "// Auto-generated from large-scale-ai-per-country.csv\n"
    f"export const largeScaleAiPerCountry = {json.dumps(records, indent=2)};\n"
)

# Option B: Plain global variable (uncomment below and comment out Option A if using a plain <script> tag)
# js_content = (
#     "// Auto-generated from large-scale-ai-per-country.csv\n"
#     f"const largeScaleAiPerCountry = {json.dumps(records, indent=2)};\n"
# )

js_path.write_text(js_content, encoding="utf-8")
print(f"Successfully wrote {len(records)} records to {js_path}")