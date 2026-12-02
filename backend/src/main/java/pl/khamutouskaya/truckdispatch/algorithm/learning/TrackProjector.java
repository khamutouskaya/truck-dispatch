package pl.khamutouskaya.truckdispatch.algorithm.learning;

import pl.khamutouskaya.truckdispatch.algorithm.simulation.GeoPoint;
import pl.khamutouskaya.truckdispatch.algorithm.simulation.PlannedEdge;
import pl.khamutouskaya.truckdispatch.algorithm.simulation.Polyline;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class TrackProjector {

    public static final double MAX_OFF_ROUTE_KM = 5.0;
    public static final double MIN_MOVE_KM = 0.05;
    static final int LOOKAHEAD_EDGES = 3;
    static final double COVERAGE_TOLERANCE_KM = 0.5;
    static final double BACKTRACK_TOLERANCE_KM = 0.5;

    private static final double KM_PER_DEG_LAT = 110.57;
    private static final double KM_PER_DEG_LON_AT_EQUATOR = 111.32;

    private TrackProjector() {
    }

    public static Map<Integer, Double> drivingTimeByEdge(List<PlannedEdge> route, List<TrackPoint> track) {
        Map<Integer, Double> result = new LinkedHashMap<>();
        if (route.isEmpty() || track.size() < 2) {
            return result;
        }

        double[] start = new double[route.size() + 1];
        for (int i = 0; i < route.size(); i++) {
            start[i + 1] = start[i] + Polyline.lengthKm(route.get(i).geometry());
        }

        double[] s = new double[track.size()];
        boolean[] onRoute = new boolean[track.size()];
        int currentEdge = 0;
        double lastS = 0;
        for (int p = 0; p < track.size(); p++) {
            List<Match> forward = new ArrayList<>();
            Match best = null;
            int lastEdge = Math.min(route.size() - 1, currentEdge + LOOKAHEAD_EDGES);
            for (int e = currentEdge; e <= lastEdge; e++) {
                Match m = project(track.get(p).position(), route.get(e).geometry(), e, start[e]);
                if (best == null || m.distanceKm() < best.distanceKm()) {
                    best = m;
                }
                if (m.s() >= lastS - BACKTRACK_TOLERANCE_KM) {
                    forward.add(m);
                }
            }
            if (!forward.isEmpty()) {
                double nearest = forward.stream().mapToDouble(Match::distanceKm).min().orElseThrow();
                best = forward.stream()
                        .filter(m -> m.distanceKm() <= nearest + BACKTRACK_TOLERANCE_KM)
                        .min(Comparator.comparingDouble(Match::s))
                        .orElseThrow();
            }
            if (best.distanceKm() <= MAX_OFF_ROUTE_KM) {
                lastS = Math.max(lastS, best.s());
                currentEdge = Math.max(currentEdge, best.edgeIndex());
                s[p] = lastS;
                onRoute[p] = true;
            }
        }

        double[] drivingMin = new double[route.size()];
        double minS = Double.MAX_VALUE, maxS = -Double.MAX_VALUE;
        for (int p = 0; p + 1 < track.size(); p++) {
            if (!onRoute[p] || !onRoute[p + 1]) {
                continue;
            }
            minS = Math.min(minS, s[p]);
            maxS = Math.max(maxS, s[p + 1]);
            double ds = s[p + 1] - s[p];
            if (ds < MIN_MOVE_KM) {
                continue;
            }
            double dt = track.get(p + 1).tMin() - track.get(p).tMin();
            for (int e = 0; e < route.size(); e++) {
                double overlap = Math.min(s[p + 1], start[e + 1]) - Math.max(s[p], start[e]);
                if (overlap > 0) {
                    drivingMin[e] += dt * overlap / ds;
                }
            }
        }

        for (int e = 0; e < route.size(); e++) {
            boolean covered = minS <= start[e] + COVERAGE_TOLERANCE_KM && maxS >= start[e + 1] - COVERAGE_TOLERANCE_KM;
            if (covered && drivingMin[e] > 0) {
                result.put(route.get(e).seq(), drivingMin[e]);
            }
        }
        return result;
    }

    private record Match(int edgeIndex, double s, double distanceKm) {
    }

    private static Match project(GeoPoint p, List<GeoPoint> line, int edgeIndex, double edgeStartS) {
        double cosLat = Math.cos(Math.toRadians(p.lat()));
        double bestDistance = Double.MAX_VALUE;
        double bestS = edgeStartS;
        double walked = edgeStartS;
        for (int i = 1; i < line.size(); i++) {
            GeoPoint a = line.get(i - 1);
            GeoPoint b = line.get(i);
            double ax = (a.lon() - p.lon()) * cosLat * KM_PER_DEG_LON_AT_EQUATOR, ay = (a.lat() - p.lat()) * KM_PER_DEG_LAT;
            double bx = (b.lon() - p.lon()) * cosLat * KM_PER_DEG_LON_AT_EQUATOR, by = (b.lat() - p.lat()) * KM_PER_DEG_LAT;
            double abx = bx - ax, aby = by - ay;
            double ab2 = abx * abx + aby * aby;
            double t = ab2 == 0 ? 0 : Math.clamp((-ax * abx - ay * aby) / ab2, 0.0, 1.0);
            double qx = ax + t * abx, qy = ay + t * aby;
            double distance = Math.hypot(qx, qy);
            double segmentKm = Polyline.lengthKm(List.of(a, b));
            if (distance < bestDistance) {
                bestDistance = distance;
                bestS = walked + t * segmentKm;
            }
            walked += segmentKm;
        }
        return new Match(edgeIndex, bestS, bestDistance);
    }
}
