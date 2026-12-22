const fs = require("fs");
const path = require("path");
const assert = require("assert");

const samples = [];

function addPair(id, problem, group, label, context,
                 bruteApproach, optimalApproach,
                 bruteCode, optimalCode) {

    const header = "#include <bits/stdc++.h>\nusing namespace std;\n";

    samples.push({
        id: `eval-${id}-brute`,
        problem,
        group,
        label,
        problemContext: context,
        approach: bruteApproach,
        code: header + bruteCode.trim()
    });

    samples.push({
        id: `eval-${id}-optimal`,
        problem,
        group,
        label: 0,
        problemContext: context,
        approach: optimalApproach,
        code: header + optimalCode.trim()
    });
}

// ============================================


// ============================================
// SORTING OPTIMIZATION
// ============================================

addPair(
    "010",
    "Sort Fixed Length Strings",
    "eval-fixed-string-radix",
    4,
    "Sort lowercase strings of equal length in lexicographic order. String lengths may be zero. Alphabet contains 26 letters.",

    "Comparison sorting. O(n log n L) worst-case character work.",
    "Stable radix sorting. O(L(n+26)) time.",

    `
vector<string> solve(vector<string>& a) {
    vector<string> result = a;
    sort(result.begin(), result.end());
    return result;
}
`,

    `
vector<string> solve(vector<string>& a) {
    vector<string> result = a;

    if (result.empty()) return result;

    int n = result.size();
    int len = result[0].size();

    vector<string> temp(n);

    for (int pos = len - 1; pos >= 0; pos--) {
        int count[26] = {};

        for (const string& s : result) {
            count[s[pos] - 'a']++;
        }

        for (int i = 1; i < 26; i++) {
            count[i] += count[i - 1];
        }

        for (int i = n - 1; i >= 0; i--) {
            int key = result[i][pos] - 'a';
            temp[--count[key]] = move(result[i]);
        }

        result.swap(temp);
    }

    return result;
}
`
);

addPair(
    "011",
    "Sort Linked List",
    "eval-linked-list-merge-sort",
    4,
    "Sort a singly linked list of integers in ascending order. Duplicate values and empty lists are allowed.",

    "Bubble sort by swapping adjacent node values. O(n^2) time.",
    "Merge sort by relinking nodes. O(n log n) time.",

    `
struct Node {
    int val;
    Node* next;

    Node(int x): val(x), next(nullptr) {}
};

Node* solve(Node* head) {
    if (!head) return head;

    bool changed;

    do {
        changed = false;
        Node* p = head;

        while (p && p->next) {
            if (p->val > p->next->val) {
                swap(p->val, p->next->val);
                changed = true;
            }

            p = p->next;
        }
    } while (changed);

    return head;
}
`,

    `
struct Node {
    int val;
    Node* next;

    Node(int x): val(x), next(nullptr) {}
};

Node* mergeLists(Node* a, Node* b) {
    Node dummy(0);
    Node* tail = &dummy;

    while (a && b) {
        if (a->val <= b->val) {
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }

        tail = tail->next;
    }

    tail->next = a ? a : b;

    return dummy.next;
}

Node* solve(Node* head) {
    if (!head || !head->next) return head;

    Node* slow = head;
    Node* fast = head->next;

    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }

    Node* right = slow->next;
    slow->next = nullptr;

    Node* leftSorted = solve(head);
    Node* rightSorted = solve(right);

    return mergeLists(leftSorted, rightSorted);
}
`
);

addPair(
    "012",
    "Sort Calendar Dates",
    "eval-calendar-date-radix",
    4,
    "Sort valid calendar dates represented as integer triples year month day. Years range from 1900 to 2100 inclusive. Return chronological order.",

    "Comparison sorting of date triples. O(n log n) time.",
    "Three stable counting sort passes. O(n+201) time.",

    `
vector<vector<int>> solve(vector<vector<int>>& dates) {
    vector<vector<int>> result = dates;

    sort(result.begin(), result.end());

    return result;
}
`,

    `
vector<vector<int>> solve(vector<vector<int>>& dates) {
    vector<vector<int>> result = dates;
    int n = result.size();

    vector<vector<int>> temp(n);

    for (int field = 2; field >= 0; field--) {
        int offset = field == 0 ? 1900 : 1;

        int range = field == 0 ? 201 :
                    field == 1 ? 12 : 31;

        vector<int> count(range, 0);

        for (const auto& d : result) {
            count[d[field] - offset]++;
        }

        for (int i = 1; i < range; i++) {
            count[i] += count[i - 1];
        }

        for (int i = n - 1; i >= 0; i--) {
            int key = result[i][field] - offset;

            temp[--count[key]] = move(result[i]);
        }

        result.swap(temp);
    }

    return result;
}
`
);

