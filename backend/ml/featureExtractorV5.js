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
    "hasSearchSpaceReduction",
    "hasRollingWindowUpdate",
    "hasAdjacencyList",
    "hasExpensiveCallInsideLoop",
    "hasPathCompression",
    "hasFrontEraseInsideLoop",
    "hasFrequencyWindowUpdate",
    "hasCounterWindowUpdate",
    "hasMonotonicPointerMovement",
    "hasReadWritePointers",
    "hasDirectRecursion",
    "hasBoundedOuterLoop",
    "hasNeighborTraversal",
    "hasRepeatedEdgeScan",
    "hasRepeatedSelection",
    "hasSequenceStartGuard",
    "hasSearchAndEraseInsideLoop",
    "problemBoundedValueDomain",
    "problemPartialSelection",
    "problemFullOrdering",
    "problemSortedInput",
    "problemContiguousRange",
    "problemRepeatedQueries",
    "hasAmortizedWindowTraversal",
    "hasRecursivePruning",
    "hasRepeatedTraversalCall",
    "hasQueryResultCache",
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
// ==========================================================
// V2: LOOP SCOPE DETECTION
// ==========================================================

function maskNonCode(code) {
    return code.replace(
        /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
        match => match.replace(/[^\r\n]/g, " ")
    );
}

