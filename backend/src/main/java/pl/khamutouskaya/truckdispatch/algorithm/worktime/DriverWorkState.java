package pl.khamutouskaya.truckdispatch.algorithm.worktime;

public record DriverWorkState(double drivingTodayMin, double drivingWeekMin, double continuousDrivingMin,
                              int extendedDaysThisWeek, double drivingLastWeekMin) {

    public DriverWorkState {
        if (drivingTodayMin < 0 || drivingWeekMin < 0 || continuousDrivingMin < 0 || drivingLastWeekMin < 0) {
            throw new IllegalArgumentException("Driving times must be non-negative");
        }
        if (extendedDaysThisWeek < 0 || extendedDaysThisWeek > WorkTimeRules.MAX_EXTENDED_DAYS_PER_WEEK) {
            throw new IllegalArgumentException("Extended days per week must be between 0 and "
                    + WorkTimeRules.MAX_EXTENDED_DAYS_PER_WEEK);
        }
    }

    public DriverWorkState(double drivingTodayMin, double drivingWeekMin, double continuousDrivingMin) {
        this(drivingTodayMin, drivingWeekMin, continuousDrivingMin, 0, 0);
    }

    public static DriverWorkState rested() {
        return new DriverWorkState(0, 0, 0);
    }

    public boolean todayExtended() {
        return drivingTodayMin > WorkTimeRules.MAX_DAILY_DRIVING_MIN;
    }

    public double remainingDrivingTodayMin() {
        double limit = todayExtended() ? WorkTimeRules.MAX_EXTENDED_DAILY_DRIVING_MIN : WorkTimeRules.MAX_DAILY_DRIVING_MIN;
        return Math.max(0, limit - drivingTodayMin);
    }

    public double remainingDrivingWeekMin() {
        return Math.max(0, Math.min(WorkTimeRules.MAX_WEEKLY_DRIVING_MIN - drivingWeekMin,
                WorkTimeRules.MAX_FORTNIGHT_DRIVING_MIN - drivingLastWeekMin - drivingWeekMin));
    }
}
