// nestedLoopRule.js

// ==========================================================
// Detect Nested Loop Patterns
// ==========================================================

function detectNestedLoop(code) {
    if (typeof code !== "string" || !code.trim()) {
        return null;
    }

    const lines = code.split(/\r?\n/);

    // ------------------------------------------------------
    // Find loop lines
    // ------------------------------------------------------

    const loopLines = [];

    for (let i = 0; i < lines.length; i++) {
        const trimmed = lines[i].trim();

        const isLoop =
            /^(?:for|while)\s*\(/.test(trimmed);

        if (isLoop) {
            loopLines.push(i);
        }
    }

    // Need at least two loops for nested-loop detection
    if (loopLines.length < 2) {
        return null;
    }

    // ------------------------------------------------------
    // Determine the nested-loop range
    // ------------------------------------------------------

    /*
     * The first loop is considered the outer loop.
     * The second loop is the nested loop.
     *
     * startLine = line where the nested loop begins
     *
     * endLine = closing line of the outer loop
     */

    const outerLoopLine = loopLines[0];
    const nestedLoopLine = loopLines[1];

    const startLine = nestedLoopLine + 1;

    let endLine = lines.length;

    /*
     * Find the closing brace corresponding to the outer loop.
     *
     * We calculate brace depth starting from the outer loop.
     */

    let braceDepth = 0;
    let foundOpeningBrace = false;

    for (
        let i = outerLoopLine;
        i < lines.length;
        i++
    ) {
        const line = lines[i];

        const openingBraces =
            (line.match(/{/g) || []).length;

        const closingBraces =
            (line.match(/}/g) || []).length;

        if (openingBraces > 0) {
            foundOpeningBrace = true;
        }

        braceDepth +=
            openingBraces - closingBraces;

        /*
         * Once we have encountered the outer loop's
         * opening brace, depth returning to zero means
         * the outer loop has ended.
         */

        if (
            foundOpeningBrace &&
            braceDepth <= 0
        ) {
            endLine = i + 1;
            break;
        }
    }

    /*
     * Compact one-line code such as:
     *
     * for (...) { for (...) { ... } }
     *
     * will naturally produce:
     *
     * startLine = 1
     * endLine   = 1
     */

    // ======================================================
// TWO SUM
// ======================================================

const hasTwoIndexedValues =
    /\b[A-Za-z_][A-Za-z0-9_]*\s*\[\s*[A-Za-z_][A-Za-z0-9_]*\s*\]\s*\+\s*[A-Za-z_][A-Za-z0-9_]*\s*\[\s*[A-Za-z_][A-Za-z0-9_]*\s*\]/.test(
        code
    );

const hasEqualityComparison =
    /(?:==|!=)/.test(code);

const hasTarget =
    /\btarget\b/i.test(code);

const hasTwoSumExpression =
    hasTwoIndexedValues &&
    hasEqualityComparison &&
    hasTarget;

if (hasTwoSumExpression) {
    return {
        type: "two-sum",

        startLine,

        endLine,
    };
}
    // ======================================================
    // DUPLICATE DETECTION
    // ======================================================

    const hasDuplicatePair =
        /\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]\s*==\s*\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]/.test(
            code
        );

    if (hasDuplicatePair) {
        return {
            type: "duplicate-detection",
            startLine,
            endLine,
        };
    }

    // ======================================================
    // GENERIC NESTED LOOP
    // ======================================================

    return {
        type: "nested-loop",
        startLine,
        endLine,
    };
}


// ==========================================================
// EXPORT
// ==========================================================

module.exports = {
    detectNestedLoop,
};