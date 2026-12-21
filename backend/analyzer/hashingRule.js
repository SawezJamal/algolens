function detectHashingOptimization(code, problem = null) {
    if (!code || typeof code !== "string") {
        return null;
    }

    const lines = code.split("\n");

    const problemText = [
        problem?.title || "",
        problem?.description || "",
        ...(problem?.categories || []),
    ]
        .join(" ")
        .toLowerCase();

    const findings = [];

    // =========================================================
    // HASHING ALREADY PRESENT
    // =========================================================

    const hasHashMap =
        /\b(?:unordered_map|map)\s*</.test(code);

    const hasHashSet =
        /\b(?:unordered_set|set)\s*</.test(code);

    const hasHashing =
        hasHashMap || hasHashSet;

    // =========================================================
    // PROBLEM TYPES
    // =========================================================

    const duplicateProblem =
        /\b(?:duplicate|duplicates|unique|repeated)\b/i.test(
            problemText
        );

    const frequencyProblem =
        /\b(?:frequency|frequencies|count occurrence|anagram|character count)\b/i.test(
            problemText
        );

    const pairProblem =
        /\b(?:two sum|pair sum|target sum|complement)\b/i.test(
            problemText
        );

    const hashingProblem =
        /\b(?:hash|hashing|lookup|frequency|duplicate|two sum|anagram)\b/i.test(
            problemText
        );

    // =========================================================
    // LOOP STRUCTURE
    // =========================================================

    const loopCount =
        (
            code.match(/\b(?:for|while)\s*\(/g) || []
        ).length;

    const nestedLoops =
        /\bfor\s*\([^)]*\)[\s\S]{0,700}\b(?:for|while)\s*\([^)]*\)/.test(
            code
        );

    // =========================================================
    // ARRAY COMPARISON
    // =========================================================

    const hasPairComparison =
        /\b\w+\s*\[[^]]+\]\s*==\s*\w+\s*\[[^]]+\]/.test(
            code
        );

    // =========================================================
    // DUPLICATE DETECTION
    // =========================================================

    if (
        duplicateProblem &&
        nestedLoops &&
        hasPairComparison &&
        !hasHashSet
    ) {
        findings.push({
            type: "hashing",
            pattern: "Hash set opportunity",
            message:
                "The code detects duplicates through nested comparisons. An unordered_set can provide expected O(1) membership checks and reduce the overall solution from O(n²) to expected O(n).",
            currentComplexity: "O(n²)",
            optimizedComplexity: "Expected O(n)",
        });
    }

    // =========================================================
    // FREQUENCY COUNTING
    // =========================================================

    const hasRepeatedCounting =
        nestedLoops ||
        loopCount >= 2;

    if (
        frequencyProblem &&
        hasRepeatedCounting &&
        !hasHashMap
    ) {
        findings.push({
            type: "hashing",
            pattern: "Frequency map opportunity",
            message:
                "The code appears to repeatedly count occurrences. An unordered_map can store frequencies during a single traversal.",
            currentComplexity: "Potentially O(n²)",
            optimizedComplexity: "Expected O(n)",
        });
    }

    // =========================================================
    // TWO SUM / COMPLEMENT LOOKUP
    // =========================================================

    const hasTargetComparison =
        /\btarget\b/i.test(code) &&
        (
            /\b==\b/.test(code) ||
            /\btarget\s*-\s*/i.test(code)
        );

    if (
        pairProblem &&
        nestedLoops &&
        hasTargetComparison &&
        !hasHashMap
    ) {
        findings.push({
            type: "hashing",
            pattern: "Complement lookup opportunity",
            message:
                "The pair-search logic uses nested traversal. Store previously seen values in a hash map/set to perform complement lookups in expected O(1).",
            currentComplexity: "O(n²)",
            optimizedComplexity: "Expected O(n)",
        });
    }

    // =========================================================
    // GENERIC REPEATED LOOKUP
    // =========================================================

    if (
        hashingProblem &&
        loopCount >= 2 &&
        nestedLoops &&
        !hasHashMap &&
        !hasHashSet &&
        !findings.length
    ) {
        findings.push({
            type: "hashing",
            pattern: "Hash lookup opportunity",
            message:
                "The code performs repeated lookup/comparison work. A hash-based data structure may reduce repeated searches.",
            currentComplexity: "Potentially O(n²)",
            optimizedComplexity: "Often expected O(n)",
        });
    }

    // =========================================================
    // ALREADY OPTIMIZED
    // =========================================================

    if (hasHashing) {
        return null;
    }

    if (findings.length === 0) {
        return null;
    }

    // =========================================================
    // LINE RANGE
    // =========================================================

    let startLine = null;
    let endLine = null;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        if (
            /\b(?:for|while)\s*\(/.test(line) ||
            /\[[^]]+\]/.test(line)
        ) {
            if (startLine === null) {
                startLine = i + 1;
            }

            endLine = i + 1;
        }
    }

    return {
        startLine: startLine || 1,
        endLine: endLine || lines.length,
        findings,
    };
}

module.exports = {
    detectHashingOptimization,
};