// linearSearchRule.js

module.exports = {
    name: "Linear Search",

    detect(code) {

        // ----------------------------------------------------
        // Basic validation
        // ----------------------------------------------------

        if (
            typeof code !== "string" ||
            !code.trim()
        ) {
            return false;
        }

        // ----------------------------------------------------
        // Multiple loops should be handled by nested-loop
        // or problem-specific rules.
        // ----------------------------------------------------

        const loopMatches =
            code.match(
                /\b(?:for|while)\s*\(/g
            ) || [];

        if (loopMatches.length > 1) {
            return false;
        }

        // ----------------------------------------------------
        // Hash-based lookup is NOT linear search.
        // ----------------------------------------------------

        const hasHashStructure =
            /\b(?:unordered_map|unordered_set|map|set)\b/
                .test(code);

        if (hasHashStructure) {
            return false;
        }

        // ----------------------------------------------------
        // Binary search is NOT linear search.
        // ----------------------------------------------------

        const hasBinarySearch =
            /\b(?:low|left)\b/.test(code) &&
            /\b(?:high|right)\b/.test(code) &&
            /\b(?:mid|middle)\b/.test(code);

        if (hasBinarySearch) {
            return false;
        }

        // ----------------------------------------------------
        // Two Sum pair comparison
        //
        // nums[i] + nums[j] == target
        // ----------------------------------------------------

        const hasTwoSumPattern =
            /\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]\s*\+\s*[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]\s*(?:==|!=)\s*/.test(
                code
            );

        if (hasTwoSumPattern) {
            return false;
        }

        // ----------------------------------------------------
        // Generic pair comparison
        //
        // nums[i] == nums[j]
        // arr[i] != arr[j]
        // etc.
        // ----------------------------------------------------

        const hasPairComparison =
            /\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]\s*(?:==|!=|<|>|<=|>=)\s*[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]/.test(
                code
            );

        if (hasPairComparison) {
            return false;
        }

        // ----------------------------------------------------
        // Complement lookup
        //
        // target - nums[i]
        // complement = target - nums[i]
        // ----------------------------------------------------

        const hasComplement =
            /\bcomplement\b/i.test(code) ||
            /\btarget\s*-\s*[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]/.test(
                code
            );

        if (hasComplement) {
            return false;
        }

        // ----------------------------------------------------
        // Need at least one loop
        // ----------------------------------------------------

        const hasLoop =
            /\b(?:for|while)\s*\(/.test(code);

        if (!hasLoop) {
            return false;
        }

        // ----------------------------------------------------
        // Need an indexed array access
        // ----------------------------------------------------

        const hasArrayAccess =
            /\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]/.test(
                code
            );

        if (!hasArrayAccess) {
            return false;
        }

        // ----------------------------------------------------
        // Need a comparison
        // ----------------------------------------------------

        const hasComparison =
            /(?:==|!=|<=|>=|<|>)/.test(code);

        if (!hasComparison) {
            return false;
        }

        // ----------------------------------------------------
        // Linear search detected
        // ----------------------------------------------------

        return true;
    },

    result() {
        return {
            pattern: "Linear Search",

            timeComplexity:
                "O(n)",

            spaceComplexity:
                "O(1)",

            recommendation:
                "Use a hash-based lookup when repeated membership checks are required.",

            explanation:
                "The algorithm scans the input sequentially to locate a required value.",

            optimizedComplexity:
                "O(n) average",

            optimizedCode:
                null,
        };
    },
};

// Detect repeated sequential searches inside loops.
// Container member lookups such as seen.find()
// are not treated as std::find().

function detectRepeatedLinearSearch(code) {
    if (typeof code !== "string" || !code.trim()) {
        return false;
    }

    const lines = code.split("\n");

    let braceDepth = 0;
    let activeLoops = [];
    let pendingLoop = null;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i]
            .replace(/\/\/.*$/, "")
            .trim();

        // Detect loop declaration
        if (/\b(?:for|while)\s*\(/.test(line)) {
            pendingLoop = {
                startLine: i + 1,
                depth: braceDepth + 1,
            };
        }

        // Detect standalone find() or std::find().
        // Excludes seen.find(), map.find(), etc.
        const hasLinearSearch =
            /(?:^|[^\w.:>])(?:std\s*::\s*)?find(?:_if|_if_not)?\s*\(/
                .test(line);

        if (
            hasLinearSearch &&
            (activeLoops.length > 0 || pendingLoop)
        ) {
            return {
                startLine:
                    activeLoops.length > 0
                        ? activeLoops[activeLoops.length - 1].startLine
                        : pendingLoop.startLine,

                endLine: i + 1,
            };
        }

        for (const char of line) {
            if (char === "{") {
                braceDepth++;

                if (pendingLoop) {
                    activeLoops.push(pendingLoop);
                    pendingLoop = null;
                }
            }

            if (char === "}") {
                braceDepth = Math.max(0, braceDepth - 1);

                activeLoops = activeLoops.filter(
                    (loop) => loop.depth <= braceDepth
                );
            }
        }

        if (pendingLoop && line.endsWith(";")) {
            pendingLoop = null;
        }
    }

    return false;
}

module.exports.detectRepeatedLinearSearch =
    detectRepeatedLinearSearch;