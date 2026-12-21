// featureExtractor.js

// ==========================================================
// FEATURE NAMES
// MUST MATCH the Python training script EXACTLY
// ==========================================================

const FEATURE_NAMES = [
    // Code features
    "loopCount",
    "nestedLoops",
    "hasHashMap",
    "hasHashSet",
    "hasSorting",
    "hasBinarySearch",
    "arrayAccesses",
    "returnVector",

    "hasLinearSearch",
    "hasRecursion",
    "hasMemoization",
    "hasDPArray",

    "hasTwoPointers",
    "hasSlidingWindow",
    "hasPrefixSum",

    "hasHeap",

    "hasGraphTraversal",
    "hasDFS",
    "hasBFS",

    "hasBacktracking",

    "hasSortingInsideLoop",
    "hasRepeatedTraversal",
    "hasLoopInvariantCandidate",

    "hasQuadraticSignal",
    "hasLinearStructure",

    "vectorDeclarations",
    "arraySizeCalls",

    // Problem context
    "problemHashing",
    "problemBinarySearch",
    "problemSorting",
    "problemDynamicProgramming",
    "problemTwoPointer",
    "problemSlidingWindow",
    "problemHeap",
    "problemGraph",
    "problemBacktracking",
    "problemDuplicateDetection",
    "problemSearch",

    // Additional signals
    "hasFrequencyMap",
    "hasPairComparison",
    "hasExplicitHashing",
    "hasComplementLookup",
    "hasDuplicateComparison",
    "hasSortThenSearch",
    "hasIndexTracking",
    "hasSinglePassAggregation",
];


// ==========================================================
// HELPERS
// ==========================================================

function countMatches(code, regex) {
    return (code.match(regex) || []).length;
}

function hasMatch(code, regex) {
    return regex.test(code);
}


// ==========================================================
// LOOP DETECTION
// ==========================================================

