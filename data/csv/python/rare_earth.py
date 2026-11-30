from pathlib import Path
import json
import re
import pandas as pd


# ==============================================================================
# 1. PERCORSI RELATIVI ALLO SCRIPT
# Script in: DATA VIZ\mazinga-waffle-timeline\data\csv\python\rare_earth.py
# CSV in:    DATA VIZ\mazinga-waffle-timeline\data\csv\
# ==============================================================================
SCRIPT_DIR = Path(__file__).resolve().parent
CSV_DIR = SCRIPT_DIR.parent
OUT_DIR = SCRIPT_DIR / "output_js"
OUT_DIR.mkdir(parents=True, exist_ok=True)

MAIN_CSV = CSV_DIR / "Global_REE_occurrence_database.csv"
NONSPATIAL_CSV = CSV_DIR / "Global_REE_occurrence_nonspatial_table.csv"
REFERENCES_CSV = CSV_DIR / "Global_REE_occurrence_references.csv"

INCLUDE_NONSPATIAL = True      # Unisce anche il file non spaziale
TOP_N_COUNTRIES = 10           # Numero di paesi principali
TOP_N_DEP_TYPES = 6            # Numero di tipologie di deposito principali (il resto -> "Altro")
GROUP_MINOR_COUNTRIES = False  # Se True, raggruppa i paesi fuori dalla top N in "Altro"


def clean_text_series(series: pd.Series, fallback: str = "Non specificato") -> pd.Series:
    return (
        series.fillna("")
        .astype(str)
        .str.strip()
        .replace({"": fallback, "nan": fallback, "None": fallback, "NaN": fallback})
    )


def count_matched_refs(ref_list_val: object, known_refs: set[str]) -> int:
    """Conta quanti riferimenti noti compaiono in Ref_List."""
    if not isinstance(ref_list_val, str) or not ref_list_val.strip():
        return 0
    # Cerca match esatti di short_ref o spezza per separatori comuni
    matched = sum(1 for r in known_refs if r and r in ref_list_val)
    if matched > 0:
        return matched
    parts = [p.strip() for p in re.split(r"[;|]", ref_list_val) if p.strip()]
    return len(parts)


def load_and_clean(
    main_path: Path,
    nonsp_path: Path,
    refs_path: Path,
    include_nonspatial: bool,
) -> tuple[pd.DataFrame, pd.DataFrame]:
    if not main_path.exists():
        raise FileNotFoundError(f"File non trovato: {main_path}")

    df_main = pd.read_csv(main_path, low_memory=False)
    df_main["source_table"] = "spatial"
    frames = [df_main]

    if include_nonspatial and nonsp_path.exists():
        df_nonsp = pd.read_csv(nonsp_path, low_memory=False)
        df_nonsp["source_table"] = "nonspatial"
        frames.append(df_nonsp)

    df = pd.concat(frames, ignore_index=True)

    # Rimuove eventuali duplicati su ID_No mantenendo prima i record spaziali
    if "ID_No" in df.columns:
        df = df.drop_duplicates(subset=["ID_No"], keep="first").copy()

    # Pulizia campi principali
    for col in ["Country", "Dep_Type", "Region"]:
        if col in df.columns:
            df[col] = clean_text_series(df[col])
        else:
            df[col] = "Non specificato"

    # Caricamento e pulizia riferimenti bibliografici
    df_refs = pd.DataFrame(columns=["OBJECTID", "short_ref", "full_ref"])
    known_short_refs: set[str] = set()
    if refs_path.exists():
        df_refs = pd.read_csv(refs_path, low_memory=False)
        if "short_ref" in df_refs.columns:
            df_refs["short_ref"] = clean_text_series(df_refs["short_ref"], fallback="")
            known_short_refs = set(df_refs["short_ref"]) - {""}
        if "full_ref" in df_refs.columns:
            df_refs["full_ref"] = clean_text_series(df_refs["full_ref"], fallback="")

    if "Ref_List" in df.columns:
        df["ref_count"] = df["Ref_List"].apply(lambda v: count_matched_refs(v, known_short_refs))
    else:
        df["ref_count"] = 0

    return df, df_refs


def group_top_categories(
    series: pd.Series, top_n: int, other_label: str = "Altro"
) -> tuple[pd.Series, list[str]]:
    counts = series.value_counts()
    top_cats = list(counts.head(top_n).index)
    mapped = series.where(series.isin(top_cats), other_label)

    final_order = [c for c in top_cats if c != other_label]
    if (mapped == other_label).any():
        final_order.append(other_label)

    return mapped, final_order


