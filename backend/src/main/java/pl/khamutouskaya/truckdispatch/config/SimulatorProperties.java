package pl.khamutouskaya.truckdispatch.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "simulator")
public record SimulatorProperties(
        boolean enabled,
        long tickMs,
        double speedup,
        long seed,
        double noise,
        List<Congestion> congestion
) {
    public SimulatorProperties {
        if (tickMs <= 0 || speedup <= 0) {
            throw new IllegalArgumentException("simulator.tick-ms and simulator.speedup must be positive");
        }
        congestion = congestion == null ? List.of() : List.copyOf(congestion);
    }

    public record Congestion(String from, String to, double factor) {
    }

    public double stepMin() {
        return tickMs / 60_000.0 * speedup;
    }
}
