package pl.khamutouskaya.truckdispatch.algorithm.assignment;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

class AhpWeightsTest {

    private static final double H = 1.0 / 2;
    private static final double T = 1.0 / 3;

    static final double[][] CARRIER_PRIORITIES = {
            {1, 1, 2, 2, 2},
            {1, 1, 3, 2, 2},
            {H, T, 1, 1, 1},
            {H, H, 1, 1, 1},
            {H, H, 1, 1, 1}};

    @Test
    void perfectlyConsistentMatrixGivesBackTheRatiosAndZeroInconsistency() {
        double[] w = {0.4, 0.2, 0.2, 0.1, 0.1};
        double[][] matrix = new double[5][5];
        for (int i = 0; i < 5; i++) {
            for (int j = 0; j < 5; j++) {
                matrix[i][j] = w[i] / w[j];
            }
        }

        AhpWeights.Result result = AhpWeights.compute(matrix);

        for (int i = 0; i < 5; i++) {
            assertThat(result.weights()[i]).isCloseTo(w[i], within(1e-9));
        }
        assertThat(result.lambdaMax()).isCloseTo(5.0, within(1e-9));
        assertThat(result.consistencyRatio()).isCloseTo(0.0, within(1e-9));
    }

    @Test
    void carrierPrioritiesGiveWeightsCloseToTheDefaultsAndAreConsistent() {
        AhpWeights.Result result = AhpWeights.compute(CARRIER_PRIORITIES);

        assertThat(result.weights()).containsExactly(new double[]{0.281, 0.307, 0.130, 0.141, 0.141}, within(0.001));
        assertThat(result.consistencyRatio()).isCloseTo(0.004, within(0.001));
        assertThat(result.isConsistent()).isTrue();
        double[] defaults = {DefaultCriteria.K1_WEIGHT, DefaultCriteria.K2_WEIGHT, DefaultCriteria.K3_WEIGHT,
                DefaultCriteria.K4_WEIGHT, DefaultCriteria.K5_WEIGHT};
        for (int i = 0; i < 5; i++) {
            assertThat(Math.abs(result.weights()[i] - defaults[i])).isLessThanOrEqualTo(0.035);
        }
    }

    @Test
    void contradictoryJudgementsAreDetected() {
        double[][] cycle = {
                {1, 9, 1.0 / 9},
                {1.0 / 9, 1, 9},
                {9, 1.0 / 9, 1}};

        AhpWeights.Result result = AhpWeights.compute(cycle);

        assertThat(result.isConsistent()).isFalse();
        assertThat(result.consistencyRatio()).isGreaterThan(AhpWeights.MAX_CONSISTENCY_RATIO);
    }

    @Test
    void rejectsMatricesThatAreNotProperComparisons() {
        assertThatThrownBy(() -> AhpWeights.compute(new double[][]{{1, 2}, {2, 1}}))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("reciprocal");
        assertThatThrownBy(() -> AhpWeights.compute(new double[][]{{1, 2, 3}, {0.5, 1, 1}}))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("square");
        assertThatThrownBy(() -> AhpWeights.compute(new double[][]{{1, -1}, {-1, 1}}))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("positive");
    }
}
