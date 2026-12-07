package pl.khamutouskaya.truckdispatch.algorithm.simulation;

import pl.khamutouskaya.truckdispatch.algorithm.graph.FirstMile;
import pl.khamutouskaya.truckdispatch.algorithm.worktime.DriverWorkState;
import pl.khamutouskaya.truckdispatch.algorithm.worktime.DrivingClock;
import pl.khamutouskaya.truckdispatch.algorithm.worktime.Stop;
import pl.khamutouskaya.truckdispatch.algorithm.worktime.StopType;
import pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class TripTimeline {

    private record Segment(Activity activity, double startMin, double endMin, List<GeoPoint> path,
                           double fromFraction, double toFraction, Integer edgeSeq) {
    }

    private final List<Segment> segments = new ArrayList<>();
    private final Map<Integer, Double> actualEdgeTimeMin = new LinkedHashMap<>();
    private final DrivingClock clock;
    private final GeoPoint unloadingPoint;
    private double loadingStartMin;

    private TripTimeline(DriverWorkState state, GeoPoint unloadingPoint) {
        this.clock = new DrivingClock(state);
        this.unloadingPoint = unloadingPoint;
    }

    public static TripTimeline build(GeoPoint driverPosition, List<PlannedEdge> emptyEdges, GeoPoint loadingPoint,
                                     double loadingMin, List<PlannedEdge> loadedEdges, GeoPoint unloadingPoint,
                                     double unloadingMin, DriverWorkState state, TrafficModel traffic) {
        TripTimeline timeline = new TripTimeline(state, unloadingPoint);

        GeoPoint firstNode = emptyEdges.isEmpty() ? loadingPoint : emptyEdges.getFirst().geometry().getFirst();
        double firstMileMin = FirstMile.timeMin(Polyline.distanceKm(driverPosition, firstNode));
        List<Double> emptyTimes = actualTimes(emptyEdges, traffic);
        double emptyLegLeft = firstMileMin + emptyTimes.stream().mapToDouble(Double::doubleValue).sum();
        timeline.drive(List.of(driverPosition, firstNode), firstMileMin, null, emptyLegLeft);
        timeline.driveLeg(emptyEdges, emptyTimes, emptyLegLeft - firstMileMin);

        timeline.loadingStartMin = timeline.clock.timeMin();
        timeline.work(Activity.LOADING, loadingPoint, loadingMin);
        List<Double> loadedTimes = actualTimes(loadedEdges, traffic);
        timeline.driveLeg(loadedEdges, loadedTimes, loadedTimes.stream().mapToDouble(Double::doubleValue).sum());
        timeline.work(Activity.UNLOADING, unloadingPoint, unloadingMin);
        return timeline;
    }

    private static List<Double> actualTimes(List<PlannedEdge> edges, TrafficModel traffic) {
        List<Double> times = new ArrayList<>(edges.size());
        for (PlannedEdge edge : edges) {
            times.add(traffic.actualTimeMin(edge.edgeId(), edge.baseTimeMin()));
        }
        return times;
    }

    private void driveLeg(List<PlannedEdge> edges, List<Double> times, double legLeftMin) {
        for (int i = 0; i < edges.size(); i++) {
            PlannedEdge edge = edges.get(i);
            double actualMin = times.get(i);
            actualEdgeTimeMin.put(edge.seq(), actualMin);
            drive(edge.geometry(), actualMin, edge.seq(), legLeftMin);
            legLeftMin -= actualMin;
        }
    }

    private void drive(List<GeoPoint> path, double durationMin, Integer edgeSeq, double legLeftMin) {
        if (durationMin <= 0) {
            return;
        }
        double start = clock.timeMin();
        List<Stop> stops = clock.drive(durationMin, legLeftMin);

        double drivenSoFar = 0;
        double pieceStart = start;
        for (Stop stop : stops) {
            double fractionAtStop = stop.drivenBeforeMin() / durationMin;
            segments.add(new Segment(Activity.DRIVING, pieceStart, stop.startMin(), path,
                    drivenSoFar / durationMin, fractionAtStop, edgeSeq));
            Activity stopActivity = stop.type() == StopType.BREAK ? Activity.BREAK : Activity.REST;
            double stopEnd = stop.startMin()
                    + (stop.type() == StopType.BREAK ? WorkTimeRules.BREAK_MIN : WorkTimeRules.DAILY_REST_MIN);
            segments.add(new Segment(stopActivity, stop.startMin(), stopEnd,
                    List.of(Polyline.pointAt(path, fractionAtStop)), 0, 0, edgeSeq));
            drivenSoFar = stop.drivenBeforeMin();
            pieceStart = stopEnd;
        }
        segments.add(new Segment(Activity.DRIVING, pieceStart, clock.timeMin(), path,
                drivenSoFar / durationMin, 1.0, edgeSeq));
    }

    private void work(Activity activity, GeoPoint point, double durationMin) {
        double start = clock.timeMin();
        clock.work(durationMin);
        segments.add(new Segment(activity, start, clock.timeMin(), List.of(point), 0, 0, null));
    }

    public TripState stateAt(double tMin) {
        for (Segment s : segments) {
            if (tMin < s.endMin()) {
                if (tMin < s.startMin()) {
                    tMin = s.startMin();
                }
                if (s.activity() != Activity.DRIVING) {
                    return new TripState(s.path().getFirst(), s.activity(), s.edgeSeq());
                }
                double progress = (tMin - s.startMin()) / (s.endMin() - s.startMin());
                double fraction = s.fromFraction() + progress * (s.toFraction() - s.fromFraction());
                return new TripState(Polyline.pointAt(s.path(), fraction), Activity.DRIVING, s.edgeSeq());
            }
        }
        return new TripState(unloadingPoint, Activity.FINISHED, null);
    }

    public double loadingStartMin() {
        return loadingStartMin;
    }

    public double finishMin() {
        return clock.timeMin();
    }

    public Map<Integer, Double> actualEdgeTimeMin() {
        return Collections.unmodifiableMap(actualEdgeTimeMin);
    }

    public DriverWorkState endState() {
        return clock.state();
    }

    public int breakCount() {
        return clock.breakCount();
    }

    public int restCount() {
        return clock.restCount();
    }
}
