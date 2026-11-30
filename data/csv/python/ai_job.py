import json
from pathlib import Path
import pandas as pd

# ai_job.py is in: DATA VIZ\mazinga-waffle-timeline\data\csv\python
# The CSV is in:   DATA VIZ\mazinga-waffle-timeline\data\csv
BASE_DIR = Path(__file__).resolve().parent
CSV_PATH = BASE_DIR.parent / "ai-job-postings.csv"
JS_OUTPUT_PATH = BASE_DIR.parent / "ai_job_postings.js"


def main():
    df = pd.read_csv(CSV_PATH)

    # Rename the long column for cleaner JS property access
    df = df.rename(
        columns={
            "Share of artificial intelligence jobs among all job postings": (
                "aiJobShare"
            )
        }
    )

    # Convert rows to a list of dictionaries
    records = df.to_dict(orient="records")

    # Format as an ES module export (or switch to `const aiJobPostings = ...;` if needed)
    js_content = (
        "// Auto-generated from ai-job-postings.csv\n"
        f"export const aiJobPostings = {json.dumps(records, indent=2)};\n"
    )

    JS_OUTPUT_PATH.write_text(js_content, encoding="utf-8")
    print(f"Converted {len(records)} rows to {JS_OUTPUT_PATH}")


if __name__ == "__main__":
    main()