package pl.khamutouskaya.truckdispatch.algorithm.assignment.criterion;

import pl.khamutouskaya.truckdispatch.algorithm.assignment.Candidate;
import pl.khamutouskaya.truckdispatch.algorithm.assignment.Criterion;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;

public class RemainingDrivingTodayCriterion implements Criterion {

    @Override
    public String name() {
        return "remainingDrivingTodayH";
    }

    @Override
    public double rawValue(Candidate candidate, TransportOrder order) {
        if (candidate.simulation().restCount() > 0) {
            return 0;
        }
        return candidate.simulation().endState().remainingDrivingTodayMin() / 60.0;
    }

    @Override
    public boolean higherIsBetter() {
        return true;
    }
}