function getLoopScopes(code) {
    const source = maskNonCode(code);
    const scopes = [];

    function skipWhitespace(index) {
        while (
            index < source.length &&
            /\s/.test(source[index])
        ) {
            index++;
        }

        return index;
    }

    function findMatching(start, open, close) {
        let depth = 0;

        for (let i = start; i < source.length; i++) {
            if (source[i] === open) depth++;

            if (source[i] === close) {
                depth--;

                if (depth === 0) return i;
            }
        }

        return -1;
    }

    function findStatementEnd(start) {
        start = skipWhitespace(start);

        if (start >= source.length) {
            return -1;
        }

        // Braced statement
        if (source[start] === "{") {
            return findMatching(start, "{", "}");
        }

        // Unbraced control statement
        const control = /^(?:for|while|if|switch)\s*\(/
            .exec(source.slice(start));

        if (control) {
            const open = source.indexOf("(", start);

            const close = findMatching(
                open, "(", ")"
            );

            if (close === -1) return -1;

            let end = findStatementEnd(close + 1);

            if (end === -1) return -1;

            // Handle an optional else branch
            if (/^if\b/.test(control[0])) {
                const next = skipWhitespace(end + 1);

                if (/^else\b/.test(source.slice(next))) {
                    end = findStatementEnd(next + 4);
                }
            }

            return end;
        }

        // Ordinary statement ending in a semicolon
        let parentheses = 0;
        let brackets = 0;
        let braces = 0;

        for (let i = start; i < source.length; i++) {
            const ch = source[i];

            if (ch === "(") parentheses++;
            if (ch === ")") parentheses--;

            if (ch === "[") brackets++;
            if (ch === "]") brackets--;

            if (ch === "{") braces++;
            if (ch === "}") braces--;

            if (
                ch === ";" &&
                parentheses === 0 &&
                brackets === 0 &&
                braces === 0
            ) {
                return i;
            }
        }

        return -1;
    }

    const loopRegex = /\b(?:for|while)\s*\(/g;

    for (const match of source.matchAll(loopRegex)) {
        const start = match.index;

        const headerStart = source.indexOf(
            "(", start
        );

        const headerEnd = findMatching(
            headerStart, "(", ")"
        );

        if (headerEnd === -1) continue;

        const bodyStart = skipWhitespace(
            headerEnd + 1
        );

        const bodyEnd = findStatementEnd(bodyStart);

        if (bodyEnd === -1) continue;

        scopes.push({
            start,
            headerStart,
            headerEnd,
            bodyStart,
            bodyEnd
        });
    }

    return scopes;
}
function detectNestedLoops(code) {
    const scopes = getLoopScopes(code);

    for (const outer of scopes) {
        for (const inner of scopes) {
            if (outer === inner) continue;

            if (
                inner.start >= outer.bodyStart &&
                inner.bodyEnd <= outer.bodyEnd
            ) {
                return 1;
            }
        }
    }

    return 0;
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
    const source = maskNonCode(code);
    const scopes = getLoopScopes(code);

    const sortingCalls = [
        ...source.matchAll(
            /\b(?:sort|stable_sort)\s*\(/g
        )
    ];

    for (const call of sortingCalls) {
        for (const scope of scopes) {
            if (
                call.index >= scope.bodyStart &&
                call.index <= scope.bodyEnd
            ) {
                return 1;
            }
        }
    }

    return 0;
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
    const nested = detectNestedLoops(code);

    const sortingInsideLoop =
        detectSortingInsideLoop(code);

    return (
        nested ||
        sortingInsideLoop
    ) ? 1 : 0;
}


function detectLinearStructure(code) {
    const scopes = getLoopScopes(code);

    const nested =
        detectNestedLoops(code);

    const sortingInsideLoop =
        detectSortingInsideLoop(code);

    return (
        scopes.length >= 1 &&
        !nested &&
        !sortingInsideLoop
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

    const text = problemText
    .toLowerCase()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

    return {

        problemHashing:
    /\b(?:hashing|hash|hashmap|hashset|frequency|duplicates?|lookup)\b|\b(?:hash\s+map|hash\s+set|two\s+sum|unordered\s+map|unordered\s+set)\b/.test(text)
        ? 1
        : 0,

        problemBinarySearch:
    /\bbinary\s+search\b|\bsearch\s+in\s+(?:a\s+)?sorted\b|\b(?:sorted|ascending)\s+(?:integer\s+)?array\b/.test(text)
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


// ==========================================================
// V3 EXPERIMENTAL FEATURES
// ==========================================================

function detectSearchSpaceReduction(code) {
    const source = maskNonCode(code);

    if (detectBSTSearch(source)) return 1;

    return getLoopScopes(source).some(scope => {
        const body = source.slice(
            scope.bodyStart,
            scope.bodyEnd + 1
        );

        const midpoint =
            /\b(?:mid|middle)\s*=[^;]*\/\s*2\b/
                .test(body);

        const boundaryUpdate =
            /\b(?:low|high|left|right|lo|hi)\s*=\s*(?:mid|middle)\b/
                .test(body);

        return midpoint && boundaryUpdate;
    }) ? 1 : 0;
}

function detectRollingWindowUpdate(code) {
    const source = maskNonCode(code);

    for (const scope of getLoopScopes(source)) {
        const body = source.slice(
            scope.bodyStart,
            scope.bodyEnd + 1
        );

        const additions = [
            ...body.matchAll(
                /\b(\w+)\s*\+=\s*(\w+)\s*\[[^\]]+\]/g
            )
        ];

        const subtractions = [
            ...body.matchAll(
                /\b(\w+)\s*-=\s*(\w+)\s*\[[^\]]+\]/g
            )
        ];

        for (const add of additions) {
            for (const sub of subtractions) {
                if (
                    add[1] === sub[1] &&
                    add[2] === sub[2] &&
                    add[0].split("[")[1] !==
                    sub[0].split("[")[1]
                ) {
                    return 1;
                }
            }
        }
    }

    return 0;
}

function detectAdjacencyList(code) {
    const source = maskNonCode(code);

    const indexedInsertion =
        /\b\w+\s*\[(?:[^\[\]]|\[[^\]]*\])+\]\s*\.\s*push_back\s*\(/
            .test(source);

    const indexedTraversal =
        /\bfor\s*\([^;{}]*:\s*\w+\s*\[[^\]]+\]\s*\)/
            .test(source);

    return (
        indexedInsertion &&
        indexedTraversal
    ) ? 1 : 0;
}

function detectExpensiveCallInsideLoop(code) {
    const source = maskNonCode(code);

    const calls = [
        ...source.matchAll(
            /\b(?:accumulate|min_element|max_element|sort|stable_sort|count_if)\s*\(/g
        )
    ];

    const scopes = getLoopScopes(source);

    return calls.some(call =>
        scopes.some(scope =>
            call.index >= scope.bodyStart &&
            call.index <= scope.bodyEnd
        )
    ) ? 1 : 0;
}

function detectPathCompression(code) {
    const source = maskNonCode(code);

    return /\b(\w+)\s*\[\s*(\w+)\s*\]\s*=\s*\w+\s*\(\s*\1\s*\[\s*\2\s*\]\s*,\s*\1\s*\)/
        .test(source) ? 1 : 0;
}


function detectFrontEraseInsideLoop(code) {
    const source = maskNonCode(code);

    const calls = [...source.matchAll(
        /\b(\w+)\s*\.\s*erase\s*\(\s*\1\s*\.\s*begin\s*\(\s*\)/g
    )];

    const scopes = getLoopScopes(source);

    return calls.some(call =>
        scopes.some(scope =>
            call.index >= scope.bodyStart &&
            call.index <= scope.bodyEnd
        )
    ) ? 1 : 0;
}


function detectFrequencyWindowUpdate(code) {
    const source = maskNonCode(code);
    const scopes = getLoopScopes(source);

    for (const outer of scopes) {
        const body = source.slice(
            outer.bodyStart,
            outer.bodyEnd + 1
        );

        const increments = [...body.matchAll(
            /\b(\w+)\s*\[([^\n;]+?)\]\s*(?:\+\+|\+=\s*1\b)/g
        )];

        const decrements = [...body.matchAll(
            /\b(\w+)\s*\[([^\n;]+?)\]\s*(?:--|-=\s*1\b)/g
        )];

        for (const inc of increments) {
            for (const dec of decrements) {
                if (
                    inc[1] === dec[1] &&
                    inc[2].replace(/\s/g, "") !==
                    dec[2].replace(/\s/g, "")
                ) {
                    return 1;
                }
            }
        }
    }

    return 0;
}


function detectCounterWindowUpdate(code) {
    const source = maskNonCode(code);
    const scopes = getLoopScopes(source);

    for (const outer of scopes) {

        const body = source.slice(
            outer.bodyStart,
            outer.bodyEnd + 1
        );

        const increments = [...body.matchAll(
            /\bif\s*\([^;\n]*\[[^\]]+\][^;\n]*\)\s*\{?\s*(\w+)\s*(?:\+\+|\+=\s*1\b)/g
        )];

        const decrements = [...body.matchAll(
            /\bif\s*\([^;\n]*\[[^\]]+\][^;\n]*\)\s*\{?\s*(\w+)\s*(?:--|-=\s*1\b)/g
        )];

        const nestedWhile = scopes.some(inner =>
            inner.start >= outer.bodyStart &&
            inner.bodyEnd <= outer.bodyEnd &&
            /^while\b/.test(source.slice(inner.start))
        );

        if (!nestedWhile) continue;

        for (const inc of increments) {
            for (const dec of decrements) {
                if (inc[1] === dec[1]) return 1;
            }
        }
    }

    return 0;
}


function detectMonotonicPointerMovement(code) {
    const source = maskNonCode(code);

    if (detectBinarySearch(source)) return 0;

    for (const scope of getLoopScopes(source)) {

        const loop = source.slice(
            scope.start,
            scope.bodyEnd + 1
        );

        const indexed = [...loop.matchAll(
            /\b\w+\s*\[\s*(\w+)\s*\]/g
        )].map(m => m[1]);

        const indices = [...new Set(indexed)];

        const advancing = indices.filter(name => {

            const movement = new RegExp(
                "\\b" + name +
                "\\s*(?:\\+\\+|--|\\+=\\s*1\\b|-=\\s*1\\b)" +
                "|(?:\\+\\+|--)\\s*" +
                name + "\\b"
            );

            return movement.test(loop);
        });

        if (advancing.length < 2) continue;

        const stable = advancing.filter(name => {

            const reassignment = new RegExp(
                "\\b" + name + "\\s*=(?!=)"
            );

            const body = source.slice(
                scope.bodyStart,
                scope.bodyEnd + 1
            );

            return !reassignment.test(body);
        });

        if (stable.length >= 2) return 1;
    }

    return 0;
}


function detectReadWritePointers(code) {
    const source = maskNonCode(code);

    for (const scope of getLoopScopes(source)) {

        const body = source.slice(
            scope.bodyStart,
            scope.bodyEnd + 1
        );

        const loop = source.slice(
            scope.start,
            scope.bodyEnd + 1
        );

        const assignments = [...body.matchAll(
            /\b(\w+)\s*\[\s*(\w+)\s*(?:\+\+)?\s*\]\s*=\s*\1\s*\[\s*(\w+)\s*\]/g
        )];

        const swaps = [...body.matchAll(
            /\bswap\s*\(\s*(\w+)\s*\[\s*(\w+)\s*(?:\+\+)?\s*\]\s*,\s*\1\s*\[\s*(\w+)\s*(?:\+\+)?\s*\]\s*\)/g
        )];

        for (const match of [...assignments, ...swaps]) {

            const first = match[2];
            const second = match[3];

            if (first === second) continue;

            const moves = name => new RegExp(
                "\\b" + name + "\\s*\\+\\+" +
                "|\\+\\+\\s*" + name + "\\b" +
                "|\\b" + name + "\\s*\\+=\\s*1\\b"
            ).test(loop);

            if (moves(first) && moves(second))
                return 1;
        }
    }

    return 0;
}

// ==========================================================
// V5 STRUCTURAL FEATURES - PART 1
// ==========================================================

function detectDirectRecursion(code) {
    const source = maskNonCode(code);

    const definitions = source.matchAll(
        /\b(?:void|bool|int|long\s+long|double|float|string|auto|vector\s*<[^;{}]+>)\s+(\w+)\s*\([^;{}]*\)\s*\{/g
    );

    for (const def of definitions) {
        const start = def.index + def[0].length;
        let depth = 1;
        let end = start;

        while (end < source.length && depth > 0) {
            if (source[end] === "{") depth++;
            if (source[end] === "}") depth--;
            end++;
        }

        if (depth !== 0) continue;

        const body = source.slice(start, end - 1);

        const selfCall = new RegExp(
            "\\b" + def[1] + "\\s*\\("
        );

        if (selfCall.test(body)) return 1;
    }

    return 0;
}

function detectBoundedOuterLoop(code) {
    const source = maskNonCode(code);
    const scopes = getLoopScopes(source);

    for (const outer of scopes) {
        const header = source.slice(
            outer.headerStart + 1,
            outer.headerEnd
        );

        const match = header.match(
            /^\s*(?:int|size_t|long)\s+(\w+)\s*=\s*\d+\s*;\s*\1\s*(?:<|<=)\s*\d+\s*;\s*(?:\1\s*\+\+|\+\+\s*\1|\1\s*\+=\s*1)\s*$/
        );

        if (!match) continue;

        const nested = scopes.some(inner =>
            inner.start >= outer.bodyStart &&
            inner.bodyEnd <= outer.bodyEnd
        );

        if (nested) return 1;
    }

    return 0;
}

function detectNeighborTraversal(code) {
    const source = maskNonCode(code);

    const containers = [...source.matchAll(
        /\bvector\s*<\s*vector\s*<[^;{}]+?>\s*>\s*(\w+)/g
    )].map(m => m[1]);

    for (const name of containers) {
        const traversal = new RegExp(
            "\\bfor\\s*\\([^;{}]*:\\s*" +
            name +
            "\\s*\\[[^\\]]+\\]\\s*\\)"
        );

        if (traversal.test(source)) return 1;
    }

    return 0;
}

function detectRepeatedEdgeScan(code) {
    const source = maskNonCode(code);
    const scopes = getLoopScopes(source);

    for (const scope of scopes) {
        const header = source.slice(
            scope.headerStart + 1,
            scope.headerEnd
        );

        if (!/:\s*(?:edges|edgeList)\s*$/i.test(header))
            continue;

        const body = source.slice(
            scope.bodyStart,
            scope.bodyEnd + 1
        );

        const nested = scopes.some(outer =>
            scope.start >= outer.bodyStart &&
            scope.bodyEnd <= outer.bodyEnd
        );

        if (nested) return 1;

        if (
            detectDirectRecursion(source) &&
            /\bdfs\s*\(/i.test(body)
        ) {
            return 1;
        }
    }

    return 0;
}

function detectRepeatedSelection(code) {
    const source = maskNonCode(code);

    for (const scope of getLoopScopes(source)) {
        const body = source.slice(
            scope.bodyStart,
            scope.bodyEnd + 1
        );

        const selection =
            /\b(?:min_element|max_element)\s*\(/
                .test(body);

        const deletion =
            /\.\s*erase\s*\(/.test(body);

        const nestedSelection =
            detectNestedLoops(
                source.slice(
                    scope.start,
                    scope.bodyEnd + 1
                )
            ) &&
            /\b(?:best|minimum|maximum)\s*=/
                .test(body);

        if (
            deletion &&
            (selection || nestedSelection)
        ) {
            return 1;
        }
    }

    return 0;
}

function detectSequenceStartGuard(code) {
    const source = maskNonCode(code);

    if (!/\bunordered_set\s*</.test(source))
        return 0;

    for (const scope of getLoopScopes(source)) {
        const body = source.slice(
            scope.bodyStart,
            scope.bodyEnd + 1
        );

        const guard = body.match(
            /\bif\s*\(\s*(\w+)\s*\.\s*count\s*\(\s*\w+\s*-\s*1\s*\)\s*\)\s*\{?\s*continue\s*;/
        );

        if (!guard) continue;

        const expansion = new RegExp(
            "\\bwhile\\s*\\(\\s*" +
            guard[1] +
            "\\s*\\.\\s*count\\s*\\(\\s*\\w+\\s*\\+\\s*1\\s*\\)"
        );

        if (expansion.test(body)) return 1;
    }

    return 0;
}

function detectSearchAndEraseInsideLoop(code) {
    const source = maskNonCode(code);

    for (const scope of getLoopScopes(source)) {
        const body = source.slice(
            scope.bodyStart,
            scope.bodyEnd + 1
        );

        const searches = body.matchAll(
            /\b(\w+)\s*\.\s*find\s*\(/g
        );

        for (const search of searches) {
            const erase = new RegExp(
                "\\b" + search[1] +
                "\\s*\\.\\s*erase\\s*\\("
            );

            if (erase.test(body)) return 1;
        }
    }

    return 0;
}

// ==========================================================
// V5 PROBLEM CONTEXT FEATURES
// ==========================================================

function normalizeContextText(context) {
    if (typeof context === "string") {
        return context.toLowerCase();
    }

    if (!context || typeof context !== "object") {
        return "";
    }

    const asArray = value => {
        if (Array.isArray(value)) return value;
        if (typeof value === "string") return [value];
        return [];
    };

    return [
        context.title || "",
        context.slug || "",
        context.description || "",
        ...asArray(context.categories),
        ...asArray(context.tags)
    ]
        .filter(value => typeof value === "string")
        .join(" ")
        .toLowerCase();
}

function detectBoundedValueDomain(context) {
    const text = normalizeContextText(context);

    return Number(
        /\b(?:binary array|binary string|binary values)\b/.test(text) ||
        /\b(?:only|containing|consisting of)\s+(?:the values\s+)?0\s*(?:,|and|or)\s*1\b/.test(text) ||
        /\b(?:only|containing|consisting of)\s+(?:the values\s+)?zero\s+(?:and|or)\s+one\b/.test(text) ||
        /\b(?:lowercase|uppercase)\s+(?:english\s+)?letters\b/.test(text) ||
        /\b(?:fixed|constant)[ -]size alphabet\b/.test(text) ||
        /\bascii\s+(?:input|characters|string)\b/.test(text)
    );
}

function detectPartialSelection(context) {
    const text = normalizeContextText(context);

    return Number(
        /\bk(?:th|-th)\s+(?:largest|smallest)\b/.test(text) ||
        /\btop[\s-]*k\b/.test(text) ||
        /\bk\s+(?:largest|smallest|closest|most frequent)\b/.test(text) ||
        /\bk\s+(?:points|elements|values|items)\s+closest\b/.test(text)
    );
}

function detectFullOrdering(context) {
    const text = normalizeContextText(context);

    return Number(
        /\bsort\s+(?:an?\s+|the\s+)?(?:arbitrary\s+|integer\s+|binary\s+)*array\b/.test(text) ||
        /\b(?:ascending|descending|nondecreasing|nonincreasing)\s+order\b/.test(text) &&
        /\b(?:sort|arrange|reorder)\b/.test(text)
    );
}

function detectSortedInput(context) {
    const text = normalizeContextText(context);

    if (/\brotated\s+(?:sorted|ascending|descending)\b/.test(text)) {
        return 0;
    }

    return Number(
        /\b(?:sorted|ascending|descending|nondecreasing|nonincreasing)\s+(?:integer\s+)?(?:arrays?|matrix|lists?|sequences?)\b/.test(text) ||
        /\b(?:array|input|matrix|sequence)\s+is\s+(?:already\s+)?sorted\b/.test(text) ||
        /\bmatrix\s+sorted\s+in\s+row-major\s+order\b/.test(text)
    );
}

function detectContiguousRange(context) {
    const text = normalizeContextText(context);

    return Number(
        /\b(?:subarrays?|substrings?|contiguous segments?|contiguous ranges?)\b/.test(text)
    );
}

function detectRepeatedQueries(context) {
    const text = normalizeContextText(context);

    return Number(
        /\b(?:multiple|many|repeated|several)\s+(?:\w+\s+){0,3}queries\b/.test(text) ||
        /\b(?:for each|answer all)\s+(?:\w+\s+){0,3}quer(?:y|ies)\b/.test(text) ||
        /\b(?:list|set|batch)\s+of\s+queries\b/.test(text) ||
        /\brange\s+sum\s+queries\b/.test(text)
    );
}

function detectAmortizedWindowTraversal(code) {
    if (
        !detectRollingWindowUpdate(code) &&
        !detectFrequencyWindowUpdate(code) &&
        !detectCounterWindowUpdate(code)
    ) {
        return 0;
    }

    const loops = getLoopScopes(code);

    for (const outer of loops) {
        const outerHeader = code.slice(
            outer.start,
            outer.bodyStart
        );

        if (!/^\s*for\s*\(/.test(outerHeader)) {
            continue;
        }

        const before = code.slice(0, outer.start);

        const outerBody = code.slice(
            outer.bodyStart,
            outer.bodyEnd
        );

        const innerLoops = loops.filter(inner =>
            inner.start > outer.start &&
            inner.start >= outer.bodyStart &&
            inner.bodyEnd <= outer.bodyEnd
        );

        for (const inner of innerLoops) {
            const header = code.slice(
                inner.start,
                inner.bodyStart
            );

            if (!/^\s*while\s*\(/.test(header)) {
                continue;
            }

            const body = code.slice(
                inner.bodyStart,
                inner.bodyEnd
            );

            const increments = [
                ...body.matchAll(
                    /\b([A-Za-z_]\w*)\s*\+\+|\+\+\s*([A-Za-z_]\w*)\b/g
                )
            ];

            for (const match of increments) {
                const variable = match[1] || match[2];

                const initialized = new RegExp(
                    "\\b" + variable +
                    "\\s*=\\s*0\\b"
                ).test(before);

                if (!initialized) continue;

                const reset = new RegExp(
                    "\\b" + variable +
                    "\\s*(?:=(?!=)|-=|\\*=|/=)"
                ).test(outerBody);

                const decrement = new RegExp(
                    "\\b" + variable +
                    "\\s*--|--\\s*" +
                    variable + "\\b"
                ).test(outerBody);

                if (reset || decrement) continue;

                const indexedAccess = new RegExp(
                    "\\[\\s*" + variable +
                    "\\s*(?:\\+\\+)?\\s*\\]"
                ).test(body);

                if (!indexedAccess) continue;

                return 1;
            }
        }
    }

    return 0;
}

function detectRecursivePruning(code) {
    const source = maskNonCode(code);

    const definitions = source.matchAll(
        /\b(?:void|bool|int|long\s+long|double|float|string|auto|vector\s*<[^;{}]+>)\s+(\w+)\s*\([^;{}]*\)\s*\{/g
    );

    for (const def of definitions) {
        const start = def.index + def[0].length;

        let depth = 1;
        let end = start;

        while (end < source.length && depth > 0) {
            if (source[end] === "{") depth++;
            if (source[end] === "}") depth--;
            end++;
        }

        if (depth !== 0) continue;

        const body = source.slice(start, end - 1);

        const selfCall = new RegExp(
            "\\b" + def[1] + "\\s*\\("
        );

        if (!selfCall.test(body)) continue;

        // Pattern 1: conditional recursive branches.
        const conditionalBlocks = body.matchAll(
            /\bif\s*\(([^(){}]+)\)\s*\{([^{}]*)\}/g
        );

        let guardedBranches = 0;

        for (const match of conditionalBlocks) {
            const condition = match[1];
            const branch = match[2];

            if (
                /[<>]/.test(condition) &&
                selfCall.test(branch)
            ) {
                guardedBranches++;
            }
        }

        if (guardedBranches >= 2) return 1;

        // Pattern 2 and 3: restricted candidate loops
        // and candidate rejection before recursion.
        const loops = getLoopScopes(body);

        for (const loop of loops) {
            const loopBody = body.slice(
                loop.bodyStart,
                loop.bodyEnd
            );

            const call = selfCall.exec(loopBody);

            if (!call) continue;

            const beforeCall = loopBody.slice(
                0, call.index
            );

            const header = body.slice(
                loop.headerStart + 1,
                loop.headerEnd
            );

            const restrictedBound =
                /;\s*\w+\s*<=?\s*\w+\s*-\s*\w+/.test(
                    header
                );

            if (restrictedBound) return 1;

            const candidateRejection =
                /\bif\s*\([^;{}]+\)\s*(?:\{\s*)?(?:continue|break)\s*;/.test(
                    beforeCall
                );

            if (candidateRejection) return 1;
        }

        // Pattern 4: early feasibility rejection.
        const firstCall = selfCall.exec(body);

        const beforeRecursion = body.slice(
            0, firstCall.index
        );

        const rejectionGuards =
            beforeRecursion.matchAll(
                /\bif\s*\(([^;{}]+?)\)\s*(?:\{\s*)?return\s+(?:false|0)\s*;/g
            );

        for (const guard of rejectionGuards) {
            const condition = guard[1];

            const indexedMismatch =
                /\]\s*!=\s*\w+\s*\[/.test(condition);

            const indexedBound =
                /\]\s*(?:<|>)\s*\w+\b/.test(condition);

            const feasibilityBounds =
                /\b\w+\s*<\s*\w+\s*\|\|\s*\w+\s*>\s*(?:\d+\s*\*\s*)?\w+/.test(
                    condition
                );

            if (
                indexedMismatch ||
                indexedBound ||
                feasibilityBounds
            ) {
                return 1;
            }
        }
    }

    return 0;
}

function getFreshTraversalStates(body) {
    return [...body.matchAll(
        /\bvector\s*<\s*(?:int|bool|char)\s*>\s+(\w+)\s*\([^;]+\)\s*;/g
    )].map(m => m[1]);
}

function hasTraversalUsingState(body, state) {
    const queuePattern =
        /\bqueue\s*<[^;{}]+>\s+(\w+)\s*;/g;

    for (const match of body.matchAll(queuePattern)) {
        const q = match[1];

        const push = new RegExp(
            "\\b" + q + "\\s*\\.\\s*push\\s*\\("
        );

        const pop = new RegExp(
            "\\b" + q + "\\s*\\.\\s*pop\\s*\\("
        );

        const empty = new RegExp(
            "\\bwhile\\s*\\(\\s*!\\s*" +
            q + "\\s*\\.\\s*empty\\s*\\("
        );

        const stateAccess = new RegExp(
            "\\b" + state + "\\s*\\["
        );

        if (
            push.test(body) &&
            pop.test(body) &&
            empty.test(body) &&
            stateAccess.test(body)
        ) {
            return true;
        }
    }

    const dfsCall = new RegExp(
        "\\b(?:dfs\\w*|\\w*DFS\\w*)\\s*\\(" +
        "[^;{}]*\\b" + state + "\\b",
        "i"
    );

    return dfsCall.test(body);
}

function detectQueryResultCache(code) {
    const source = maskNonCode(code);
    const loops = getLoopScopes(source);

    for (const loop of loops) {
        const body = source.slice(
            loop.bodyStart,
            loop.bodyEnd
        );

        const beforeLoop = source.slice(
            0, loop.start
        );

        const guards = body.matchAll(
            /\bif\s*\(\s*!\s*(\w+)\s*\.\s*count\s*\(\s*(\w+)\s*\)\s*\)\s*\{/g
        );

        for (const guard of guards) {
            const cache = guard[1];
            const key = guard[2];

            const declaration = new RegExp(
                "\\b(?:unordered_map|map)\\s*<" +
                "[^;{}]+>\\s*" + cache + "\\b"
            );

            if (!declaration.test(beforeLoop)) {
                continue;
            }

            const start =
                guard.index + guard[0].length;

            let end = start;
            let depth = 1;

            while (end < body.length && depth > 0) {
                if (body[end] === "{") depth++;
                if (body[end] === "}") depth--;
                end++;
            }

            if (depth !== 0) continue;

            const guardedBody = body.slice(
                start, end - 1
            );

            const afterGuard = body.slice(end);

            const states =
                getFreshTraversalStates(guardedBody);

            for (const state of states) {
                if (!hasTraversalUsingState(
                    guardedBody, state
                )) {
                    continue;
                }

                const store = new RegExp(
                    "\\b" + cache +
                    "\\s*\\.\\s*(?:emplace|insert_or_assign)" +
                    "\\s*\\(\\s*" + key +
                    "\\s*,\\s*(?:move\\s*\\(\\s*)?" +
                    state + "\\b"
                );

                const assign = new RegExp(
                    "\\b" + cache +
                    "\\s*\\[\\s*" + key +
                    "\\s*\\]\\s*=\\s*" +
                    "(?:move\\s*\\(\\s*)?" +
                    state + "\\b"
                );

                const retrieve = new RegExp(
                    "\\b" + cache +
                    "\\s*\\[\\s*" + key + "\\s*\\]"
                );

                if (
                    (store.test(guardedBody) ||
                     assign.test(guardedBody)) &&
                    retrieve.test(afterGuard)
                ) {
                    return 1;
                }
            }
        }
    }

    return 0;
}

function detectRepeatedTraversalCall(code) {
    const source = maskNonCode(code);

    if (detectQueryResultCache(source)) {
        return 0;
    }

    const loops = getLoopScopes(source);

    for (const loop of loops) {
        const body = source.slice(
            loop.bodyStart,
            loop.bodyEnd
        );

        const states =
            getFreshTraversalStates(body);

        for (const state of states) {
            if (hasTraversalUsingState(body, state)) {
                return 1;
            }
        }
    }

    return 0;
}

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

        detectSearchSpaceReduction(code),

        detectRollingWindowUpdate(code),

        detectAdjacencyList(code),

        detectExpensiveCallInsideLoop(code),

        detectPathCompression(code),
        detectFrontEraseInsideLoop(code),
        detectFrequencyWindowUpdate(code),
        detectCounterWindowUpdate(code),
        detectMonotonicPointerMovement(code),
        detectReadWritePointers(code),
        detectDirectRecursion(code),
        detectBoundedOuterLoop(code),
        detectNeighborTraversal(code),
        detectRepeatedEdgeScan(code),
        detectRepeatedSelection(code),
        detectSequenceStartGuard(code),
        detectSearchAndEraseInsideLoop(code),
        detectBoundedValueDomain(problemContext),
        detectPartialSelection(problemContext),
        detectFullOrdering(problemContext),
        detectSortedInput(problemContext),
        detectContiguousRange(problemContext),
        detectRepeatedQueries(problemContext),
        detectAmortizedWindowTraversal(code),
        detectRecursivePruning(code),
        detectRepeatedTraversalCall(code),
        detectQueryResultCache(code),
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









