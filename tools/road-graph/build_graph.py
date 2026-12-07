#!/usr/bin/env python3
import csv
import json
import math
import os
import statistics
import sys
import time
import urllib.error
import urllib.request
from collections import Counter, deque
from pathlib import Path

HERE = Path(__file__).resolve().parent
CACHE_DIR = HERE / "cache-toll"
MIGRATION = "V15"
MIGRATION_DIR = HERE.parent.parent / "backend/src/main/resources/db/migration"
OUTPUTS = {"V15": "V15__national_roads.sql", "V17": "V17__free_parallel_roads.sql"}
ELEVATION_REPORT = HERE / "elevation_report.csv"

ORS_URL = "https://api.heigit.org/openrouteservice/v2/directions/driving-hgv/geojson"
PAUSE_BETWEEN_REQUESTS_S = 1.6
SNAP_RADIUS_M = 1000
VIA_SNAP_RADIUS_M = 2000
COORD_DECIMALS = 5
SIMPLIFY_TOLERANCE_DEG = 0.0001

GRADE_WINDOW_M = 2000
MOUNTAIN_MIN_GRADE_PCT = 5.0

MAX_ROAD_TO_STRAIGHT_RATIO = 1.6
MAX_DIRECTION_DIFF = 0.10

ROAD_TYPES = {"MOTORWAY", "EXPRESSWAY", "NATIONAL", "REGIONAL", "LOCAL"}
TERRAINS = {"FLAT", "HILLY", "MOUNTAIN"}
HISTOGRAM_BUCKETS_PCT = [1, 2, 3, 4, 5, 6, 7, 8]


