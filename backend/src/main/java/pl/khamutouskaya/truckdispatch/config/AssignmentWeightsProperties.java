package pl.khamutouskaya.truckdispatch.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import pl.khamutouskaya.truckdispatch.algorithm.assignment.CandidateScorer;
import pl.khamutouskaya.truckdispatch.algorithm.assignment.DefaultCriteria;
import pl.khamutouskaya.truckdispatch.algorithm.assignment.WeightedCriterion;

import java.util.List;

@ConfigurationProperties(prefix = "assignment.weights")
public record AssignmentWeightsProperties(
        double distanceToLoading,
        double timeToLoading,
        double remainingDrivingToday,
        double stopCount,
        double vehicleUtilization
) {
    public AssignmentWeightsProperties {
        CandidateScorer.validateWeights(DefaultCriteria.withWeights(
                distanceToLoading, timeToLoading, remainingDrivingToday, stopCount, vehicleUtilization));
    }

    public List<WeightedCriterion> toCriteria() {
        return DefaultCriteria.withWeights(distanceToLoading, timeToLoading, remainingDrivingToday, stopCount,
                vehicleUtilization);
    }
}