addPair(
    "013",
    "Shortest Unsorted Continuous Subarray",
    "eval-unsorted-subarray-boundaries",
    4,
    "Return the length of the shortest contiguous integer subarray which must be sorted so that the entire array becomes nondecreasing. Return zero if already sorted.",

    "Sort a copy and compare positions. O(n log n) time.",
    "Track running maximum and minimum boundaries. O(n) time.",

    `
int solve(vector<int>& a) {
    vector<int> b = a;
    sort(b.begin(), b.end());

    int n = a.size();
    int left = 0;

    while (left < n && a[left] == b[left]) {
        left++;
    }

    if (left == n) return 0;

    int right = n - 1;

    while (a[right] == b[right]) {
        right--;
    }

    return right - left + 1;
}
`,

    `
int solve(vector<int>& a) {
    int n = a.size();

    if (n < 2) return 0;

    int maximum = a[0];
    int minimum = a[n - 1];

    int left = n;
    int right = -1;

    for (int i = 1; i < n; i++) {
        if (a[i] < maximum) {
            right = i;
        }

        maximum = max(maximum, a[i]);
    }

    for (int i = n - 2; i >= 0; i--) {
        if (a[i] > minimum) {
            left = i;
        }

        minimum = min(minimum, a[i]);
    }

    return right == -1 ? 0 : right - left + 1;
}
`
);

// ============================================
// DYNAMIC PROGRAMMING
// ============================================

addPair(
    "014",
    "Matrix Chain Multiplication",
    "eval-matrix-chain-interval-dp",
    5,
    "Given positive matrix dimensions, find the minimum scalar multiplications needed to multiply the matrix chain. At least two dimensions are supplied. All costs fit long long.",

    "Recursively enumerate every possible split. Exponential time.",
    "Tabulate optimal costs for every interval. O(n^3) time.",

    `
long long cost(vector<int>& p, int i, int j) {
    if (i == j) return 0;

    long long best = LLONG_MAX;

    for (int k = i; k < j; k++) {
        long long value =
            cost(p, i, k) +
            cost(p, k + 1, j) +
            1LL * p[i - 1] * p[k] * p[j];

        best = min(best, value);
    }

    return best;
}

long long solve(vector<int>& p) {
    return cost(p, 1, p.size() - 1);
}
`,

    `
long long solve(vector<int>& p) {
    int n = p.size() - 1;

    vector<vector<long long>> dp(
        n + 1,
        vector<long long>(n + 1, 0)
    );

    for (int len = 2; len <= n; len++) {
        for (int i = 1; i + len - 1 <= n; i++) {
            int j = i + len - 1;

            dp[i][j] = LLONG_MAX;

            for (int k = i; k < j; k++) {
                dp[i][j] = min(
                    dp[i][j],
                    dp[i][k] +
                    dp[k + 1][j] +
                    1LL * p[i - 1] * p[k] * p[j]
                );
            }
        }
    }

    return dp[1][n];
}
`
);

addPair(
    "015",
    "Longest Increasing Subsequence",
    "eval-increasing-subsequence-dp",
    5,
    "Return the maximum length of a strictly increasing subsequence of an integer array. Elements need not be contiguous. Empty input returns zero.",

    "Enumerate include and exclude choices recursively. O(2^n) time.",
    "Use subsequence length tabulation. O(n^2) time.",

    `
int search(vector<int>& a, int i, int previous) {
    if (i == (int)a.size()) return 0;

    int best = search(a, i + 1, previous);

    if (previous == -1 || a[i] > a[previous]) {
        best = max(
            best,
            1 + search(a, i + 1, i)
        );
    }

    return best;
}

int solve(vector<int>& a) {
    return search(a, 0, -1);
}
`,

    `
int solve(vector<int>& a) {
    int n = a.size();

    if (n == 0) return 0;

    vector<int> dp(n, 1);

    int best = 1;

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (a[j] < a[i]) {
                dp[i] = max(dp[i], dp[j] + 1);
            }
        }

        best = max(best, dp[i]);
    }

    return best;
}
`
);

