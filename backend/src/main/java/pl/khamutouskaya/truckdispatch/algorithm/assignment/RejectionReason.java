package pl.khamutouskaya.truckdispatch.algorithm.assignment;

public enum RejectionReason {

    NO_VEHICLE,
    NO_LOCATION,

    TYPE,
    CAPACITY,
    TOO_FAR,

    NO_ROUTE,

    LATE_LOADING,
    LATE_DELIVERY,
    WEEKLY_LIMIT,
    FORTNIGHT_LIMIT
}
