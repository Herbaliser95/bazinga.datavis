import csv
import json
from pathlib import Path


def csv_to_js(
    csv_path: Path,
    js_path: Path,
    export_name: str = "aiSearchTrends",
) -> None:
    """Read the Google Trends CSV (one column per search term) and write a JS data file.

    Output shape:
        var aiSearchTrends = {
          "weeks":  ["2022-10-30", ...],
          "series": { "ChatGPT": [0, 0, ...], "Gemini": [...], ... }
        };
    """
    if not csv_path.exists():
        raise FileNotFoundError(f"CSV file not found: {csv_path}")

    with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        if not reader.fieldnames or "week" not in reader.fieldnames:
            raise ValueError("CSV must have a 'week' column followed by one column per search term.")

        terms = [name for name in reader.fieldnames if name != "week"]
        weeks: list[str] = []
        series: dict[str, list[int]] = {term: [] for term in terms}

        for row in reader:
            weeks.append(row["week"])
            for term in terms:
                series[term].append(int(row[term]))

    js_path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps({"weeks": weeks, "series": series}, separators=(",", ":"))

    js_content = (
        "// Google Trends, worldwide web search, weekly, 30 Oct 2022 - 29 Nov 2026.\n"
        "// Each term was queried on its own, so every series is scaled 0-100 to its own peak week.\n"
        "// Retrieved 6 Dec 2026 from https://trends.google.com/trends/explore\n"
        f"var {export_name} = {payload};\n"
    )

    js_path.write_text(js_content, encoding="utf-8")
    print(f"Wrote {len(terms)} terms x {len(weeks)} weeks to {js_path}")


if __name__ == "__main__":
    script_dir = Path(__file__).resolve().parent
    csv_dir = script_dir.parent                      # data/csv
    processed_dir = csv_dir.parent / "processed"     # data/processed

    input_csv = csv_dir / "ai-search-trends.csv"
    output_js = processed_dir / "ai-search-trends.js"

    csv_to_js(input_csv, output_js)