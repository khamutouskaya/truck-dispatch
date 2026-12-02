package pl.khamutouskaya.truckdispatch.algorithm.assignment;

import java.util.Arrays;

public final class MinMaxNormalizer {

    private static final double EPS = 1e-9;

    private MinMaxNormalizer() {
    }

    public static double[] normalize(double[] values, boolean higherIsBetter) {
        if (values.length == 0) {
            return new double[0];
        }
        double min = Arrays.stream(values).min().orElseThrow();
        double max = Arrays.stream(values).max().orElseThrow();
        double range = max - min;

        double[] result = new double[values.length];
        for (int i = 0; i < values.length; i++) {
            if (range <= EPS) {
                result[i] = 1.0;
            } else if (higherIsBetter) {
                result[i] = (values[i] - min) / range;
            } else {
                result[i] = (max - values[i]) / range;
            }
        }
        return result;
    }
}
