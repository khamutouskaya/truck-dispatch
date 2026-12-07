package pl.khamutouskaya.truckdispatch.algorithm.simulation;

import org.junit.jupiter.api.Test;
import pl.khamutouskaya.truckdispatch.algorithm.worktime.DriverWorkState;

import java.util.List;
import java.util.Map;
import java.util.Random;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

class TripTimelineTest {

    private static final double EPS = 1e-9;
    private static final GeoPoint A = new GeoPoint(52.0, 20.0);
    private static final GeoPoint B = new GeoPoint(52.0, 21.0);
    private static final GeoPoint C = new GeoPoint(52.0, 22.0);
    private static final long EDGE_AB = 101, EDGE_BC = 102;

    private static TripTimeline build(GeoPoint driver, DriverWorkState state, TrafficModel traffic) {
        return TripTimeline.build(driver,
                List.of(new PlannedEdge(0, EDGE_AB, 60, List.of(A, B))), B, 30,
                List.of(new PlannedEdge(1, EDGE_BC, 240, List.of(B, C))), C, 30,
                state, traffic);
    }

    private static TripTimeline idealTrip() {
        return build(A, DriverWorkState.rested(), TrafficModel.ideal());
    }

    @Test
    void phasesFollowPlanWithBreakInTheMiddleOfLoadedEdge() {
        TripTimeline trip = idealTrip();

        assertThat(trip.loadingStartMin()).isCloseTo(60, within(EPS));
        assertThat(trip.finishMin()).isCloseTo(405, within(EPS));
        assertThat(trip.breakCount()).isEqualTo(1);
        assertThat(trip.restCount()).isZero();

        assertThat(trip.stateAt(10).activity()).isEqualTo(Activity.DRIVING);
        assertThat(trip.stateAt(70).activity()).isEqualTo(Activity.LOADING);
        assertThat(trip.stateAt(200).activity()).isEqualTo(Activity.DRIVING);
        assertThat(trip.stateAt(320).activity()).isEqualTo(Activity.BREAK);
        assertThat(trip.stateAt(360).activity()).isEqualTo(Activity.DRIVING);
        assertThat(trip.stateAt(390).activity()).isEqualTo(Activity.UNLOADING);
        assertThat(trip.stateAt(500).activity()).isEqualTo(Activity.FINISHED);
    }

    @Test
    void positionIsInterpolatedAlongEdgeGeometry() {
        TripTimeline trip = idealTrip();

        TripState half = trip.stateAt(30);
        assertThat(half.position().lon()).isCloseTo(20.5, within(1e-6));
        assertThat(half.edgeSeq()).isZero();

        TripState onBreak = trip.stateAt(320);
        assertThat(onBreak.position().lon()).isCloseTo(21.875, within(1e-6));
        assertThat(onBreak.edgeSeq()).isEqualTo(1);

        assertThat(trip.stateAt(360).position().lon()).isCloseTo(21.9375, within(1e-6));

        assertThat(trip.stateAt(70).position()).isEqualTo(B);
        assertThat(trip.stateAt(500).position()).isEqualTo(C);
    }

    @Test
    void endStateCountsOnlyDriving() {
        DriverWorkState end = idealTrip().endState();

        assertThat(end.drivingTodayMin()).isCloseTo(300, within(EPS));
        assertThat(end.drivingWeekMin()).isCloseTo(300, within(EPS));
        assertThat(end.continuousDrivingMin()).isCloseTo(30, within(EPS));
    }

    @Test
    void hiddenTrafficMakesEdgeSlowerThanForecast() {
        TrafficModel traffic = new TrafficModel(Map.of(EDGE_AB, 1.5), 0, new Random(1));
        TripTimeline trip = build(A, DriverWorkState.rested(), traffic);

        assertThat(trip.actualEdgeTimeMin()).containsEntry(0, 90.0).containsEntry(1, 240.0);
        assertThat(trip.loadingStartMin()).isCloseTo(90, within(EPS));
    }

    @Test
    void firstMileIsDrivenInStraightLineToFirstNode() {
        GeoPoint driver = new GeoPoint(52.1, 20.0);
        TripTimeline trip = build(driver, DriverWorkState.rested(), TrafficModel.ideal());

        assertThat(trip.stateAt(0).position()).isEqualTo(driver);
        assertThat(trip.stateAt(0).edgeSeq()).isNull();
        assertThat(trip.loadingStartMin()).isCloseTo(17.346 + 60, within(1e-3));
    }

    @Test
    void tiredDriverRestsElevenHoursOnTheRoad() {
        TripTimeline trip = build(A, new DriverWorkState(500, 500, 0, 2, 0), TrafficModel.ideal());

        assertThat(trip.restCount()).isEqualTo(1);
        TripState resting = trip.stateAt(300);
        assertThat(resting.activity()).isEqualTo(Activity.REST);
        assertThat(resting.position().lon()).isCloseTo(20 + 40.0 / 60, within(1e-6));
        assertThat(trip.loadingStartMin()).isCloseTo(60 + 660, within(EPS));
    }
}
