package pl.khamutouskaya.truckdispatch.algorithm.simulation;

import java.util.Map;
import java.util.Random;
import java.util.SplittableRandom;
import java.util.random.RandomGenerator;

public final class TrafficModel {

    private final Map<Long, Double> trueFactorByEdgeId;
    private final double noise;
    private final RandomGenerator random;

    public TrafficModel(Map<Long, Double> trueFactorByEdgeId, double noise, RandomGenerator random) {
        if (noise < 0 || noise >= 1) {
            throw new IllegalArgumentException("Noise must be in [0, 1)");
        }
        trueFactorByEdgeId.forEach((edgeId, factor) -> {
            if (factor <= 0) {
                throw new IllegalArgumentException("True factor of edge " + edgeId + " must be positive");
            }
        });
        this.trueFactorByEdgeId = Map.copyOf(trueFactorByEdgeId);
        this.noise = noise;
        this.random = random;
    }

    public static TrafficModel ideal() {
        return new TrafficModel(Map.of(), 0, new Random(0));
    }

    public static RandomGenerator randomFor(long seed, long tripId) {
        return new SplittableRandom(seed * 31 + tripId);
    }

    public double trueFactor(long edgeId) {
        return trueFactorByEdgeId.getOrDefault(edgeId, 1.0);
    }

    public double actualTimeMin(long edgeId, double baseTimeMin) {
        double noiseFactor = 1.0 + noise * (2 * random.nextDouble() - 1);
        return baseTimeMin * trueFactor(edgeId) * noiseFactor;
    }
}
