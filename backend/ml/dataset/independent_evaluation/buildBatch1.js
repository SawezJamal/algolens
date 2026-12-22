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
// HASHING OPPORTUNITIES
// ============================================

addPair(
    "001",
    "Count Equal Row Column Pairs",
    "eval-row-column-matching",
    1,
    "Given a square integer matrix, count pairs of rows and columns containing identical sequences. Values may be negative. Matrix dimensions are at most 200.",

    "Compare every row with every column. O(n^3) time.",
    "Hash complete row signatures and look up column signatures. Expected O(n^2) time.",

    `
int solve(vector<vector<int>>& a) {
    int n = a.size();
    int ans = 0;

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            bool equal = true;

            for (int k = 0; k < n; k++) {
                if (a[i][k] != a[k][j]) {
                    equal = false;
                    break;
                }
            }

            if (equal) ans++;
        }
    }

    return ans;
}
`,

    `
int solve(vector<vector<int>>& a) {
    int n = a.size();
    unordered_map<string, int> freq;

    for (int i = 0; i < n; i++) {
        string key;

        for (int x : a[i]) {
            key += to_string(x) + ",";
        }

        freq[key]++;
    }

    int ans = 0;

    for (int j = 0; j < n; j++) {
        string key;

        for (int i = 0; i < n; i++) {
            key += to_string(a[i][j]) + ",";
        }

        auto it = freq.find(key);

        if (it != freq.end()) {
            ans += it->second;
        }
    }

    return ans;
}
`
);

addPair(
    "002",
    "Count Shift Equivalent String Pairs",
    "eval-shifted-string-signatures",
    1,
    "Count unordered pairs of lowercase strings that can be transformed into one another by applying the same cyclic alphabet shift to every character. Strings in a matching pair must have equal lengths.",

    "Compare every pair of strings. O(n^2 L) time.",
    "Hash normalized cyclic difference signatures. Expected O(nL) time.",

    `
long long solve(vector<string>& a) {
    long long ans = 0;

    for (int i = 0; i < (int)a.size(); i++) {
        for (int j = i + 1; j < (int)a.size(); j++) {

            if (a[i].size() != a[j].size())
                continue;

            if (a[i].empty()) {
                ans++;
                continue;
            }

            int shift = (a[j][0] - a[i][0] + 26) % 26;
            bool valid = true;

            for (int k = 0; k < (int)a[i].size(); k++) {
                if ((a[j][k] - a[i][k] + 26) % 26 != shift) {
                    valid = false;
                    break;
                }
            }

            if (valid) ans++;
        }
    }

    return ans;
}
`,

    `
long long solve(vector<string>& a) {
    unordered_map<string, long long> freq;
    long long ans = 0;

    for (const string& s : a) {
        string key;

        if (!s.empty()) {
            for (char c : s) {
                key += char('a' + (c - s[0] + 26) % 26);
            }
        }

        ans += freq[key];
        freq[key]++;
    }

    return ans;
}
`
);

addPair(
    "003",
    "Minimum Index Sum of Common Strings",
    "eval-common-string-index",
    1,
    "Given two lists of distinct strings, return the minimum sum of indices of a string appearing in both lists. Return minus one if no common string exists.",

    "Nested comparison of both lists. O(nm) string comparisons.",
    "Store indices in a hash map. Expected O(n+m) dictionary operations.",

    `
int solve(vector<string>& a, vector<string>& b) {
    int best = INT_MAX;

    for (int i = 0; i < (int)a.size(); i++) {
        for (int j = 0; j < (int)b.size(); j++) {
            if (a[i] == b[j]) {
                best = min(best, i + j);
            }
        }
    }

    return best == INT_MAX ? -1 : best;
}
`,

    `
int solve(vector<string>& a, vector<string>& b) {
    unordered_map<string, int> positions;

    for (int i = 0; i < (int)a.size(); i++) {
        positions[a[i]] = i;
    }

    int best = INT_MAX;

    for (int j = 0; j < (int)b.size(); j++) {
        auto it = positions.find(b[j]);

        if (it != positions.end()) {
            best = min(best, it->second + j);
        }
    }

    return best == INT_MAX ? -1 : best;
}
`
);

// ============================================
// BINARY SEARCH OPPORTUNITIES
// ============================================

