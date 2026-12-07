package pl.khamutouskaya.truckdispatch.algorithm.worktime;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

class DrivingClockTest {

    private static final DriverWorkState RESTED_NO_EXTENSIONS_LEFT = new DriverWorkState(0, 0, 0, 2, 0);

    @Test
    void reportsWhereInTheDrivingStopsHappened() {
        DrivingClock clock = new DrivingClock(RESTED_NO_EXTENSIONS_LEFT);

        List<Stop> stops = clock.drive(600);

        assertThat(stops).extracting(Stop::type).containsExactly(StopType.BREAK, StopType.REST);
        assertThat(stops.get(0).drivenBeforeMin()).isCloseTo(270, within(1e-9));
        assertThat(stops.get(0).startMin()).isCloseTo(270, within(1e-9));
        assertThat(stops.get(1).drivenBeforeMin()).isCloseTo(540, within(1e-9));
        assertThat(stops.get(1).startMin()).isCloseTo(540 + 45, within(1e-9));
        assertThat(clock.timeMin()).isCloseTo(600 + 45 + 660, within(1e-9));
    }

    @Test
    void extendsTheDayToTenHoursWhenThatFinishesTheLeg() {
        DrivingClock clock = new DrivingClock(new DriverWorkState(520, 0, 0));

        List<Stop> stops = clock.drive(38);

        assertThat(stops).isEmpty();
        assertThat(clock.extensionCount()).isEqualTo(1);
        assertThat(clock.state().extendedDaysThisWeek()).isEqualTo(1);
        assertThat(clock.state().drivingTodayMin()).isCloseTo(558, within(1e-9));
        assertThat(clock.timeMin()).isCloseTo(38, within(1e-9));
    }

    @Test
    void restsInsteadOfExtendingWhenMoreThanAnHourOfTheLegIsLeft() {
        DrivingClock clock = new DrivingClock(new DriverWorkState(520, 0, 0));

        List<Stop> stops = clock.drive(100);

        assertThat(stops).extracting(Stop::type).containsExactly(StopType.REST);
        assertThat(clock.extensionCount()).isZero();
        assertThat(clock.timeMin()).isCloseTo(100 + 660, within(1e-9));
    }

    @Test
    void decidesAboutExtensionByTheRestOfTheWholeLeg() {
        DrivingClock clock = new DrivingClock(new DriverWorkState(520, 0, 0));

        List<Stop> stops = clock.drive(30, 200);

        assertThat(stops).extracting(Stop::type).containsExactly(StopType.REST);
        assertThat(clock.extensionCount()).isZero();
    }

    @Test
    void thirdExtensionInAWeekIsNotAllowed() {
        DrivingClock clock = new DrivingClock(new DriverWorkState(520, 0, 0, 2, 0));

        List<Stop> stops = clock.drive(38);

        assertThat(stops).extracting(Stop::type).containsExactly(StopType.REST);
        assertThat(clock.state().extendedDaysThisWeek()).isEqualTo(2);
    }

    @Test
    void secondExtensionOnTheSameDayIsNotPossible() {
        DrivingClock clock = new DrivingClock(new DriverWorkState(590, 0, 0, 1, 0));

        List<Stop> stops = clock.drive(30);

        assertThat(stops).extracting(Stop::type).containsExactly(StopType.REST);
        assertThat(clock.state().extendedDaysThisWeek()).isEqualTo(1);
    }

    @Test
    void offsetsAreRelativeToCurrentDrivingCall() {
        DrivingClock clock = new DrivingClock(DriverWorkState.rested());
        clock.drive(200);
        clock.work(60);

        List<Stop> stops = clock.drive(100);

        assertThat(stops).hasSize(1);
        assertThat(stops.getFirst().drivenBeforeMin()).isCloseTo(70, within(1e-9));
        assertThat(stops.getFirst().startMin()).isCloseTo(200 + 60 + 70, within(1e-9));
    }
}