addPair(
    "016",
    "Boolean Parenthesization Count",
    "eval-boolean-expression-interval-dp",
    5,
    "Given a valid alternating expression of T and F operands and binary operators ampersand vertical bar or caret, count parenthesizations evaluating to true modulo 1000000007. Expression is nonempty.",

    "Repeated recursive evaluation of all split positions. Exponential time.",
    "Memoize true and false counts for each interval. O(n^3) time.",

    `
const long long MOD = 1000000007;

long long ways(string& s, int i, int j, bool want) {
    if (i == j) {
        return (s[i] == 'T') == want;
    }

    long long answer = 0;

    for (int k = i + 1; k < j; k += 2) {
        for (int a = 0; a <= 1; a++) {
            for (int b = 0; b <= 1; b++) {
                bool result;

                if (s[k] == '&') result = a & b;
                else if (s[k] == '|') result = a | b;
                else result = a ^ b;

                if (result == want) {
                    answer = (
                        answer +
                        ways(s, i, k - 1, a) *
                        ways(s, k + 1, j, b)
                    ) % MOD;
                }
            }
        }
    }

    return answer;
}

long long solve(string s) {
    return ways(s, 0, s.size() - 1, true);
}
`,

    `
const long long MOD = 1000000007;

long long ways(
    string& s,
    int i,
    int j,
    int want,
    vector<vector<vector<long long>>>& memo
) {
    if (i == j) {
        return (s[i] == 'T') == want;
    }

    long long& cached = memo[i][j][want];

    if (cached != -1) return cached;

    long long answer = 0;

    for (int k = i + 1; k < j; k += 2) {
        for (int a = 0; a <= 1; a++) {
            for (int b = 0; b <= 1; b++) {
                bool result;

                if (s[k] == '&') result = a & b;
                else if (s[k] == '|') result = a | b;
                else result = a ^ b;

                if (result == want) {
                    answer = (
                        answer +
                        ways(s, i, k - 1, a, memo) *
                        ways(s, k + 1, j, b, memo)
                    ) % MOD;
                }
            }
        }
    }

    return cached = answer;
}

long long solve(string s) {
    int n = s.size();

    vector<vector<vector<long long>>> memo(
        n,
        vector<vector<long long>>(
            n,
            vector<long long>(2, -1)
        )
    );

    return ways(s, 0, n - 1, 1, memo);
}
`
);

// ============================================
// TWO POINTER / SLIDING WINDOW
// ============================================

addPair(
    "017",
    "Minimum Window Substring",
    "eval-minimum-covering-window",
    6,
    "Given strings s and t, return the shortest contiguous substring of s containing every character of t with its required multiplicity. Return the earliest window on ties and an empty string if no window exists. Characters are ASCII.",

    "Restart character counting at every possible left boundary. O(n^2+m) time.",
    "Maintain a sliding frequency window. O(n+m) time.",

    `
string solve(string s, string t) {
    if (t.empty()) return "";

    int need[256] = {};

    for (unsigned char c : t) need[c]++;

    int best = INT_MAX;
    int start = -1;

    for (int i = 0; i < (int)s.size(); i++) {
        int have[256] = {};
        int missing = t.size();

        for (int j = i; j < (int)s.size(); j++) {
            unsigned char c = s[j];

            if (have[c] < need[c]) missing--;

            have[c]++;

            if (missing == 0) {
                int len = j - i + 1;

                if (len < best) {
                    best = len;
                    start = i;
                }

                break;
            }
        }
    }

    return start == -1 ? "" : s.substr(start, best);
}
`,

    `
string solve(string s, string t) {
    if (t.empty()) return "";

    int need[256] = {};
    int have[256] = {};

    for (unsigned char c : t) need[c]++;

    int missing = t.size();
    int left = 0;
    int start = -1;
    int best = INT_MAX;

    for (int right = 0; right < (int)s.size(); right++) {
        unsigned char c = s[right];

        if (have[c] < need[c]) missing--;

        have[c]++;

        while (missing == 0) {
            int len = right - left + 1;

            if (len < best) {
                best = len;
                start = left;
            }

            unsigned char removed = s[left];

            have[removed]--;

            if (have[removed] < need[removed]) {
                missing++;
            }

            left++;
        }
    }

    return start == -1 ? "" : s.substr(start, best);
}
`
);

addPair(
    "018",
    "Trapping Rain Water",
    "eval-rainwater-two-pointer",
    6,
    "Given nonnegative integer heights of unit width bars, calculate total trapped rain water. Empty input returns zero. The result fits long long.",

    "Recompute left and right maximum for each position. O(n^2) time.",
    "Maintain boundary maxima with two pointers. O(n) time.",

    `
long long solve(vector<int>& a) {
    int n = a.size();

    long long answer = 0;

    for (int i = 0; i < n; i++) {
        int left = 0;
        int right = 0;

        for (int j = 0; j <= i; j++) {
            left = max(left, a[j]);
        }

        for (int j = i; j < n; j++) {
            right = max(right, a[j]);
        }

        answer += min(left, right) - a[i];
    }

    return answer;
}
`,

    `
long long solve(vector<int>& a) {
    if (a.empty()) return 0;

    int left = 0;
    int right = a.size() - 1;

    int leftMax = 0;
    int rightMax = 0;

    long long answer = 0;

    while (left <= right) {
        if (a[left] <= a[right]) {
            leftMax = max(leftMax, a[left]);

            answer += leftMax - a[left];

            left++;
        } else {
            rightMax = max(rightMax, a[right]);

            answer += rightMax - a[right];

            right--;
        }
    }

    return answer;
}
`
);

