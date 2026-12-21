function normalizeComplexity(complexity) {
    if (!complexity) {
        return "";
    }

    return complexity
        .toLowerCase()
        .replace(/\s+/g, "")
        .trim();
}

function analyzeAgainstProblem(code, problem, findings = []) {
    if (!problem) {
        return null;
    }

    const profile = problem.algorithmProfile;

    if (!profile) {
        return null;
    }

    const result = {
        problemId: problem.slug,
        problemTitle: problem.title,

        categories: problem.categories || [],

        expectedApproach:
            profile.optimalApproach || "",

        expectedTimeComplexity:
            profile.optimalTimeComplexity || "",

        expectedSpaceComplexity:
            profile.optimalSpaceComplexity || "",

        detectedApproach: null,

        detectedTimeComplexity: null,

        detectedSpaceComplexity: null,

        status: "unknown",

        optimizationGap: null,
    };

    /*
     * ------------------------------------------------------
     * Use the primary analyzer finding
     * ------------------------------------------------------
     */

    if (findings.length > 0) {
        const primary = findings[0];

        result.detectedApproach =
            primary.pattern || null;

        result.detectedTimeComplexity =
            primary.timeComplexity || null;

        result.detectedSpaceComplexity =
            primary.spaceComplexity || null;
    }

    /*
     * ------------------------------------------------------
     * No finding means the analyzer may have recognized
     * an efficient implementation.
     * ------------------------------------------------------
     */

    if (!result.detectedApproach) {
        result.detectedApproach =
            "No inefficient pattern detected";
    }

    /*
     * ------------------------------------------------------
     * Compare complexity
     * ------------------------------------------------------
     */

    const expectedTime =
        normalizeComplexity(
            result.expectedTimeComplexity
        );

    const detectedTime =
        normalizeComplexity(
            result.detectedTimeComplexity
        );

    if (
        expectedTime &&
        detectedTime &&
        expectedTime === detectedTime
    ) {
        result.status = "optimal";
    } else if (
        expectedTime &&
        detectedTime
    ) {
        result.status = "suboptimal";

        result.optimizationGap = {
            expected:
                result.expectedTimeComplexity,

            detected:
                result.detectedTimeComplexity,
        };
    } else {
        result.status = "unknown";
    }

    /*
     * ------------------------------------------------------
     * Compare detected approach with optimal approach
     * ------------------------------------------------------
     */

    if (
        result.expectedApproach &&
        result.detectedApproach
    ) {
        const expected =
            result.expectedApproach.toLowerCase();

        const detected =
            result.detectedApproach.toLowerCase();

        if (
            detected.includes(expected) ||
            expected.includes(detected)
        ) {
            result.status = "optimal";
        }
    }

    return result;
}

module.exports = {
    analyzeAgainstProblem,
};