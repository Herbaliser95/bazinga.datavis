import csv
import json
import math
import re
from pathlib import Path
from typing import Any


def to_camel_case(label: str) -> str:
    """Convert a CSV header like 'Annualized revenue (USD)' into 'annualizedRevenueUsd'."""
    cleaned = re.sub(r"[^a-zA-Z0-9]+", " ", label).strip().lower()
    parts = cleaned.split()
    if not parts:
        return "field"
    return parts[0] + "".join(word.capitalize() for word in parts[1:])


def parse_number(token: str) -> int | float | None:
    """Parse a numeric string into an int or float, or return None if invalid/empty."""
    s = token.strip()
    if not s or s.lower() in {"nan", "null", "none", "na", "n/a"}:
        return None
    try:
        val = float(s)
        if math.isnan(val) or math.isinf(val):
            return None
        return int(val) if val.is_integer() else val
    except ValueError:
        return None


def parse_cell(value: str | None, key: str) -> Any:
    """Parse CSV cell values into appropriate JS-compatible Python types."""
    if value is None:
        return None
    s = value.strip()
    if not s or s.lower() in {"nan", "null", "none", "na", "n/a"}:
        return None

    # Columns that contain comma-separated series of numbers
    array_fields = {"staffCount", "annualizedRevenueUsd", "valuation"}
    if key in array_fields:
        nums = [parse_number(part) for part in s.split(",")]
        cleaned_nums = [n for n in nums if n is not None]
        return cleaned_nums if cleaned_nums else None

    # Single numeric field (e.g., totalEquityFunding)
    if key == "totalEquityFunding":
        return parse_number(s)

    # Comma-separated string tags (e.g., Product Domain(s) -> "Language,Video")
    if key == "productDomains":
        return [item.strip() for item in s.split(",") if item.strip()]

    return s


def csv_to_js(
    csv_path: Path,
    js_path: Path,
    export_name: str = "aiCompaniesBudget",
) -> None:
    """Read a CSV file and write a JavaScript module/script exporting the data."""
    if not csv_path.exists():
        raise FileNotFoundError(f"CSV file not found: {csv_path}")

    records: list[dict[str, Any]] = []

    with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        if not reader.fieldnames:
            raise ValueError("CSV file has no header row.")

        key_map = {header: to_camel_case(header) for header in reader.fieldnames}

        for row in reader:
            record = {
                key_map[header]: parse_cell(val, key_map[header])
                for header, val in row.items()
                if header is not None
            }
            records.append(record)

    js_path.parent.mkdir(parents=True, exist_ok=True)
    json_payload = json.dumps(records, indent=2, ensure_ascii=False)

    js_content = (
        f"// Auto-generated from {csv_path.name}\n"
        f"export const {export_name} = {json_payload};\n"
    )

    js_path.write_text(js_content, encoding="utf-8")
    print(f"Wrote {len(records)} records to {js_path}")


if __name__ == "__main__":
    script_dir = Path(__file__).resolve().parent
    csv_dir = script_dir.parent  # DATA VIZ\mazinga-waffle-timeline\data\csv

    input_csv = csv_dir / "ai-companies-budget.csv"
    output_js = csv_dir / "aiCompaniesBudget.js"

    csv_to_js(input_csv, output_js)