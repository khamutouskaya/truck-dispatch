package pl.khamutouskaya.truckdispatch.algorithm.worktime;

import java.util.ArrayList;
import java.util.List;

import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.BREAK_MIN;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.DAILY_REST_MIN;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.MAX_CONTINUOUS_DRIVING_MIN;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.MAX_DAILY_DRIVING_MIN;
import static pl.khamutouskaya.truckdispatch.algorithm.worktime.WorkTimeRules.MAX_WEEKLY_DRIVING_MIN;

public final class DrivingClock {

    private static final double EPS = 1e-9;

    private double timeMin;
    private double todayMin;
    private double weekMin;
    private double continuousMin;
    private int breakCount;
    private int restCount;
    private boolean weeklyLimitExceeded;

    public DrivingClock(DriverWorkState state) {
        todayMin = state.drivingTodayMin();
        weekMin = state.drivingWeekMin();
        continuousMin = state.continuousDrivingMin();
    }

    public List<Stop> drive(double drivingMin) {
        List<Stop> stops = new ArrayList<>();
        double driven = 0;
        while (drivingMin - driven > EPS) {
            if (MAX_DAILY_DRIVING_MIN - todayMin <= EPS) {
                stops.add(new Stop(StopType.REST, timeMin, driven));
                rest();
            } else if (MAX_CONTINUOUS_DRIVING_MIN - continuousMin <= EPS) {
                stops.add(new Stop(StopType.BREAK, timeMin, driven));
                takeBreak();
            }
            double chunk = Math.min(drivingMin - driven,
                    Math.min(MAX_CONTINUOUS_DRIVING_MIN - continuousMin, MAX_DAILY_DRIVING_MIN - todayMin));
            timeMin += chunk;
            todayMin += chunk;
            weekMin += chunk;
            continuousMin += chunk;
            driven += chunk;
            if (weekMin - MAX_WEEKLY_DRIVING_MIN > EPS) {
                weeklyLimitExceeded = true;
            }
        }
        return stops;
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

    public boolean weeklyLimitExceeded() {
        return weeklyLimitExceeded;
    }

    public DriverWorkState state() {
        return new DriverWorkState(todayMin, weekMin, continuousMin);
    }
}