def build_stacked_bar_payload(df: pd.DataFrame) -> dict:
    df_work = df.copy()

    if GROUP_MINOR_COUNTRIES:
        df_work["country_grp"], _ = group_top_categories(
            df_work["Country"], TOP_N_COUNTRIES, other_label="Altro"
        )
    else:
        top_countries = list(df_work["Country"].value_counts().head(TOP_N_COUNTRIES).index)
        df_work = df_work[df_work["Country"].isin(top_countries)].copy()
        df_work["country_grp"] = df_work["Country"]

    df_work["dep_grp"], dep_order = group_top_categories(
        df_work["Dep_Type"], TOP_N_DEP_TYPES, other_label="Altro"
    )

    # Conteggio occorrenze + somma riferimenti associati per Country x Dep_Type
    grouped = (
        df_work.groupby(["country_grp", "dep_grp"], as_index=False)
        .agg(
            count=("ID_No", "count") if "ID_No" in df_work.columns else ("dep_grp", "size"),
            refs_total=("ref_count", "sum"),
        )
        .rename(columns={"country_grp": "country", "dep_grp": "dep_type"})
    )

    pivot_count = (
        grouped.pivot(index="country", columns="dep_type", values="count")
        .fillna(0)
        .astype(int)
    )
    pivot_refs = (
        grouped.pivot(index="country", columns="dep_type", values="refs_total")
        .fillna(0)
        .astype(int)
    )

    # Ordina le barre dal totale occorrenze più alto al più basso ("Altro" in fondo se presente)
    row_totals = pivot_count.sum(axis=1)
    ordered_countries = [
        c for c in row_totals.sort_values(ascending=False).index if c != "Altro"
    ]
    if "Altro" in pivot_count.index:
        ordered_countries.append("Altro")

    pivot_count = pivot_count.reindex(index=ordered_countries, columns=dep_order, fill_value=0)
    pivot_refs = pivot_refs.reindex(index=ordered_countries, columns=dep_order, fill_value=0)

    wide_records = []
    for country_name, row in pivot_count.iterrows():
        total_val = int(row.sum())
        total_refs = int(pivot_refs.loc[country_name].sum())
        item = {
            "country": country_name,
            "total": total_val,
            "refs_total": total_refs,
        }
        for dep_name in dep_order:
            val = int(row[dep_name])
            refs_val = int(pivot_refs.loc[country_name, dep_name])
            item[dep_name] = val
            item[f"{dep_name}_pct"] = (
                round((val / total_val) * 100, 2) if total_val > 0 else 0.0
            )
            item[f"{dep_name}_refs"] = refs_val
        wide_records.append(item)

    long_records = []
    for rec in wide_records:
        for dep_name in dep_order:
            long_records.append(
                {
                    "country": rec["country"],
                    "dep_type": dep_name,
                    "count": rec[dep_name],
                    "pct": rec[f"{dep_name}_pct"],
                    "refs": rec[f"{dep_name}_refs"],
                    "total": rec["total"],
                }
            )

    return {
        "categories": dep_order,
        "countries": ordered_countries,
        "stackedWide": wide_records,
        "stackedLong": long_records,
    }


def write_js_module(out_path: Path, export_name: str, data: object) -> None:
    json_str = json.dumps(data, ensure_ascii=False, indent=2)
    content = (
        f"// Generato automaticamente da rare_earth.py\n"
        f"export const {export_name} = {json_str};\n"
    )
    out_path.write_text(content, encoding="utf-8")


def main() -> None:
    df_clean, df_refs = load_and_clean(
        MAIN_CSV, NONSPATIAL_CSV, REFERENCES_CSV, INCLUDE_NONSPATIAL
    )
    payload = build_stacked_bar_payload(df_clean)

    write_js_module(
        OUT_DIR / "ree_stacked_categories.js", "reeCategories", payload["categories"]
    )
    write_js_module(
        OUT_DIR / "ree_stacked_wide.js", "reeStackedWide", payload["stackedWide"]
    )
    write_js_module(
        OUT_DIR / "ree_stacked_long.js", "reeStackedLong", payload["stackedLong"]
    )

    if not df_refs.empty:
        refs_records = df_refs.to_dict(orient="records")
        write_js_module(
            OUT_DIR / "ree_references.js", "reeReferences", refs_records
        )

    print(f"Completato! File salvati in: {OUT_DIR}")
    print(f"Occorrenze totali dopo pulizia/deduplica: {len(df_clean)}")
    print(f"Riferimenti caricati: {len(df_refs)}")
    print(f"Categorie ({len(payload['categories'])}): {payload['categories']}")
    print(f"Barre ({len(payload['countries'])}): {payload['countries']}")


if __name__ == "__main__":
    main()