package pl.khamutouskaya.truckdispatch.algorithm.assignment;

import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@Tag("experiment")
class AhpExperimentTest {

    private static final String[] CRITERIA = {"K1 km do załadunku", "K2 czas do załadunku", "K3 zapas jazdy",
            "K4 przerwy i odpoczynki", "K5 wykorzystanie ładowności"};
    private static final double[] DEFAULTS = {DefaultCriteria.K1_WEIGHT, DefaultCriteria.K2_WEIGHT,
            DefaultCriteria.K3_WEIGHT, DefaultCriteria.K4_WEIGHT, DefaultCriteria.K5_WEIGHT};
    private static final double H = 1.0 / 2;
    private static final double T = 1.0 / 3;

    @Test
    void weightsFromCarrierPriorities() throws IOException {
        Map<String, double[][]> variants = new LinkedHashMap<>();
        variants.put("priorytety przewoźnika (przyjęte)", AhpWeightsTest.CARRIER_PRIORITIES);
        variants.put("K2 wyraźnie ważniejsze od K1", new double[][]{
                {1, H, 2, 2, 2}, {2, 1, 3, 2, 2}, {H, T, 1, 1, 1}, {H, H, 1, 1, 1}, {H, H, 1, 1, 1}});
        variants.put("K3 ważniejsze od K4 i K5", new double[][]{
                {1, 1, 2, 2, 2}, {1, 1, 3, 2, 2}, {H, T, 1, 2, 2}, {H, H, H, 1, 1}, {H, H, H, 1, 1}});
        variants.put("wszystkie kryteria równie ważne", new double[][]{
                {1, 1, 1, 1, 1}, {1, 1, 1, 1, 1}, {1, 1, 1, 1, 1}, {1, 1, 1, 1, 1}, {1, 1, 1, 1, 1}});

        StringBuilder matrixCsv = new StringBuilder("kryterium");
        for (String criterion : CRITERIA) {
            matrixCsv.append(',').append(criterion);
        }
        matrixCsv.append('\n');
        double[][] accepted = AhpWeightsTest.CARRIER_PRIORITIES;
        for (int i = 0; i < CRITERIA.length; i++) {
            matrixCsv.append(CRITERIA[i]);
            for (double value : accepted[i]) {
                matrixCsv.append(',').append(fraction(value));
            }
            matrixCsv.append('\n');
        }

        StringBuilder weightsCsv = new StringBuilder("wariant,K1,K2,K3,K4,K5,lambda_max,CI,CR,spojna\n");
        weightsCsv.append(String.format(Locale.ROOT, "wagi domyślne systemu,%.3f,%.3f,%.3f,%.3f,%.3f,,,,%n",
                DEFAULTS[0], DEFAULTS[1], DEFAULTS[2], DEFAULTS[3], DEFAULTS[4]));
        StringBuilder table = new StringBuilder(String.format(Locale.ROOT,
                "%n=== AHP: wagi z porównań parami ===%n%-36s %6s %6s %6s %6s %6s %8s%n",
                "wariant", "K1", "K2", "K3", "K4", "K5", "CR"));
        table.append(String.format(Locale.ROOT, "%-36s %6.3f %6.3f %6.3f %6.3f %6.3f%n", "wagi domyślne systemu",
                DEFAULTS[0], DEFAULTS[1], DEFAULTS[2], DEFAULTS[3], DEFAULTS[4]));

        for (Map.Entry<String, double[][]> variant : variants.entrySet()) {
            AhpWeights.Result result = AhpWeights.compute(variant.getValue());
            double[] w = result.weights();
            assertThat(result.isConsistent()).as(variant.getKey()).isTrue();
            weightsCsv.append(String.format(Locale.ROOT, "%s,%.3f,%.3f,%.3f,%.3f,%.3f,%.4f,%.4f,%.4f,%s%n",
                    variant.getKey(), w[0], w[1], w[2], w[3], w[4], result.lambdaMax(), result.consistencyIndex(),
                    result.consistencyRatio(), result.isConsistent() ? "tak" : "nie"));
            table.append(String.format(Locale.ROOT, "%-36s %6.3f %6.3f %6.3f %6.3f %6.3f %8.4f%n",
                    variant.getKey(), w[0], w[1], w[2], w[3], w[4], result.consistencyRatio()));
        }
        System.out.println(table);

        Path dir = Path.of(System.getProperty("experiments.results.dir", "../experiments/results"));
        Files.createDirectories(dir);
        Files.writeString(dir.resolve("ahp-matrix.csv"), matrixCsv.toString(), StandardCharsets.UTF_8);
        Files.writeString(dir.resolve("ahp-weights.csv"), weightsCsv.toString(), StandardCharsets.UTF_8);
    }

    private static String fraction(double value) {
        if (value >= 1) {
            return String.format(Locale.ROOT, "%.0f", value);
        }
        return String.format(Locale.ROOT, "1/%.0f", 1 / value);
    }
}
