from pathlib import Path
import json
import re
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent
CSV_PATH = BASE_DIR.parent / "employment_rate.csv"
JS_OUTPUT_PATH = BASE_DIR / "employment_rate.js"

YEARS = list(range(2020, 2026))

# Prova a leggere il CSV rilevando automaticamente il separatore
df = pd.read_csv(CSV_PATH, sep=None, engine="python")
df.columns = [str(c).strip() for c in df.columns]

def parse_number(val):
    if pd.isna(val):
        return None
    if isinstance(val, (int, float)):
        return round(float(val), 4)
    cleaned = str(val).strip().replace("%", "").replace(",", ".")
    if cleaned == "" or cleaned.lower() in {"na", "n/a", "..", "-", "nan", "null"}:
        return None
    try:
        return round(float(cleaned), 4)
    except ValueError:
        return None

# Individua la colonna del paese
country_candidates = ["country", "ref_area", "paese", "country name", "entity", "location", "geo"]
country_col = next(
    (c for c in df.columns if c.lower() in country_candidates or "country" in c.lower() or "paese" in c.lower()),
    df.columns[0]
)

# Mappa eventuali colonne anno (es. "2020", "2020 [YR2020]", "2020_rate")
year_col_map = {}
for col in df.columns:
    match = re.search(r"\b(202[0-5])\b", col)
    if match:
        yr = int(match.group(1))
        year_col_map.setdefault(yr, col)

result = {}

if year_col_map:
    # Formato LARGO: colonne degli anni presenti
    for _, row in df.iterrows():
        country = str(row[country_col]).strip()
        if not country or country.lower() in {"nan", "none"}:
            continue

        result.setdefault(country, {y: None for y in YEARS})
        for y in YEARS:
            col = year_col_map.get(y)
            val = parse_number(row[col]) if col else None
            if val is not None:
                result[country][y] = val
else:
    # Formato LUNGO: cerca colonna anno e colonna valore
    year_col = next((c for c in df.columns if "year" in c.lower() or "time" in c.lower() or "anno" in c.lower()), None)
    value_col = next((c for c in df.columns if any(k in c.lower() for k in ["value", "obs", "rate", "valore", "tasso"])), None)

    if year_col and value_col:
        for _, row in df.iterrows():
            country = str(row[country_col]).strip()
            yr_num = parse_number(row[year_col])
            if not country or yr_num is None:
                continue
            yr = int(yr_num)
            if yr in YEARS:
                result.setdefault(country, {y: None for y in YEARS})
                val = parse_number(row[value_col])
                if val is not None:
                    result[country][yr] = val

js_content = (
    "// Auto-generated from CSV\n"
    f"export const employmentRateByCountry = {json.dumps(result, indent=2, ensure_ascii=False)};\n"
)

with open(JS_OUTPUT_PATH, "w", encoding="utf-8") as f:
    f.write(js_content)

print(f"Paesi trovati: {len(result)} | Colonne anno mappate: {sorted(year_col_map.keys())}")