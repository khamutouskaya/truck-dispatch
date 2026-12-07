#!/usr/bin/env python3
import csv
import json
import os
import re
import sys
import time
from collections import defaultdict

import build_graph as bg

CACHE_DIR = bg.HERE / "cache-free"
REPORT = bg.HERE / "free_links_report.csv"
CANDIDATES_PER_NODE = 3
MAX_CANDIDATE_KM = 130


def toll_roads():
    roads = defaultdict(float)
    with open(bg.HERE / "etoll_sections_2026-02-01.csv", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            roads[row["road"]] += int(row["length_m"]) / 1000
    return roads


def isolated_nodes(nodes, edges):
    names = [n["name"] for n in nodes]
    free_pairs = [(a, b) for a, b, e in bg.directed_edges(edges) if e["toll"] == "false"]
    lost_count = defaultdict(int)
    for name in names:
        for lost in set(names) - bg.reachable(name, free_pairs):
            lost_count[lost] += 1
    return {name for name, count in lost_count.items() if count > len(names) / 2}


def candidates(nodes_by_name, edges, isolated):
    adjacent = defaultdict(set)
    for a, b, _ in bg.directed_edges(edges):
        adjacent[a].add(b)
    pairs = []
    for name in sorted(isolated):
        node = nodes_by_name[name]
        options = []
        for other, n in nodes_by_name.items():
            if other == name or other in isolated or other in adjacent[name]:
                continue
            km = bg.haversine_km(float(node["lat"]), float(node["lon"]), float(n["lat"]), float(n["lon"]))
            if km <= MAX_CANDIDATE_KM:
                options.append((km, other))
        pairs += [(name, other, km) for km, other in sorted(options)[:CANDIDATES_PER_NODE]]
    return pairs


def road_refs(name):
    refs = []
    for ref in re.findall(r"\b([AS]?\d{1,3})\b", name):
        refs.append(ref if ref[0] in "AS" else f"DK{ref}")
    return refs


def route_summary(feature, listed):
    km_by_ref = defaultdict(float)
    for segment in feature["properties"]["segments"]:
        for step in segment["steps"]:
            for ref in road_refs(step.get("name", "")):
                km_by_ref[ref] += step["distance"] / 1000
    suspicious = {ref: km for ref, km in km_by_ref.items() if ref in listed and km > 1}
    main = sorted(km_by_ref.items(), key=lambda item: -item[1])[:5]
    return main, suspicious


def fetch(api_key, a, b):
    path = CACHE_DIR / f"{a}__{b}.json".replace(" ", "_")
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8")), False
    if not api_key:
        sys.exit(f"Brak cache dla {a} -> {b} i brak zmiennej ORS_API_KEY")
    try:
        data = bg.fetch_route(api_key, a_node[a], a_node[b], ["tollways", "highways"], [])
    except bg.urllib.error.HTTPError as ex:
        details = ex.read().decode("utf-8", errors="replace")
        print(f"  Błąd ORS dla {a} -> {b}: HTTP {ex.code} {details[:200]}")
        return None, True
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    return data, True


def main():
    global a_node
    nodes = bg.read_csv("nodes.csv")
    edges = bg.read_csv("edges.csv")
    bg.validate(nodes, edges)
    a_node = {n["name"]: n for n in nodes}
    report = REPORT
    if "--parallels" in sys.argv:
        a_node |= {n["name"]: n for n in bg.read_csv("candidate_nodes.csv")}
        pairs = []
        for row in bg.read_csv("parallel_candidates.csv"):
            na, nb = a_node[row["from"]], a_node[row["to"]]
            km = bg.haversine_km(float(na["lat"]), float(na["lon"]), float(nb["lat"]), float(nb["lon"]))
            pairs.append((row["from"], row["to"], km))
        report = bg.HERE / "parallel_links_report.csv"
    else:
        isolated = isolated_nodes(nodes, edges)
        pairs = candidates(a_node, edges, isolated)
        print(f"Węzły odcięte bez dróg płatnych ({len(isolated)}): {', '.join(sorted(isolated))}")
    print(f"Par do sprawdzenia: {len(pairs)}")
    if "--plan" in sys.argv:
        for a, b, km in pairs:
            print(f"  {a} -> {b} ({km:.0f} km w linii prostej)")
        return

    api_key = os.environ.get("ORS_API_KEY", "").strip()
    listed = toll_roads()
    CACHE_DIR.mkdir(exist_ok=True)
    rows = []
    for a, b, straight in pairs:
        data, fetched = fetch(api_key, a, b)
        if fetched:
            time.sleep(bg.PAUSE_BETWEEN_REQUESTS_S)
        if data is None:
            rows.append([a, b, f"{straight:.0f}", "", "", "BRAK TRASY", ""])
            continue
        feature = data["features"][0]
        km = feature["properties"]["summary"]["distance"] / 1000
        main_refs, suspicious = route_summary(feature, listed)
        status = "PODEJRZANA" if suspicious else "OK"
        refs = ", ".join(f"{ref} {v:.0f}" for ref, v in main_refs)
        flagged = ", ".join(f"{ref} {v:.0f} km" for ref, v in suspicious.items())
        print(f"{status:<10} {a} -> {b}: {km:.0f} km (prosta {straight:.0f}, x{km / straight:.2f}) | {refs}"
              + (f" | na liście e-TOLL: {flagged}" if flagged else ""))
        rows.append([a, b, f"{straight:.0f}", f"{km:.1f}", refs, status, flagged])
    with open(report, "w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(["from", "to", "straight_km", "road_km", "main_roads", "status", "etoll_roads"])
        writer.writerows(rows)
    print(f"\nZapisano {report.relative_to(bg.HERE.parent.parent)}")


if __name__ == "__main__":
    main()
