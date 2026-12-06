import csv
import json
from pathlib import Path


def csv_to_js(
    csv_path: Path,
    js_path: Path,
    export_name: str = "memoryPrices",
) -> None:
    """Read the long-format memory/storage price CSV and write a JS data file.

    Input columns: series, year, usd_per_tb_2020
    Output shape:
        var memoryPrices = [
          { "name": "Memory (RAM)", "values": [ { "year": 1957, "price": 3.78e15 }, ... ] },
          ...
        ];
    """
    if not csv_path.exists():
        raise FileNotFoundError(f"CSV file not found: {csv_path}")

    series: dict[str, list[dict]] = {}

    with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        required = {"series", "year", "usd_per_tb_2020"}
        if not reader.fieldnames or not required.issubset(reader.fieldnames):
            raise ValueError(f"CSV must have the columns: {', '.join(sorted(required))}")

        for row in reader:
            series.setdefault(row["series"], []).append({
                "year": int(row["year"]),
                "price": float(row["usd_per_tb_2020"]),
            })

    records = [
        {"name": name, "values": sorted(values, key=lambda d: d["year"])}
        for name, values in series.items()
    ]

    js_path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(records, separators=(",", ":"))

    js_content = (
        "// Historical price of computer memory and storage, constant 2020 US$ per terabyte.\n"
        "// Our World in Data (indicators 901113-901116), based on John C. McCallum (2023) and US BLS CPI.\n"
        "// Retrieved 6 Dec 2026 from https://api.ourworldindata.org/v1/indicators/<id>.data.json\n"
        f"var {export_name} = {payload};\n"
    )

    js_path.write_text(js_content, encoding="utf-8")
    print(f"Wrote {len(records)} series to {js_path}")


if __name__ == "__main__":
    script_dir = Path(__file__).resolve().parent
    csv_dir = script_dir.parent                      # data/csv
    processed_dir = csv_dir.parent / "processed"     # data/processed

    input_csv = csv_dir / "memory-storage-prices.csv"
    output_js = processed_dir / "memory-prices.js"

    csv_to_js(input_csv, output_js)