function countLoops(code) {
    return countMatches(
        code,
        /\b(?:for|while)\s*\(/g
    );
}


// ----------------------------------------------------------
// Detect genuinely nested loops
// ----------------------------------------------------------

function detectNestedLoops(code) {
    const loopMatches = [
        ...code.matchAll(/\b(?:for|while)\s*\(/g)
    ];

    if (loopMatches.length < 2) {
        return 0;
    }

    let maxDepth = 0;
    let currentDepth = 0;

    const tokens = code.match(
        /\b(?:for|while)\s*\(|\{|\}/g
    ) || [];

    for (const token of tokens) {
        if (token === "{") {
            currentDepth++;
        } else if (token === "}") {
            currentDepth = Math.max(0, currentDepth - 1);
        } else if (/\b(?:for|while)\s*\(/.test(token)) {
            // A loop appearing while another loop block is active
            // indicates nesting.
            if (currentDepth > 0) {
                maxDepth = Math.max(maxDepth, 2);
            }
        }
    }

    return maxDepth >= 2 ? 1 : 0;
}


// ==========================================================
// HASHING
// ==========================================================

function detectHashMap(code) {
    return hasMatch(
        code,
        /\b(?:unordered_map|unordered_multimap|map|multimap)\s*</
    ) ? 1 : 0;
}

function detectHashSet(code) {
    return hasMatch(
        code,
        /\b(?:unordered_set|unordered_multiset|set|multiset)\s*</
    ) ? 1 : 0;
}

function detectExplicitHashing(code) {
    return (
        detectHashMap(code) ||
        detectHashSet(code)
    ) ? 1 : 0;
}

function detectFrequencyMap(code) {
    return (
        hasMatch(
            code,
            /\b(?:freq|frequency|count|counts|frequencyMap|freqMap)\b/i
        ) &&
        detectHashMap(code)
    ) ? 1 : 0;
}

function detectComplementLookup(code) {
    return (
        hasMatch(
            code,
            /\bcomplement\b/i
        ) ||
        hasMatch(
            code,
            /\btarget\s*-\s*[A-Za-z_][A-Za-z0-9_]*/
        )
    ) ? 1 : 0;
}


// ==========================================================
// SORTING / SEARCH
// ==========================================================

function detectSorting(code) {
    return hasMatch(
        code,
        /\b(?:sort|stable_sort)\s*\(/
    ) ? 1 : 0;
}

function detectBSTSearch(code) {
    const hasWhile =
        hasMatch(code, /\bwhile\s*\(/);

    const hasLeftTraversal =
        hasMatch(
            code,
            /\b(\w+)\s*=\s*\1\s*->\s*left\b/
        );

    const hasRightTraversal =
        hasMatch(
            code,
            /\b(\w+)\s*=\s*\1\s*->\s*right\b/
        );

    const hasNodeComparison =
        hasMatch(
            code,
            /\b\w+\s*->\s*val\s*(?:<=|>=|<|>)/
        ) ||
        hasMatch(
            code,
            /(?:<=|>=|<|>)\s*\w+\s*->\s*val\b/
        );

    const hasConditional =
        hasMatch(code, /\bif\s*\(/) &&
        hasMatch(code, /\belse\b/);

    return (
        hasWhile &&
        hasLeftTraversal &&
        hasRightTraversal &&
        hasNodeComparison &&
        hasConditional
    ) ? 1 : 0;
}
function detectBinarySearch(code) {

    // Recognize iterative BST-directed search
    if (detectBSTSearch(code)) {
        return 1;
    }

    // Existing array-based binary search detection
    const hasBounds =
        hasMatch(code, /\b(?:low|left)\b/) &&
        hasMatch(code, /\b(?:high|right)\b/) &&
        hasMatch(code, /\b(?:mid|middle)\b/);

    const hasWhile =
        hasMatch(
            code,
            /\bwhile\s*\(/
        );

    const hasMidCalculation =
        hasMatch(
            code,
            /\bmid(?:dle)?\b\s*=/
        ) ||
        hasMatch(
            code,
            /\b(?:low|left)\b\s*\+\s*(?:high|right)\b/
        );

    return (
        hasBounds &&
        hasWhile &&
        hasMidCalculation
    ) ? 1 : 0;
}


function detectLinearSearch(code) {
    const hasLoop =
        hasMatch(
            code,
            /\b(?:for|while)\s*\(/
        );

    const hasArrayComparison =
        hasMatch(
            code,
            /\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]\s*(?:==|!=|<=|>=|<|>)\s*[A-Za-z_][A-Za-z0-9_]*/
        ) ||
        hasMatch(
            code,
            /\b[A-Za-z_][A-Za-z0-9_]*\s*(?:==|!=|<=|>=|<|>)\s*[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]/
        );

    return (
        hasLoop &&
        hasArrayComparison &&
        !detectBinarySearch(code) &&
        !detectNestedLoops(code) &&
        !detectPairComparison(code) &&
        !detectHashMap(code) &&
        !detectHashSet(code)
    ) ? 1 : 0;
}


// ==========================================================
// ARRAY / VECTOR FEATURES
// ==========================================================

function countArrayAccesses(code) {
    return countMatches(
        code,
        /\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]/g
    );
}


function countVectorDeclarations(code) {
    return countMatches(
        code,
        /\bvector\s*</g
    );
}


function countArraySizeCalls(code) {
    return countMatches(
        code,
        /\b[A-Za-z_][A-Za-z0-9_]*\s*\.\s*size\s*\(\s*\)/g
    );
}


function detectReturnVector(code) {
    return hasMatch(
        code,
        /\b(?:std\s*::\s*)?vector\s*<[^>]+>\s+[A-Za-z_][A-Za-z0-9_]*\s*\(/
    ) ? 1 : 0;
}


// ==========================================================
// RECURSION / DP
// ==========================================================

function detectRecursion(code) {
    const functionNames = [];

    const functionRegex =
        /\b(?:int|long\s+long|double|float|bool|string|void|auto|vector\s*<[^>]+>)\s+([A-Za-z_][A-Za-z0-9_]*)\s*\([^)]*\)\s*\{/g;

    let match;

    while ((match = functionRegex.exec(code)) !== null) {
        functionNames.push(match[1]);
    }

    for (const name of functionNames) {
        const callRegex =
            new RegExp(
                `\\b${name}\\s*\\(`,
                "g"
            );

        const occurrences =
            countMatches(
                code,
                callRegex
            );

        // One occurrence is normally the function
        // declaration itself. More than one indicates
        // a call to the same function.
        if (occurrences > 1) {
            return 1;
        }
    }

    return 0;
}


function detectMemoization(code) {
    return (
        hasMatch(
            code,
            /\b(?:memo|dp|cache|memoization)\b/i
        ) &&
        (
            hasMatch(
                code,
                /\bvector\s*</
            ) ||
            hasMatch(
                code,
                /\bunordered_map\s*</
            ) ||
            hasMatch(
                code,
                /\bmap\s*</
            )
        )
    ) ? 1 : 0;
}


function detectDPArray(code) {
    return (
        hasMatch(
            code,
            /\b(?:dp|memo|table)\s*\[[^\]]+\]/
        ) ||
        hasMatch(
            code,
            /\bvector\s*<[^>]+>\s+dp\b/i
        )
    ) ? 1 : 0;
}


// ==========================================================
// TWO POINTER / SLIDING WINDOW
// ==========================================================

function detectTwoPointers(code) {

    // BST child traversal is not a two-pointer approach
    if (detectBSTSearch(code)) {
        return 0;
    }

    const hasLeft =
        hasMatch(
            code,
            /\b(?:left|l)\b/
        );

    const hasRight =
        hasMatch(
            code,
            /\b(?:right|r)\b/
        );

    const hasWhile =
        hasMatch(
            code,
            /\bwhile\s*\(/
        );

    return (
        hasLeft &&
        hasRight &&
        hasWhile
    ) ? 1 : 0;
}


function detectSlidingWindow(code) {
    const hasWindowName =
        hasMatch(
            code,
            /\b(?:window|left|right|windowSize)\b/i
        );

    const hasLoop =
        hasMatch(
            code,
            /\b(?:for|while)\s*\(/
        );

    const hasBoundaryMovement =
        hasMatch(
            code,
            /\bright\s*(?:\+\+|--|\+=|-=)/
        ) ||
        hasMatch(
            code,
            /\bleft\s*(?:\+\+|--|\+=|-=)/
        );

    return (
        hasWindowName &&
        hasLoop &&
        hasBoundaryMovement
    ) ? 1 : 0;
}


function detectPrefixSum(code) {
    return hasMatch(
        code,
        /\b(?:prefixSum|prefix_sum|prefix)\b/i
    ) ? 1 : 0;
}


// ==========================================================
// HEAP
// ==========================================================

function detectHeap(code) {
    return hasMatch(
        code,
        /\b(?:priority_queue|make_heap|push_heap|pop_heap)\b/
    ) ? 1 : 0;
}


// ==========================================================
// GRAPH
// ==========================================================

function detectGraphTraversal(code) {
    const graphKeywords =
        hasMatch(
            code,
            /\b(?:adj|adjacency|graph|edges|neighbors|neighbours)\b/i
        );

    const traversal =
        hasMatch(
            code,
            /\b(?:queue|stack)\b/
        ) ||
        detectRecursion(code);

    return (
        graphKeywords &&
        traversal
    ) ? 1 : 0;
}


function detectDFS(code) {
    return (
        hasMatch(
            code,
            /\bdfs\b/i
        ) ||
        (
            detectRecursion(code) &&
            hasMatch(
                code,
                /\b(?:adj|graph|neighbors|neighbours)\b/i
            )
        )
    ) ? 1 : 0;
}


function detectBFS(code) {
    return (
        hasMatch(
            code,
            /\bbfs\b/i
        ) ||
        (
            hasMatch(
                code,
                /\bqueue\b/
            ) &&
            hasMatch(
                code,
                /\b(?:adj|graph|neighbors|neighbours)\b/i
            )
        )
    ) ? 1 : 0;
}


// ==========================================================
// BACKTRACKING
// ==========================================================

function detectBacktracking(code) {
    const recursion =
        detectRecursion(code);

    const backtrackingKeywords =
        hasMatch(
            code,
            /\b(?:backtrack|choose|unchoose|undo|path)\b/i
        );

    return (
        recursion &&
        backtrackingKeywords
    ) ? 1 : 0;
}


// ==========================================================
// LOOP / COMPLEXITY SIGNALS
// ==========================================================

function detectSortingInsideLoop(code) {
    const hasSort =
        detectSorting(code);

    const hasLoop =
        countLoops(code) > 0;

    return (
        hasSort &&
        hasLoop
    ) ? 1 : 0;
}


function detectRepeatedTraversal(code) {
    const loops =
        countLoops(code);

    const arrayAccesses =
        countArrayAccesses(code);

    return (
        loops >= 2 &&
        arrayAccesses >= 4
    ) ? 1 : 0;
}


// ----------------------------------------------------------
// FIX #1
// Correct loop-invariant detection.
// The previous regex was corrupted around ".size()"
// ----------------------------------------------------------

function detectLoopInvariantCandidate(code) {
    /*
     * Only flag computations that are genuinely likely to be
     * invariant, rather than treating every .size() call as one.
     */

    const hasSizeCall =
        /\b[A-Za-z_][A-Za-z0-9_]*\s*\.\s*size\s*\(\s*\)/.test(code);

    const hasLoop =
        countLoops(code) > 0;

    const hasConstantExpression =
        /\b(?:const|constexpr)\b/.test(code);

    return (
        hasLoop &&
        (
            hasConstantExpression
        )
    ) ? 1 : 0;
}


function detectQuadraticSignal(code) {
    const nested =
        detectNestedLoops(code);

    const repeated =
        detectRepeatedTraversal(code);

    return (
        nested ||
        repeated
    ) ? 1 : 0;
}


function detectLinearStructure(code) {
    const loops =
        countLoops(code);

    const nested =
        detectNestedLoops(code);

    return (
        loops === 1 &&
        !nested
    ) ? 1 : 0;
}


// ==========================================================
// COMPARISON / DUPLICATE SIGNALS
// ==========================================================


function detectSortThenSearch(code) {
    return (
        detectSorting(code) &&
        detectLinearSearch(code)
    ) ? 1 : 0;
}

function detectPairComparison(code) {
    const directComparison =
        /\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]\s*(?:==|!=|<|>|<=|>=)\s*\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]/;

    const indexedExpression =
        /\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]\s*(?:\+|-|\*|\/)\s*\b[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]/;

    return (
        directComparison.test(code) ||
        (
            indexedExpression.test(code) &&
            /==|!=|<|>|<=|>=/.test(code)
        )
    ) ? 1 : 0;
}

function detectDuplicateComparison(code) {
    return (
        detectPairComparison(code) &&
        detectNestedLoops(code)
    ) ? 1 : 0;
}
// ----------------------------------------------------------
// FIX #2
// Correct index-tracking regex.
// The previous version contained an invalid/corrupted
// character-class expression.
// ----------------------------------------------------------

function detectIndexTracking(code) {
    const hasIndexVariable =
        hasMatch(
            code,
            /\b(?:index|idx|i|j)\b/
        );

    const hasReturn =
        hasMatch(
            code,
            /\breturn\s*\{/
        );

    const hasIndexedAssignment =
        hasMatch(
            code,
            /\[[^\]]+\]\s*=/
        );

    return (
        hasIndexVariable &&
        (
            hasReturn ||
            hasIndexedAssignment
        )
    ) ? 1 : 0;
}


function detectSinglePassAggregation(code) {
    const hasLoop =
        countLoops(code) === 1;

    const aggregation =
        hasMatch(
            code,
            /\b(?:sum|total|count|max|min|maximum|minimum)\b/i
        );

    return (
        hasLoop &&
        aggregation
    ) ? 1 : 0;
}


// ==========================================================
// PROBLEM CONTEXT
// ==========================================================
function detectProblemContext(code, problemContext = null) {
    let problemText = "";

    // Problem object from MongoDB
    if (
        problemContext &&
        typeof problemContext === "object"
    ) {
        problemText = [
            problemContext.title || "",
            problemContext.slug || "",
            problemContext.description || "",
            ...(problemContext.categories || []),
            ...(problemContext.tags || []),
        ].join(" ");
    }

    // String fallback
    else if (typeof problemContext === "string") {
        problemText = problemContext;
    }

    const text =
        `${problemText}\n${code}`.toLowerCase();

    return {

        problemHashing:
            /hash|frequency|duplicate|two sum|lookup|map|set/.test(text)
                ? 1
                : 0,

        problemBinarySearch:
            /binary search|sorted array|sorted|search in sorted/.test(text)
                ? 1
                : 0,

        problemSorting:
    /\b(?:sort|sorting|sortarray)\b/.test(text)
        ? 1
        : 0,

        problemDynamicProgramming:
            /\bdp\b|dynamic programming|memoization|memoized|subproblem/.test(text)
                ? 1
                : 0,

        problemTwoPointer:
            /two pointer|two-pointer/.test(text)
                ? 1
                : 0,

        problemSlidingWindow:
            /sliding window|window/.test(text)
                ? 1
                : 0,

        problemHeap:
            /heap|priority queue|priority_queue|k largest|k smallest/.test(text)
                ? 1
                : 0,

        problemGraph:
            /graph|tree|bfs|dfs|adjacency|vertex|vertices|edge/.test(text)
                ? 1
                : 0,

        problemBacktracking:
            /backtracking|backtrack|permutation|combination|subset/.test(text)
                ? 1
                : 0,

        problemDuplicateDetection:
            /duplicate|duplicates|unique|repeated element/.test(text)
                ? 1
                : 0,

        problemSearch:
            /search|find|lookup|target/.test(text)
                ? 1
                : 0,
    };
}


// ==========================================================
// MAIN FEATURE EXTRACTION
// ==========================================================

function extractFeatures(
    code,
    problemContext = ""
) {
    if (
        typeof code !== "string" ||
        !code.trim()
    ) {
        throw new Error(
            "Code must be a non-empty string."
        );
    }

    const problem =
        detectProblemContext(
            code,
            problemContext
        );

    const features = [

        // ==================================================
        // Code features
        // ==================================================

        countLoops(code),

        detectNestedLoops(code),

        detectHashMap(code),

        detectHashSet(code),

        detectSorting(code),

        detectBinarySearch(code),

        countArrayAccesses(code),

        detectReturnVector(code),

        detectLinearSearch(code),

        detectRecursion(code),

        detectMemoization(code),

        detectDPArray(code),

        detectTwoPointers(code),

        detectSlidingWindow(code),

        detectPrefixSum(code),

        detectHeap(code),

        detectGraphTraversal(code),

        detectDFS(code),

        detectBFS(code),

        detectBacktracking(code),

        detectSortingInsideLoop(code),

        detectRepeatedTraversal(code),

        detectLoopInvariantCandidate(code),

        detectQuadraticSignal(code),

        detectLinearStructure(code),

        countVectorDeclarations(code),

        countArraySizeCalls(code),

        // ==================================================
        // Problem context
        // ==================================================

        problem.problemHashing,

        problem.problemBinarySearch,

        problem.problemSorting,

        problem.problemDynamicProgramming,

        problem.problemTwoPointer,

        problem.problemSlidingWindow,

        problem.problemHeap,

        problem.problemGraph,

        problem.problemBacktracking,

        problem.problemDuplicateDetection,

        problem.problemSearch,

        // ==================================================
        // Additional signals
        // ==================================================

        detectFrequencyMap(code),

        detectPairComparison(code),

        detectExplicitHashing(code),

        detectComplementLookup(code),

        detectDuplicateComparison(code),

        detectSortThenSearch(code),

        detectIndexTracking(code),

        detectSinglePassAggregation(code),
    ];


    // ======================================================
    // HARD VALIDATION
    // ======================================================

    if (
        features.length !== FEATURE_NAMES.length
    ) {
        throw new Error(
            `Feature extraction mismatch: generated ${features.length} features, expected ${FEATURE_NAMES.length}.`
        );
    }


    return features;
}


// ==========================================================
// OPTIONAL: RETURN NAMED FEATURES
// Useful for debugging
// ==========================================================

function extractNamedFeatures(
    code,
    problemContext = ""
) {
    const values =
        extractFeatures(
            code,
            problemContext
        );

    const result = {};

    FEATURE_NAMES.forEach(
        (name, index) => {
            result[name] =
                values[index];
        }
    );

    return result;
}


// ==========================================================
// EXPORTS
// ==========================================================

module.exports = {
    FEATURE_NAMES,
    extractFeatures,
    extractNamedFeatures,
};