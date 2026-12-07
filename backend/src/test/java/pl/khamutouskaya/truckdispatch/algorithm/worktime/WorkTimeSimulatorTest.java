package pl.khamutouskaya.truckdispatch.algorithm.worktime;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

class WorkTimeSimulatorTest {

    private static final double EPS = 1e-9;
    private static final LocalDateTime EIGHT = LocalDateTime.of(2026, 11, 11, 8, 0);
    private static final double LOADED_MIN = 224;

    private static TripPlan trip(double emptyDrivingMin) {
        return new TripPlan(emptyDrivingMin, 60, LOADED_MIN, 60);
    }

    private static LocalDateTime at(int hour, int minute) {
        return EIGHT.withHour(hour).withMinute(minute);
    }

    @Test
    void driverA_breakInTheMiddleOfLoadedLeg() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT,
                new DriverWorkState(120, 30 * 60, 120), trip(101));

        assertThat(sim.arrivalAtLoading()).isEqualTo(at(9, 41));
        assertThat(sim.finish()).isEqualTo(at(16, 10));
        assertThat(sim.breakCount()).isEqualTo(1);
        assertThat(sim.restCount()).isZero();
        assertThat(sim.endState().drivingTodayMin()).isCloseTo(445, within(EPS));
        assertThat(sim.endState().remainingDrivingTodayMin()).isCloseTo(95, within(EPS));
        assertThat(sim.weeklyLimitExceeded()).isFalse();
    }

    @Test
    void driverB_nearestDriverMustTakeDailyRestAndIsLate() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT,
                new DriverWorkState(520, 40 * 60, 60, 2, 0), trip(38));

        assertThat(sim.arrivalAtLoading()).isEqualTo(at(19, 38));
        assertThat(sim.restCount()).isEqualTo(1);
        assertThat(sim.breakCount()).isZero();
        assertThat(sim.endState().drivingTodayMin()).isCloseTo(242, within(EPS));
        assertThat(sim.finish()).isEqualTo(EIGHT.plusDays(1).withHour(1).withMinute(22));
    }

    @Test
    void driverD_startsLaterAndEndsWithSevenMinutesLeft() {
        LocalDateTime start = at(9, 30);
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(start,
                new DriverWorkState(180, 20 * 60, 60), trip(129));

        assertThat(sim.arrivalAtLoading()).isEqualTo(at(11, 39));
        assertThat(sim.finish()).isEqualTo(at(18, 8));
        assertThat(sim.breakCount()).isEqualTo(1);
        assertThat(sim.endState().remainingDrivingTodayMin()).isCloseTo(7, within(EPS));
    }

    @Test
    void driverE_restedDriverFromKatowice() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT,
                new DriverWorkState(0, 10 * 60, 0), trip(150));

        assertThat(sim.arrivalAtLoading()).isEqualTo(at(10, 30));
        assertThat(sim.finish()).isEqualTo(at(16, 59));
        assertThat(sim.stopCount()).isEqualTo(1);
        assertThat(sim.endState().remainingDrivingTodayMin()).isCloseTo(166, within(EPS));
        assertThat(sim.endState().drivingWeekMin()).isCloseTo(974, within(EPS));
    }

    @Test
    void driverB_withAnExtensionLeftReachesLoadingWithoutDailyRest() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT,
                new DriverWorkState(520, 40 * 60, 60), trip(38));

        assertThat(sim.arrivalAtLoading()).isEqualTo(at(8, 38));
        assertThat(sim.extensionCount()).isEqualTo(1);
        assertThat(sim.restCount()).isEqualTo(1);
        assertThat(sim.endState().extendedDaysThisWeek()).isEqualTo(1);
    }

    @Test
    void ninetyHoursInTwoWeeksIsReportedSeparatelyFromTheWeeklyLimit() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT,
                new DriverWorkState(0, 40 * 60, 0, 0, 48 * 60), new TripPlan(180, 0, 0, 0));

        assertThat(sim.weeklyLimitExceeded()).isFalse();
        assertThat(sim.fortnightLimitExceeded()).isTrue();
        assertThat(sim.endState().drivingWeekMin()).isCloseTo(43 * 60, within(EPS));
    }

    @Test
    void remainingWeekDrivingRespectsBothLimits() {
        assertThat(new DriverWorkState(0, 40 * 60, 0, 0, 0).remainingDrivingWeekMin()).isCloseTo(16 * 60, within(EPS));
        assertThat(new DriverWorkState(0, 40 * 60, 0, 0, 48 * 60).remainingDrivingWeekMin())
                .isCloseTo(2 * 60, within(EPS));
    }

    @Test
    void loadingIsWorkNotBreak() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT, DriverWorkState.rested(),
                new TripPlan(240, 120, 60, 0));

        assertThat(sim.breakCount()).isEqualTo(1);
        assertThat(sim.finishMin()).isCloseTo(240 + 120 + 60 + 45, within(EPS));
        assertThat(sim.endState().continuousDrivingMin()).isCloseTo(30, within(EPS));
    }

    @Test
    void whenBothLimitsHitAtOnceOnlyDailyRestIsTaken() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT, new DriverWorkState(500, 500, 230, 2, 0),
                new TripPlan(60, 0, 0, 0));

        assertThat(sim.restCount()).isEqualTo(1);
        assertThat(sim.breakCount()).isZero();
        assertThat(sim.finishMin()).isCloseTo(40 + 660 + 20, within(EPS));
        assertThat(sim.endState().drivingTodayMin()).isCloseTo(20, within(EPS));
        assertThat(sim.endState().continuousDrivingMin()).isCloseTo(20, within(EPS));
    }

    @Test
    void longTripHasBreakThenDailyRest() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT, new DriverWorkState(0, 0, 0, 2, 0),
                new TripPlan(600, 0, 0, 0));

        assertThat(sim.breakCount()).isEqualTo(1);
        assertThat(sim.restCount()).isEqualTo(1);
        assertThat(sim.finishMin()).isCloseTo(600 + 45 + 660, within(EPS));
        assertThat(sim.endState().drivingTodayMin()).isCloseTo(60, within(EPS));
        assertThat(sim.endState().drivingWeekMin()).isCloseTo(600, within(EPS));
    }

    @Test
    void noBreakWhenLimitIsReachedExactlyAtTheEndOfDriving() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT, DriverWorkState.rested(),
                new TripPlan(270, 60, 0, 0));

        assertThat(sim.breakCount()).isZero();
        assertThat(sim.finishMin()).isCloseTo(330, within(EPS));
    }

    @Test
    void driverWhoAlreadyReachedContinuousLimitStartsWithBreak() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT, new DriverWorkState(270, 270, 270),
                new TripPlan(10, 0, 0, 0));

        assertThat(sim.breakCount()).isEqualTo(1);
        assertThat(sim.arrivalAtLoadingMin()).isCloseTo(55, within(EPS));
    }

    @Test
    void exceedingWeeklyLimitIsFlagged() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT, new DriverWorkState(0, 3350, 0),
                new TripPlan(30, 0, 0, 0));

        assertThat(sim.weeklyLimitExceeded()).isTrue();
        assertThat(sim.endState().remainingDrivingWeekMin()).isZero();
    }

    @Test
    void reachingWeeklyLimitExactlyIsAllowed() {
        WorkTimeSimulation sim = WorkTimeSimulator.simulate(EIGHT, new DriverWorkState(0, 3330, 0),
                new TripPlan(30, 0, 0, 0));

        assertThat(sim.weeklyLimitExceeded()).isFalse();
    }

    @Test
    void rejectsNegativeValues() {
        assertThatThrownBy(() -> new DriverWorkState(-1, 0, 0)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new TripPlan(10, -5, 10, 0)).isInstanceOf(IllegalArgumentException.class);
    }
}
