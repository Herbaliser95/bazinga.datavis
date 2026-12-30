import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # data/csv
OUT_DIR = ROOT.parent / "processed" / "networks"
OUT_FILE = OUT_DIR / "ree_bipartite.js"

SPATIAL_CSV = ROOT / "Global_REE_occurrence_database.csv"
NONSPATIAL_CSV = ROOT / "Global_REE_occurrence_nonspatial_table.csv"

# Mappa esplicita per unire varianti dello stesso nome azienda
ALIASES = {
    "us rare earths": "U.S. Rare Earths",
    "ha tinh trade minerals": "Ha Tinh Minerals and Trading",
}

LEGAL_SUFFIXES = re.compile(
    r",?\s*\b(Ltd|Limited|Inc|Incorporated|Corp|Corporation|LLC|PLC|AG|SA|AB|Pty|NV|Co)\b\.?$",
    re.IGNORECASE,
)


def status_group(raw_status):
    """True solo per i produttori attuali (anche di sottoprodotti)."""
    s = (raw_status or "").strip().lower()
    return "producer" in s and not s.startswith("past")


def clean_company(raw):
    if not raw:
        return []
    # Rimuove testo tra parentesi (anni, quote)
    text = re.sub(r"\([^)]*\)", "", raw).replace("S/A", "SA")
    parts = re.split(r"[;/]", text)
    results = []
    for p in parts:
        name = p.strip(" ,.-")
        while LEGAL_SUFFIXES.search(name):  # es. "Pty Ltd"
            name = LEGAL_SUFFIXES.sub("", name).strip(" ,.-")
        if not name or name.lower() in ("state-owned", "unknown", "n/a", "none"):
            continue
        key = name.lower()
        results.append(ALIASES.get(key, name))
    return results


def clean_minerals(raw):
    if not raw:
        return []
    parts = re.split(r"[,;]", raw)
    results = []
    for p in parts:
        m = p.strip().lower()
        m = re.sub(r"\(\?\)", "", m)
        m = re.sub(r"-\([a-z]+\)$", "", m)
        m = re.sub(r"\s+", " ", m).strip(" .?")
        if m and m not in ("unknown", "n/a", "none"):
            results.append(m)
    return results


def load_rows():
    seen = {}
    for path in (SPATIAL_CSV, NONSPATIAL_CSV):
        with path.open("r", encoding="utf-8-sig", newline="") as f:
            for row in csv.DictReader(f):
                site_id = (row.get("ID_No") or "").strip()
                if not site_id or site_id in seen:
                    continue  # mantiene il record spaziale
                seen[site_id] = row
    return list(seen.values())


def main():
    rows = load_rows()

    company_sites = defaultdict(set)
    company_countries = defaultdict(Counter)
    pair_sites = defaultdict(set)
    pair_producing = defaultdict(set)

    for row in rows:
        site_id = (row.get("ID_No") or "").strip()
        country = (row.get("Country") or "Unknown").strip() or "Unknown"
        is_prod = status_group(row.get("P_Status"))
        comps = clean_company(row.get("Company"))
        mins = clean_minerals(row.get("REE_Mins"))
        if not comps or not mins:
            continue

        for c in comps:
            company_sites[c].add(site_id)
            company_countries[c][country] += 1
            for m in mins:
                key = (c, m)
                pair_sites[key].add(site_id)
                if is_prod:
                    pair_producing[key].add(site_id)

    sorted_companies = sorted(company_sites.keys())
    sorted_minerals = sorted({m for _, m in pair_sites.keys()})

    c_idx = {name: f"c{i}" for i, name in enumerate(sorted_companies)}
    m_idx = {name: f"m{i}" for i, name in enumerate(sorted_minerals)}

    companies = []
    for name in sorted_companies:
        counts = company_countries[name]
        top_country = sorted(counts.items(), key=lambda x: (-x[1], x[0]))[0][0]
        companies.append({
            "id": c_idx[name],
            "name": name,
            "country": top_country,
            "sites": len(company_sites[name]),
        })

    minerals = [{"id": m_idx[name], "name": name} for name in sorted_minerals]

    links = []
    for (c, m) in sorted(pair_sites.keys()):
        links.append({
            "source": c_idx[c],
            "target": m_idx[m],
            "weight": len(pair_sites[(c, m)]),
            "producing": bool(pair_producing[(c, m)]),
            "producingWeight": len(pair_producing[(c, m)]),
        })

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    payload = {"companies": companies, "minerals": minerals, "links": links}
    OUT_FILE.write_text(
        "var reeBipartite = " + json.dumps(payload, indent=2, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )
    print(f"OK: {len(companies)} companies, {len(minerals)} minerals, {len(links)} links -> {OUT_FILE}")


if __name__ == "__main__":
    main()