addPair(
    "004",
    "Single Element in Paired Array",
    "eval-paired-array-parity",
    2,
    "A nonempty sorted integer array contains exactly one element appearing once. Every other element appears exactly twice. Return the unique element.",

    "Scan adjacent pairs. O(n) time.",
    "Binary search using pair alignment. O(log n) time.",

    `
int solve(vector<int>& a) {
    int n = a.size();

    for (int i = 0; i + 1 < n; i += 2) {
        if (a[i] != a[i + 1]) {
            return a[i];
        }
    }

    return a.back();
}
`,

    `
int solve(vector<int>& a) {
    int low = 0;
    int high = a.size() - 1;

    while (low < high) {
        int mid = low + (high - low) / 2;

        if (mid % 2 == 1) mid--;

        if (a[mid] == a[mid + 1]) {
            low = mid + 2;
        } else {
            high = mid;
        }
    }

    return a[low];
}
`
);

addPair(
    "005",
    "Search Unknown Length Sorted Array",
    "eval-exponential-search",
    2,
    "Search for a target in a strictly increasing integer sequence through an indexed reader. The sequence length is unavailable to the search algorithm. Reading outside the sequence returns LLONG_MAX. Return the index or minus one.",

    "Read successive positions until the target or a greater value is found. O(n) worst case.",
    "Expand the search boundary exponentially and apply binary search. O(log n) worst case.",

    `
long long readAt(const vector<int>& a, long long i) {
    if (i >= (long long)a.size()) return LLONG_MAX;
    return a[i];
}

int solve(vector<int>& a, int target) {
    long long i = 0;

    while (true) {
        long long value = readAt(a, i);

        if (value == target) return i;
        if (value > target) return -1;

        i++;
    }
}
`,

    `
long long readAt(const vector<int>& a, long long i) {
    if (i >= (long long)a.size()) return LLONG_MAX;
    return a[i];
}

int solve(vector<int>& a, int target) {
    long long low = 0;
    long long high = 1;

    while (readAt(a, high) < target) {
        low = high + 1;
        high *= 2;
    }

    while (low <= high) {
        long long mid = low + (high - low) / 2;
        long long value = readAt(a, mid);

        if (value == target) return mid;

        if (value < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }

    return -1;
}
`
);

addPair(
    "006",
    "Find Right Interval",
    "eval-interval-successor",
    2,
    "Given intervals with distinct starting values, return for each interval the original index of the interval having the smallest start greater than or equal to its end. Return minus one when no such interval exists.",

    "Scan every interval for each query. O(n^2) time.",
    "Sort starting values and use lower bound. O(n log n) time.",

    `
vector<int> solve(vector<vector<int>>& a) {
    int n = a.size();
    vector<int> ans(n, -1);

    for (int i = 0; i < n; i++) {
        long long best = LLONG_MAX;

        for (int j = 0; j < n; j++) {
            if (a[j][0] >= a[i][1] &&
                a[j][0] < best) {

                best = a[j][0];
                ans[i] = j;
            }
        }
    }

    return ans;
}
`,

    `
vector<int> solve(vector<vector<int>>& a) {
    int n = a.size();
    vector<pair<int, int>> starts;

    for (int i = 0; i < n; i++) {
        starts.push_back({a[i][0], i});
    }

    sort(starts.begin(), starts.end());

    vector<int> ans(n, -1);

    for (int i = 0; i < n; i++) {
        auto it = lower_bound(
            starts.begin(),
            starts.end(),
            make_pair(a[i][1], INT_MIN)
        );

        if (it != starts.end()) {
            ans[i] = it->second;
        }
    }

    return ans;
}
`
);

// ============================================
// NESTED LOOP OPTIMIZATION
// ============================================

addPair(
    "007",
    "Daily Temperatures",
    "eval-next-greater-monotonic-stack",
    3,
    "Given daily temperatures, return the number of days until a strictly warmer temperature for each day. Return zero if no warmer future day exists.",

    "Scan subsequent days for each position. O(n^2) time.",
    "Maintain unresolved positions using a monotonic stack. O(n) time.",

    `
vector<int> solve(vector<int>& a) {
    int n = a.size();
    vector<int> ans(n, 0);

    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (a[j] > a[i]) {
                ans[i] = j - i;
                break;
            }
        }
    }

    return ans;
}
`,

    `
vector<int> solve(vector<int>& a) {
    int n = a.size();
    vector<int> ans(n, 0);
    stack<int> pending;

    for (int i = 0; i < n; i++) {
        while (!pending.empty() &&
               a[i] > a[pending.top()]) {

            int j = pending.top();
            pending.pop();

            ans[j] = i - j;
        }

        pending.push(i);
    }

    return ans;
}
`
);

