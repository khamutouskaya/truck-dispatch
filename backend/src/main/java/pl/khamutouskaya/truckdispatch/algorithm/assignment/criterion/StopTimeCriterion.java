package pl.khamutouskaya.truckdispatch.algorithm.assignment.criterion;

import pl.khamutouskaya.truckdispatch.algorithm.assignment.Candidate;
import pl.khamutouskaya.truckdispatch.algorithm.assignment.Criterion;
import pl.khamutouskaya.truckdispatch.domain.TransportOrder;

public class StopTimeCriterion implements Criterion {

    @Override
    public String name() {
        return "stopTimeH";
    }

    @Override
    public double rawValue(Candidate candidate, TransportOrder order) {
        return candidate.simulation().stopTimeMin() / 60.0;
    }

    @Override
    public boolean higherIsBetter() {
        return false;
    }
}
