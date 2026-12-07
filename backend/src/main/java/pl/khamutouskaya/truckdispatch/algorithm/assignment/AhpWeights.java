package pl.khamutouskaya.truckdispatch.algorithm.assignment;

import java.util.Arrays;

public final class AhpWeights {

    public static final double MAX_CONSISTENCY_RATIO = 0.10;

    private static final double[] RANDOM_INDEX = {0, 0, 0, 0.58, 0.90, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49};
    private static final double RECIPROCAL_TOLERANCE = 1e-9;
    private static final double CONVERGENCE = 1e-12;
    private static final int MAX_ITERATIONS = 1000;

    public record Result(double[] weights, double lambdaMax, double consistencyIndex, double consistencyRatio) {

        public boolean isConsistent() {
            return consistencyRatio < MAX_CONSISTENCY_RATIO;
        }
    }

    private AhpWeights() {
    }

    public static Result compute(double[][] comparisons) {
        int n = validate(comparisons);

        double[] weights = new double[n];
        Arrays.fill(weights, 1.0 / n);
        for (int iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
            double[] next = normalize(multiply(comparisons, weights));
            double change = 0;
            for (int i = 0; i < n; i++) {
                change = Math.max(change, Math.abs(next[i] - weights[i]));
            }
            weights = next;
            if (change < CONVERGENCE) {
                break;
            }
        }

        double[] product = multiply(comparisons, weights);
        double lambdaMax = 0;
        for (int i = 0; i < n; i++) {
            lambdaMax += product[i] / weights[i];
        }
        lambdaMax /= n;
        double consistencyIndex = n > 1 ? (lambdaMax - n) / (n - 1) : 0;
        double randomIndex = RANDOM_INDEX[n];
        double consistencyRatio = randomIndex == 0 ? 0 : consistencyIndex / randomIndex;
        return new Result(weights, lambdaMax, consistencyIndex, consistencyRatio);
    }

    private static int validate(double[][] comparisons) {
        int n = comparisons.length;
        if (n < 1 || n >= RANDOM_INDEX.length) {
            throw new IllegalArgumentException("AHP needs between 1 and " + (RANDOM_INDEX.length - 1) + " criteria");
        }
        for (int i = 0; i < n; i++) {
            if (comparisons[i].length != n) {
                throw new IllegalArgumentException("Comparison matrix must be square");
            }
            for (int j = 0; j < n; j++) {
                double value = comparisons[i][j];
                if (!(value > 0)) {
                    throw new IllegalArgumentException("Comparisons must be positive");
                }
                if (Math.abs(value * comparisons[j][i] - 1) > RECIPROCAL_TOLERANCE) {
                    throw new IllegalArgumentException("Matrix must be reciprocal: a[" + i + "][" + j + "] * a["
                            + j + "][" + i + "] != 1");
                }
            }
        }
        return n;
    }

    private static double[] multiply(double[][] matrix, double[] vector) {
        double[] result = new double[vector.length];
        for (int i = 0; i < vector.length; i++) {
            for (int j = 0; j < vector.length; j++) {
                result[i] += matrix[i][j] * vector[j];
            }
        }
        return result;
    }

    private static double[] normalize(double[] vector) {
        double sum = Arrays.stream(vector).sum();
        return Arrays.stream(vector).map(v -> v / sum).toArray();
    }
}