def read_csv(name):
    with open(HERE / name, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def haversine_km(lat1, lon1, lat2, lon2):
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def directed_edges(edges):
    result = []
    for e in edges:
        result.append((e["from"], e["to"], e))
        if e["two_way"].strip().lower() == "true":
            result.append((e["to"], e["from"], e))
    return result


def _is_number(text):
    try:
        float(text)
        return True
    except ValueError:
        return False


def via_points(edge, reverse):
    points = []
    for point in [p for p in edge.get("via", "").split("|") if p.strip()]:
        lat, lon = point.split()
        points.append([float(lon), float(lat)])
    return points[::-1] if reverse else points


def validate(nodes, edges):
    errors = []
    names = Counter(n["name"] for n in nodes)
    errors += [f"Węzeł zdublowany: {name}" for name, count in names.items() if count > 1]
    pairs = Counter()
    for e in edges:
        for end in (e["from"], e["to"]):
            if end not in names:
                errors.append(f"Nieznany węzeł {end} w drodze {e['from']} - {e['to']}")
        if e["from"] == e["to"]:
            errors.append(f"Pętla: {e['from']}")
        if e["road_type"] not in ROAD_TYPES:
            errors.append(f"Zły road_type {e['road_type']}: {e['from']} - {e['to']}")
        for point in [p for p in e.get("via", "").split("|") if p.strip()]:
            parts = point.split()
            if len(parts) != 2 or not all(_is_number(x) for x in parts):
                errors.append(f"Zły punkt via '{point}': {e['from']} - {e['to']}")
        if e.get("toll") not in ("true", "false"):
            errors.append(f"Zły toll {e.get('toll')}: {e['from']} - {e['to']}")
        elif e["toll"] == "true" and not e.get("toll_source", "").strip():
            errors.append(f"Brak toll_source dla drogi płatnej: {e['from']} - {e['to']}")
        if e["terrain"] not in TERRAINS:
            errors.append(f"Zły terrain {e['terrain']}: {e['from']} - {e['to']}")
        pairs[frozenset((e["from"], e["to"]))] += 1
    errors += [f"Para węzłów zajęta więcej niż raz (UNIQUE): {' - '.join(sorted(p))}"
               for p, count in pairs.items() if count > 1]
    if errors:
        sys.exit("Błędy danych:\n" + "\n".join(errors))


def print_statistics(nodes, edges):
    directed = directed_edges(edges)
    neighbours = {n["name"]: set() for n in nodes}
    for a, b, _ in directed:
        neighbours[a].add(b)
    start = nodes[0]["name"]
    seen, queue = {start}, deque([start])
    while queue:
        for nxt in neighbours[queue.popleft()]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    isolated = sorted(set(neighbours) - seen)

    migrations = sorted({x["migration"] for x in nodes} | {x["migration"] for x in edges}, key=lambda m: int(m[1:]))
    print("=== Statystyka całego grafu (" + " + ".join(migrations) + ") ===")
    for migration in migrations:
        n = sum(1 for x in nodes if x["migration"] == migration)
        r = sum(1 for x in edges if x["migration"] == migration)
        print(f"{migration}: węzłów {n}, dróg {r}")
    print(f"Razem: węzłów {len(nodes)}, dróg {len(edges)}, krawędzi skierowanych {len(directed)}")
    by_type = Counter(e["road_type"] for _, _, e in directed)
    for road_type in sorted(by_type):
        print(f"  {road_type:<11} krawędzi skierowanych: {by_type[road_type]}")
    print("Spójność (BFS): " + ("OK - wszystkie węzły osiągalne" if not isolated
                                 else "BRAK, nieosiągalne: " + ", ".join(isolated)))


def cache_file(from_name, to_name):
    safe = f"{from_name}__{to_name}".replace(" ", "_")
    return CACHE_DIR / f"{safe}.json"


def fetch_route(api_key, a, b, avoid, via):
    body = {
        "coordinates": [[float(a["lon"]), float(a["lat"])], *via, [float(b["lon"]), float(b["lat"])]],
        "radiuses": [SNAP_RADIUS_M, *[VIA_SNAP_RADIUS_M] * len(via), SNAP_RADIUS_M],
        "elevation": True,
        "extra_info": ["tollways"],
    }
    if avoid:
        body["options"] = {"avoid_features": avoid}
    request = urllib.request.Request(
        ORS_URL,
        data=json.dumps(body).encode("utf-8"),
        headers={"Authorization": api_key, "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.loads(response.read().decode("utf-8"))


def get_route(api_key, nodes_by_name, from_name, to_name, avoid, via):
    path = cache_file(from_name, to_name)
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8")), False
    if not api_key:
        sys.exit(f"Brak cache dla {from_name} -> {to_name} i brak zmiennej ORS_API_KEY")
    try:
        data = fetch_route(api_key, nodes_by_name[from_name], nodes_by_name[to_name], avoid, via)
    except urllib.error.HTTPError as ex:
        details = ex.read().decode("utf-8", errors="replace")
        sys.exit(f"Błąd ORS dla {from_name} -> {to_name}: HTTP {ex.code}\n{details}")
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    return data, True


def max_sustained_grade_pct(points):
    along = [0.0]
    for p, q in zip(points, points[1:]):
        along.append(along[-1] + haversine_km(p[1], p[0], q[1], q[0]) * 1000)
    if along[-1] < GRADE_WINDOW_M:
        return max(0.0, (points[-1][2] - points[0][2]) / along[-1] * 100)
    best, j = 0.0, 0
    for i in range(len(points)):
        while j < len(points) and along[j] - along[i] < GRADE_WINDOW_M:
            j += 1
        if j == len(points):
            break
        best = max(best, (points[j][2] - points[i][2]) / (along[j] - along[i]) * 100)
    return best


def toll_km(feature):
    points = feature["geometry"]["coordinates"]
    total = 0.0
    for start, end, value in feature["properties"]["extras"]["tollways"]["values"]:
        if value == 1:
            for p, q in zip(points[start:end], points[start + 1:end + 1]):
                total += haversine_km(p[1], p[0], q[1], q[0])
    return round(total, 1)


def simplify(points, tolerance):
    if len(points) < 3:
        return points
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        first, last = stack.pop()
        (x1, y1), (x2, y2) = points[first][:2], points[last][:2]
        dx, dy = x2 - x1, y2 - y1
        length = math.hypot(dx, dy)
        best, index = 0.0, None
        for i in range(first + 1, last):
            x, y = points[i][:2]
            if length == 0:
                distance = math.hypot(x - x1, y - y1)
            else:
                distance = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / length
            if distance > best:
                best, index = distance, i
        if index is not None and best > tolerance:
            keep[index] = True
            stack += [(first, index), (index, last)]
    return [p for p, k in zip(points, keep) if k]


def terrain_of(result):
    return "MOUNTAIN" if result["max_grade_pct"] >= MOUNTAIN_MIN_GRADE_PCT else "FLAT"


def sql_str(value):
    return "'" + value.replace("'", "''") + "'"


def sql_num(value):
    return value.strip() if value and value.strip() else "NULL"


def node_id(name):
    return f"(SELECT id FROM road_node WHERE name = {sql_str(name)})"


def main():
    nodes = read_csv("nodes.csv")
    edges = read_csv("edges.csv")
    validate(nodes, edges)
    print_statistics(nodes, edges)
    if "--check" in sys.argv:
        return

    api_key = os.environ.get("ORS_API_KEY", "").strip()
    nodes_by_name = {n["name"]: n for n in nodes}
    directed = directed_edges(edges)
    CACHE_DIR.mkdir(exist_ok=True)

    results = {}
    for i, (from_name, to_name, edge) in enumerate(directed, start=1):
        avoid = [a for a in edge["avoid"].split("|") if a]
        via = via_points(edge, reverse=(from_name != edge["from"]))
        data, fetched = get_route(api_key, nodes_by_name, from_name, to_name, avoid, via)
        feature = data["features"][0]
        summary = feature["properties"]["summary"]
        coords = [[round(point[0], COORD_DECIMALS), round(point[1], COORD_DECIMALS)]
                  for point in simplify(feature["geometry"]["coordinates"], SIMPLIFY_TOLERANCE_DEG)]
        results[(from_name, to_name)] = {
            "edge": edge,
            "distance_km": round(summary["distance"] / 1000.0, 1),
            "reference_time_min": max(1, round(summary["duration"] / 60.0)),
            "ascent_m": round(feature["properties"]["ascent"]),
            "descent_m": round(feature["properties"]["descent"]),
            "max_grade_pct": max_sustained_grade_pct(feature["geometry"]["coordinates"]),
            "toll_km": toll_km(feature),
            "geometry": json.dumps(coords, separators=(",", ":")),
            "points": len(coords),
        }
        print(f"[{i:3}/{len(directed)}] {from_name} -> {to_name}: "
              f"{results[(from_name, to_name)]['distance_km']} km, "
              f"+{results[(from_name, to_name)]['ascent_m']} m, "
              f"max {results[(from_name, to_name)]['max_grade_pct']:.1f}%, "
              f"OSM płatne {results[(from_name, to_name)]['toll_km']} km "
              f"({'API' if fetched else 'cache'})")
        if fetched:
            time.sleep(PAUSE_BETWEEN_REQUESTS_S)

    new_results = {k: r for k, r in results.items() if r["edge"]["migration"] != "V5"}
    print_report(nodes_by_name, new_results)
    print_elevation_report(results)
    write_elevation_csv(results)

    print_terrain_summary(results)
    print_toll_report(nodes, results)
    if "--migration" not in sys.argv:
        print("\nMigracja nie zapisana (uruchom z --migration V15 albo --migration V17).")
        return
    target = sys.argv[sys.argv.index("--migration") + 1]
    if target not in OUTPUTS:
        sys.exit(f"Nieznana migracja {target}, dostępne: {', '.join(OUTPUTS)}")
    write_migration(target, [n for n in nodes if n["migration"] == target], directed, results)


def print_report(nodes_by_name, results):
    print("\n=== Raport kontrolny (nowe krawędzie) ===")
    warnings = 0
    ratios = []
    for (a, b), r in results.items():
        na, nb = nodes_by_name[a], nodes_by_name[b]
        straight = haversine_km(float(na["lat"]), float(na["lon"]), float(nb["lat"]), float(nb["lon"]))
        ratio = r["distance_km"] / straight
        ratios.append(ratio)
        if ratio > MAX_ROAD_TO_STRAIGHT_RATIO:
            warnings += 1
            print(f"OBJAZD?   {a} -> {b}: {r['distance_km']} km drogą, {straight:.1f} km w linii prostej "
                  f"(x{ratio:.2f})")
        if ratio < 1.0:
            warnings += 1
            print(f"KRÓCEJ?   {a} -> {b}: {r['distance_km']} km drogą < {straight:.1f} km w linii prostej")
        back = results.get((b, a))
        if back and a < b:
            diff = abs(r["distance_km"] - back["distance_km"]) / max(r["distance_km"], back["distance_km"])
            if diff > MAX_DIRECTION_DIFF:
                warnings += 1
                print(f"KIERUNKI? {a} <-> {b}: {r['distance_km']} km vs {back['distance_km']} km")
    total_points = sum(r["points"] for r in results.values())
    print(f"Krawędzi: {len(results)}, punktów geometrii: {total_points}, ostrzeżeń: {warnings}")
    if ratios:
        print(f"Droga / linia prosta: min x{min(ratios):.2f}, średnio x{sum(ratios) / len(ratios):.2f}, "
              f"max x{max(ratios):.2f}")


def print_elevation_report(results):
    grades = sorted(r["max_grade_pct"] for r in results.values())
    print(f"\n=== Najbardziej stromy podjazd na {GRADE_WINDOW_M} m, % (wszystkie krawędzie skierowane) ===")
    quantiles = statistics.quantiles(grades, n=20)
    print(f"min {grades[0]:.1f}, p25 {quantiles[4]:.1f}, mediana {statistics.median(grades):.1f}, "
          f"p75 {quantiles[14]:.1f}, p90 {quantiles[17]:.1f}, p95 {quantiles[18]:.1f}, max {grades[-1]:.1f}")

    print("\nHistogram:")
    lower = 0
    for upper in HISTOGRAM_BUCKETS_PCT + [math.inf]:
        count = sum(1 for g in grades if lower <= g < upper)
        label = f"{lower}-{upper}%" if upper != math.inf else f"{lower}%+ "
        print(f"  {label:<6}: {count:4} {'#' * count}")
        lower = upper

    print(f"\nKierunki MOUNTAIN (>= {MOUNTAIN_MIN_GRADE_PCT}%):")
    steepest = sorted(results.items(), key=lambda item: item[1]["max_grade_pct"], reverse=True)
    for (a, b), r in steepest:
        if terrain_of(r) != "MOUNTAIN":
            break
        print(f"  {a} -> {b} ({r['edge']['road']}): {r['max_grade_pct']:.1f}%, "
              f"+{r['ascent_m']} m / -{r['descent_m']} m na {r['distance_km']} km "
              f"(ocena ekspercka: {r['edge']['terrain']})")


def write_elevation_csv(results):
    with open(ELEVATION_REPORT, "w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(["from", "to", "road", "migration", "distance_km", "ascent_m", "descent_m",
                         "max_grade_pct", "terrain", "terrain_expert", "toll", "toll_km_osm"])
        for (a, b), r in sorted(results.items(), key=lambda item: -item[1]["max_grade_pct"]):
            writer.writerow([a, b, r["edge"]["road"], r["edge"]["migration"], r["distance_km"],
                             r["ascent_m"], r["descent_m"], f"{r['max_grade_pct']:.2f}", terrain_of(r),
                             r["edge"]["terrain"], r["edge"]["toll"], r["toll_km"]])
    print(f"\nZapisano {ELEVATION_REPORT.relative_to(HERE.parent.parent)}")


def print_terrain_summary(results):
    computed = Counter(terrain_of(r) for r in results.values())
    changed_v5 = sorted(f"{a} -> {b}: {r['edge']['terrain']} -> {terrain_of(r)}"
                        for (a, b), r in results.items()
                        if r["edge"]["migration"] == "V5" and terrain_of(r) != r["edge"]["terrain"])
    print(f"\nTeren z ORS (MOUNTAIN >= {MOUNTAIN_MIN_GRADE_PCT}% na {GRADE_WINDOW_M} m): "
          + ", ".join(f"{t} {computed[t]}" for t in ("FLAT", "HILLY", "MOUNTAIN")))
    print(f"Krawędzie V5 ze zmienionym terenem: {len(changed_v5)}")
    for line in changed_v5:
        print("  " + line)


def reachable(start, directed_pairs):
    neighbours = {}
    for a, b in directed_pairs:
        neighbours.setdefault(a, set()).add(b)
    seen, queue = {start}, deque([start])
    while queue:
        for nxt in neighbours.get(queue.popleft(), ()):
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    return seen


def is_toll(result):
    return result["edge"]["toll"] == "true"


def print_toll_report(nodes, results):
    tolled = {k: r for k, r in results.items() if is_toll(r)}
    print("\n=== Drogi płatne (oficjalna lista e-TOLL + koncesje) ===")
    print(f"Krawędzi płatnych: {len(tolled)} z {len(results)}")
    by_type = Counter(r["edge"]["road_type"] for r in tolled.values())
    for road_type in sorted(by_type):
        total = sum(1 for r in results.values() if r["edge"]["road_type"] == road_type)
        print(f"  {road_type:<11} {by_type[road_type]:3} z {total}")
    print("Rozbieżności z OpenStreetMap (ORS tollways):")
    for (a, b), r in sorted(results.items()):
        if is_toll(r) and r["toll_km"] == 0:
            print(f"  płatna wg listy, OSM 0 km:      {a} -> {b} ({r['edge']['road']})")
        elif not is_toll(r) and r["toll_km"] > 0:
            print(f"  bezpłatna wg listy, OSM {r['toll_km']:5.1f} km: {a} -> {b} ({r['edge']['road']})")
    free_pairs = [k for k, r in results.items() if not is_toll(r)]
    names = [n["name"] for n in nodes]
    unreachable = Counter()
    blocked_starts = 0
    for name in names:
        lost = set(names) - reachable(name, free_pairs)
        if lost:
            blocked_starts += 1
            unreachable.update(lost)
    print("Spójność bez dróg płatnych: " + ("OK - z każdego węzła osiągalne wszystkie" if not blocked_starts
                                             else f"BRAK dla {blocked_starts} węzłów startowych"))
    for name, count in unreachable.most_common():
        print(f"  {name}: nieosiągalny z {count} węzłów")


def write_migration(target, new_nodes, directed, results):
    lines = [] if target != MIGRATION else [
        "ALTER TABLE road_edge",
        "    ADD COLUMN ascent_m  DOUBLE PRECISION CHECK (ascent_m >= 0),",
        "    ADD COLUMN descent_m DOUBLE PRECISION CHECK (descent_m >= 0),",
        "    ADD COLUMN toll      BOOLEAN NOT NULL DEFAULT false;",
        "",
    ]
    lines += [
        "INSERT INTO road_node (name, lat, lon, default_handling_min)",
        "VALUES",
    ]
    node_rows = [f"    ({sql_str(n['name'])}, {n['lat']}, {n['lon']}, {n['default_handling_min']})"
                 for n in new_nodes]
    lines.append(",\n".join(node_rows))
    lines.append("ON CONFLICT (name) DO NOTHING;")

    for from_name, to_name, edge in directed:
        if edge["migration"] not in ("V5", target) or (edge["migration"] == "V5" and target != MIGRATION):
            continue
        r = results[(from_name, to_name)]
        lines.append("")
        if edge["migration"] == "V5":
            lines.append(
                f"UPDATE road_edge SET terrain = {sql_str(terrain_of(r))}, "
                f"ascent_m = {r['ascent_m']}, descent_m = {r['descent_m']}, toll = {edge['toll']}\n"
                f"WHERE from_node_id = {node_id(from_name)} AND to_node_id = {node_id(to_name)};"
            )
            continue
        lines.append(
            "INSERT INTO road_edge (from_node_id, to_node_id, distance_km, road_type, terrain,\n"
            "                       max_weight_t, max_height_m, geometry, reference_time_min,\n"
            "                       ascent_m, descent_m, toll)\n"
            f"VALUES ({node_id(from_name)}, {node_id(to_name)}, {r['distance_km']},\n"
            f"        {sql_str(edge['road_type'])}, {sql_str(terrain_of(r))},\n"
            f"        {sql_num(edge.get('max_weight_t'))}, {sql_num(edge.get('max_height_m'))},\n"
            f"        {sql_str(r['geometry'])}::jsonb, {r['reference_time_min']},\n"
            f"        {r['ascent_m']}, {r['descent_m']}, {edge['toll']});"
        )

    if target == MIGRATION:
        lines.append("")
        lines.append("ALTER TABLE road_edge ALTER COLUMN ascent_m SET NOT NULL, ALTER COLUMN descent_m SET NOT NULL;")
    output = MIGRATION_DIR / OUTPUTS[target]
    output.write_text("\n".join(lines) + "\n", encoding="utf-8")
    size_kb = output.stat().st_size / 1024
    print(f"\nZapisano {output.relative_to(HERE.parent.parent)} ({size_kb:.0f} KB)")


if __name__ == "__main__":
    main()
