package pl.khamutouskaya.truckdispatch.algorithm.assignment;

import pl.khamutouskaya.truckdispatch.domain.TransportOrder;

public interface Criterion {

    String name();

    double rawValue(Candidate candidate, TransportOrder order);

    boolean higherIsBetter();
}
