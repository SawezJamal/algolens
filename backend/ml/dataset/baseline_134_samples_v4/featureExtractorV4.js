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

