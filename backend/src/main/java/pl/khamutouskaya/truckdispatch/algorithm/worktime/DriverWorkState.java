package pl.khamutouskaya.truckdispatch.algorithm.worktime;

public record DriverWorkState(double drivingTodayMin, double drivingWeekMin, double continuousDrivingMin) {

    public DriverWorkState {
        if (drivingTodayMin < 0 || drivingWeekMin < 0 || continuousDrivingMin < 0) {
            throw new IllegalArgumentException("Driving times must be non-negative");
        }
    }

    public static DriverWorkState rested() {
        return new DriverWorkState(0, 0, 0);
    }

    public double remainingDrivingTodayMin() {
        return Math.max(0, WorkTimeRules.MAX_DAILY_DRIVING_MIN - drivingTodayMin);
    }

    public double remainingDrivingWeekMin() {
        return Math.max(0, WorkTimeRules.MAX_WEEKLY_DRIVING_MIN - drivingWeekMin);
    }
}