addPair(
    "019",
    "Interval List Intersection",
    "eval-interval-intersection-two-pointer",
    6,
    "Given two lists of closed intervals sorted by starting value, with pairwise disjoint intervals within each list, return their intersections in ascending order.",

    "Compare every interval from both lists. O(nm) time.",
    "Advance the pointer with the earlier ending interval. O(n+m) time.",

    `
vector<vector<int>> solve(
    vector<vector<int>>& a,
    vector<vector<int>>& b
) {
    vector<vector<int>> answer;

    for (const auto& x : a) {
        for (const auto& y : b) {
            int left = max(x[0], y[0]);
            int right = min(x[1], y[1]);

            if (left <= right) {
                answer.push_back({left, right});
            }
        }
    }

    return answer;
}
`,

    `
vector<vector<int>> solve(
    vector<vector<int>>& a,
    vector<vector<int>>& b
) {
    vector<vector<int>> answer;

    int i = 0;
    int j = 0;

    while (i < (int)a.size() &&
           j < (int)b.size()) {

        int left = max(a[i][0], b[j][0]);
        int right = min(a[i][1], b[j][1]);

        if (left <= right) {
            answer.push_back({left, right});
        }

        if (a[i][1] < b[j][1]) {
            i++;
        } else if (a[i][1] > b[j][1]) {
            j++;
        } else {
            i++;
            j++;
        }
    }

    return answer;
}
`
);

// DATASET INTEGRITY CHECK
// ============================================

const training = [...require("../code_samples.json"), ...require("./batch1_samples.json")];

const trainingProblems = new Set(
    training.map(s => s.problem.toLowerCase())
);

const trainingGroups = new Set(
    training.map(s => s.group)
);

const trainingCodes = new Set(
    training.map(s => s.code.trim())
);

const ids = new Set();
const groups = new Set();
const problems = new Map();

const distribution = Array(10).fill(0);

for (const s of samples) {
    assert.ok(!ids.has(s.id));

    assert.ok(
        !trainingProblems.has(s.problem.toLowerCase()),
        "Training problem overlap: " + s.problem
    );

    assert.ok(
        !trainingGroups.has(s.group),
        "Training group overlap: " + s.group
    );

    assert.ok(
        !trainingCodes.has(s.code.trim()),
        "Training code overlap: " + s.id
    );

    ids.add(s.id);
    groups.add(s.group);

    distribution[s.label]++;

    if (!problems.has(s.problem)) {
        problems.set(s.problem, []);
    }

    problems.get(s.problem).push(s.label);
}

for (const [problem, labels] of problems) {
    assert.strictEqual(labels.length, 2, problem);
    assert.ok(labels.includes(0), problem);
    assert.ok(labels.some(x => x !== 0), problem);
}

assert.strictEqual(samples.length, 20);
assert.strictEqual(ids.size, 20);
assert.strictEqual(problems.size, 10);

assert.deepStrictEqual(
    distribution,
    [10, 0, 0, 0, 4, 3, 3, 0, 0, 0]
);

const output = path.join(
    __dirname,
    "batch2_samples.json"
);

if (fs.existsSync(output)) {
    throw new Error("Batch 2 dataset already exists.");
}

fs.writeFileSync(
    output,
    JSON.stringify(samples, null, 2),
    "utf8"
);

console.log("========================================");
console.log("HELD-OUT EVALUATION BATCH 2");
console.log("========================================");

for (const [problem, labels] of problems) {
    console.log(problem, ":", labels);
}

console.log("Implementations:", samples.length);
console.log("Problems:", problems.size);
console.log("Groups:", groups.size);
console.log("Class distribution:", distribution);
console.log("Exact training problem overlaps: 0");
console.log("Exact training group overlaps: 0");
console.log("Exact training code overlaps: 0");
console.log("Dataset saved:", output);
console.log("Training dataset unchanged.");
console.log("No model predictions performed.");
console.log("BATCH 2 GENERATION: PASS");
