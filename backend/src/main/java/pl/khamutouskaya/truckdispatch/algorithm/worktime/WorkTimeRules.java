package pl.khamutouskaya.truckdispatch.algorithm.worktime;

public final class WorkTimeRules {

    public static final double MAX_CONTINUOUS_DRIVING_MIN = 4.5 * 60;
    public static final double BREAK_MIN = 45;
    public static final double MAX_DAILY_DRIVING_MIN = 9 * 60;
    public static final double MAX_EXTENDED_DAILY_DRIVING_MIN = 10 * 60;
    public static final int MAX_EXTENDED_DAYS_PER_WEEK = 2;
    public static final double DAILY_REST_MIN = 11 * 60;
    public static final double MAX_WEEKLY_DRIVING_MIN = 56 * 60;
    public static final double MAX_FORTNIGHT_DRIVING_MIN = 90 * 60;

    private WorkTimeRules() {
    }
}
