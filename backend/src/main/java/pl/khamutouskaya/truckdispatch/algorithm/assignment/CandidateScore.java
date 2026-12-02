package pl.khamutouskaya.truckdispatch.algorithm.assignment;

import java.util.Map;

public record CandidateScore(
        Candidate candidate,
        Map<String, Double> rawValues,
        Map<String, Double> normalizedValues,
        double score
) {
    public CandidateScore {
        rawValues = Map.copyOf(rawValues);
        normalizedValues = Map.copyOf(normalizedValues);
    }
}