addPair(
    "008",
    "Largest Rectangle in Histogram",
    "eval-histogram-monotonic-stack",
    3,
    "Given nonnegative histogram bar heights with unit width, return the maximum rectangular area formed by contiguous bars. Return zero for an empty histogram.",

    "Enumerate all contiguous intervals. O(n^2) time.",
    "Use a monotonic stack to determine rectangle boundaries. O(n) time.",

    `
long long solve(vector<int>& a) {
    long long best = 0;
    int n = a.size();

    for (int i = 0; i < n; i++) {
        int minimum = INT_MAX;

        for (int j = i; j < n; j++) {
            minimum = min(minimum, a[j]);

            best = max(
                best,
                1LL * minimum * (j - i + 1)
            );
        }
    }

    return best;
}
`,

    `
long long solve(vector<int>& a) {
    int n = a.size();
    stack<int> st;
    long long best = 0;

    for (int i = 0; i <= n; i++) {
        int current = i == n ? 0 : a[i];

        while (!st.empty() &&
               a[st.top()] > current) {

            int height = a[st.top()];
            st.pop();

            int left = st.empty() ? -1 : st.top();

            best = max(
                best,
                1LL * height * (i - left - 1)
            );
        }

        if (i < n) st.push(i);
    }

    return best;
}
`
);

addPair(
    "009",
    "Maximum Sum Rectangle",
    "eval-matrix-rectangle-aggregation",
    3,
    "Given a nonempty rectangular integer matrix, return the maximum sum of a nonempty axis-aligned rectangular region. Negative values are allowed. Intermediate sums fit long long.",

    "Enumerate all rectangles using a two-dimensional prefix sum. O(r^2 c^2) time.",
    "Compress row ranges and apply a linear maximum subarray scan. O(r^2 c) time.",

    `
long long solve(vector<vector<int>>& a) {
    int r = a.size();
    int c = a[0].size();

    vector<vector<long long>> prefix(
        r + 1,
        vector<long long>(c + 1, 0)
    );

    for (int i = 1; i <= r; i++) {
        for (int j = 1; j <= c; j++) {
            prefix[i][j] =
                a[i - 1][j - 1] +
                prefix[i - 1][j] +
                prefix[i][j - 1] -
                prefix[i - 1][j - 1];
        }
    }

    long long best = LLONG_MIN;

    for (int top = 0; top < r; top++) {
        for (int bottom = top + 1; bottom <= r; bottom++) {
            for (int left = 0; left < c; left++) {
                for (int right = left + 1; right <= c; right++) {

                    long long sum =
                        prefix[bottom][right] -
                        prefix[top][right] -
                        prefix[bottom][left] +
                        prefix[top][left];

                    best = max(best, sum);
                }
            }
        }
    }

    return best;
}
`,

    `
long long solve(vector<vector<int>>& a) {
    int r = a.size();
    int c = a[0].size();

    long long best = LLONG_MIN;

    for (int top = 0; top < r; top++) {
        vector<long long> sums(c, 0);

        for (int bottom = top; bottom < r; bottom++) {

            for (int j = 0; j < c; j++) {
                sums[j] += a[bottom][j];
            }

            long long current = sums[0];
            best = max(best, current);

            for (int j = 1; j < c; j++) {
                current = max(
                    sums[j],
                    current + sums[j]
                );

                best = max(best, current);
            }
        }
    }

    return best;
}
`
);

// ============================================
// DATASET INTEGRITY CHECK
// ============================================

const training = require("../code_samples.json");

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

assert.strictEqual(samples.length, 18);
assert.strictEqual(ids.size, 18);
assert.strictEqual(problems.size, 9);

assert.deepStrictEqual(
    distribution,
    [9, 3, 3, 3, 0, 0, 0, 0, 0, 0]
);

const output = path.join(
    __dirname,
    "batch1_samples.json"
);

if (fs.existsSync(output)) {
    throw new Error("Batch 1 dataset already exists.");
}

fs.writeFileSync(
    output,
    JSON.stringify(samples, null, 2),
    "utf8"
);

console.log("========================================");
console.log("HELD-OUT EVALUATION BATCH 1");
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
console.log("BATCH 1 GENERATION: PASS");
