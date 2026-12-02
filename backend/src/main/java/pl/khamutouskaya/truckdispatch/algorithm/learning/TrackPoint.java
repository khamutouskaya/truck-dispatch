package pl.khamutouskaya.truckdispatch.algorithm.learning;

import pl.khamutouskaya.truckdispatch.algorithm.simulation.GeoPoint;

public record TrackPoint(GeoPoint position, double tMin) {
}
