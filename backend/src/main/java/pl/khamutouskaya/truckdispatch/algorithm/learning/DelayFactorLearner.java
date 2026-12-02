package pl.khamutouskaya.truckdispatch.algorithm.learning;

public final class DelayFactorLearner {

    public static final double ALPHA = 0.2;

    private DelayFactorLearner() {
    }

    public static double update(double oldDelayFactor, double actualMin, double baseMin) {
        if (oldDelayFactor <= 0 || actualMin <= 0 || baseMin <= 0) {
            throw new IllegalArgumentException("Delay factor and times must be positive");
        }
        return (1 - ALPHA) * oldDelayFactor + ALPHA * (actualMin / baseMin);
    }
}
