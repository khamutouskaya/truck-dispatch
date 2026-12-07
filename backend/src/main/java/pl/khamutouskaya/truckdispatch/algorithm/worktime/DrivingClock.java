package pl.khamutouskaya.truckdispatch.algorithm.worktime;

import java.util.ArrayList;
import java.util.List;

import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.BREAK_MIN;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.DAILY_REST_MIN;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.MAX_CONTINUOUS_DRIVING_MIN;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.MAX_DAILY_DRIVING_MIN;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.MAX_EXTENDED_DAILY_DRIVING_MIN;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.MAX_EXTENDED_DAYS_PER_WEEK;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.MAX_FORTNIGHT_DRIVING_MIN;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.MAX_WEEKLY_DRIVING_MIN;

public final class DrivingClock {

    private static final double EPS = 1e-9;

    private double timeMin;
    private double todayMin;
    private double weekMin;
    private double continuousMin;
    private int extendedDaysThisWeek;
    private final double lastWeekMin;
    private boolean todayExtended;
    private int breakCount;
    private int restCount;
    private int extensionCount;
    private boolean weeklyLimitExceeded;
    private boolean fortnightLimitExceeded;

    public DrivingClock(DriverWorkState state) {
        todayMin = state.drivingTodayMin();
        weekMin = state.drivingWeekMin();
        continuousMin = state.continuousDrivingMin();
        extendedDaysThisWeek = state.extendedDaysThisWeek();
        lastWeekMin = state.drivingLastWeekMin();
        todayExtended = state.todayExtended();
    }

    public List<Stop> drive(double drivingMin) {
        return drive(drivingMin, drivingMin);
    }

    public List<Stop> drive(double drivingMin, double legRemainingMin) {
        List<Stop> stops = new ArrayList<>();
        double driven = 0;
        while (drivingMin - driven > EPS) {
            if (dailyLimit() - todayMin <= EPS) {
                if (canFinishLegWithExtension(legRemainingMin - driven)) {
                    todayExtended = true;
                    extendedDaysThisWeek++;
                    extensionCount++;
                    continue;
                }
                stops.add(new Stop(StopType.REST, timeMin, driven));
                rest();
            } else if (MAX_CONTINUOUS_DRIVING_MIN - continuousMin <= EPS) {
                stops.add(new Stop(StopType.BREAK, timeMin, driven));
                takeBreak();
            }
            double chunk = Math.min(drivingMin - driven,
                    Math.min(MAX_CONTINUOUS_DRIVING_MIN - continuousMin, dailyLimit() - todayMin));
            timeMin += chunk;
            todayMin += chunk;
            weekMin += chunk;
            continuousMin += chunk;
            driven += chunk;
            if (weekMin - MAX_WEEKLY_DRIVING_MIN > EPS) {
                weeklyLimitExceeded = true;
            }
            if (lastWeekMin + weekMin - MAX_FORTNIGHT_DRIVING_MIN > EPS) {
                fortnightLimitExceeded = true;
            }
        }
        return stops;
    }

    private double dailyLimit() {
        return todayExtended ? MAX_EXTENDED_DAILY_DRIVING_MIN : MAX_DAILY_DRIVING_MIN;
    }

    private boolean canFinishLegWithExtension(double legLeftMin) {
        return !todayExtended
                && extendedDaysThisWeek < MAX_EXTENDED_DAYS_PER_WEEK
                && legLeftMin <= MAX_EXTENDED_DAILY_DRIVING_MIN - todayMin + EPS;
    }

    public void work(double workMin) {
        timeMin += workMin;
    }

    private void takeBreak() {
        timeMin += BREAK_MIN;
        continuousMin = 0;
        breakCount++;
    }

    private void rest() {
        timeMin += DAILY_REST_MIN;
        todayMin = 0;
        continuousMin = 0;
        todayExtended = false;
        restCount++;
    }

    public double timeMin() {
        return timeMin;
    }

    public int breakCount() {
        return breakCount;
    }

    public int restCount() {
        return restCount;
    }

    public int extensionCount() {
        return extensionCount;
    }

    public boolean weeklyLimitExceeded() {
        return weeklyLimitExceeded;
    }

    public boolean fortnightLimitExceeded() {
        return fortnightLimitExceeded;
    }

    public DriverWorkState state() {
        return new DriverWorkState(todayMin, weekMin, continuousMin, extendedDaysThisWeek, lastWeekMin);
    }
}
