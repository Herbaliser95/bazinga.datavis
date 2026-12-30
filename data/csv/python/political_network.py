import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # data/csv
OUT_DIR = ROOT.parent / "processed" / "networks"
OUT_FILE = OUT_DIR / "political_network.js"

NODES_CSV = ROOT / "political_nodes.csv"
EDGES_CSV = ROOT / "political_edges.csv"

VALID_NODE_TYPES = {"company", "person", "destination"}
VALID_RELATIONS = {"donation", "settlement", "appointment", "affiliation"}


def fail(msg):
    print(f"ERROR: {msg}", file=sys.stderr)
    sys.exit(1)


def main():
    nodes = {}
    with NODES_CSV.open("r", encoding="utf-8-sig", newline="") as f:
        for i, row in enumerate(csv.DictReader(f), start=2):
            nid = (row.get("id") or "").strip()
            label = (row.get("label") or "").strip()
            ntype = (row.get("type") or "").strip()
            if not nid or not label:
                fail(f"political_nodes.csv line {i}: missing id or label")
            if nid in nodes:
                fail(f"political_nodes.csv line {i}: duplicate id '{nid}'")
            if ntype not in VALID_NODE_TYPES:
                fail(f"political_nodes.csv line {i}: invalid type '{ntype}'")
            nodes[nid] = {"id": nid, "label": label, "type": ntype,
                          "group": (row.get("group") or "").strip()}

    links = []
    with EDGES_CSV.open("r", encoding="utf-8-sig", newline="") as f:
        for i, row in enumerate(csv.DictReader(f), start=2):
            src = (row.get("source") or "").strip()
            tgt = (row.get("target") or "").strip()
            rel = (row.get("relation") or "").strip()
            url = (row.get("source_url") or "").strip()
            amt_raw = (row.get("amount_usd") or "").strip()
            verified = (row.get("verified") or "").strip().lower()

            if src not in nodes:
                fail(f"political_edges.csv line {i}: unknown source '{src}'")
            if tgt not in nodes:
                fail(f"political_edges.csv line {i}: unknown target '{tgt}'")
            if rel not in VALID_RELATIONS:
                fail(f"political_edges.csv line {i}: invalid relation '{rel}'")
            if not url:
                fail(f"political_edges.csv line {i}: empty source_url")

            amount = None
            if amt_raw:
                try:
                    amount = float(amt_raw)
                except ValueError:
                    fail(f"political_edges.csv line {i}: non-numeric amount '{amt_raw}'")

            if verified != "yes":
                continue

            links.append({
                "source": src,
                "target": tgt,
                "relation": rel,
                "amount_usd": amount,
                "date": (row.get("date") or "").strip() or None,
                "source_url": url,
                "source_name": (row.get("source_name") or "").strip(),
                "note": (row.get("note") or "").strip(),
            })

    used_ids = {l["source"] for l in links} | {l["target"] for l in links}
    # Le aziende restano anche senza archi se una loro persona ne ha.
    used_ids |= {nodes[k]["group"] for k in list(used_ids) if nodes[k]["group"]}
    exported_nodes = [nodes[k] for k in sorted(used_ids)]

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    payload = {"nodes": exported_nodes, "links": links}
    OUT_FILE.write_text(
        "var politicalNetwork = " + json.dumps(payload, indent=2, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )
    print(f"OK: {len(exported_nodes)} nodes, {len(links)} verified links -> {OUT_FILE}")


if __name__ == "__main__":
    main()