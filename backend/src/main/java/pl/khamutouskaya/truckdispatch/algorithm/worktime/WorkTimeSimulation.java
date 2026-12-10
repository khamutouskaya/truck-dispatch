package pl.khamutouskaya.truckdispatch.algorithm.worktime;

import java.time.LocalDateTime;

public record WorkTimeSimulation(
        LocalDateTime start,
        double arrivalAtLoadingMin,
        double finishMin,
        int breakCount,
        int restCount,
        DriverWorkState endState,
        boolean weeklyLimitExceeded,
        int extensionCount,
        boolean fortnightLimitExceeded
) {

    public LocalDateTime arrivalAtLoading() {
        return plusMinutes(start, arrivalAtLoadingMin);
    }

    public LocalDateTime finish() {
        return plusMinutes(start, finishMin);
    }

    public int stopCount() {
        return breakCount + restCount;
    }

    public double stopTimeMin() {
        return breakCount * WorkTimeRules.BREAK_MIN + restCount * WorkTimeRules.DAILY_REST_MIN;
    }

    private static LocalDateTime plusMinutes(LocalDateTime time, double minutes) {
        return time.plusSeconds(Math.round(minutes * 60));
    }
}
