const fs = require("fs");
const path = require("path");

const OUTPUT_PATH = path.join(
    __dirname,
    "code_samples.json"
);

// Preserve existing pilot samples
const samples = JSON.parse(
    fs.readFileSync(OUTPUT_PATH, "utf8")
);

const existingIds = new Set(
    samples.map(sample => sample.id)
);

const HEADER = `
#include <bits/stdc++.h>
using namespace std;
`;

function add(
    id,
    problem,
    group,
    approach,
    label,
    problemContext,
    code
) {
    if (existingIds.has(id)) return;

    samples.push({
        id,
        problem,
        group,
        approach,
        label,
        problemContext,
        code: HEADER + code.trim()
    });

    existingIds.add(id);
}

// ==========================================================
// BATCH 1: HASHING
// ==========================================================

// Problem: First Unique Character

add(
    "hash-002",
    "First Unique Character",
    "first-unique-character",
    "Repeated Character Counting",
    1,
    "Find the first non-repeating character in a string. Strings Hashing Frequency Map.",
    `
int firstUnique(string s) {
    for (int i = 0; i < s.size(); i++) {
        int count = 0;
        for (int j = 0; j < s.size(); j++) {
            if (s[i] == s[j]) count++;
        }
        if (count == 1) return i;
    }
    return -1;
}
`
);

add(
    "eff-006",
    "First Unique Character",
    "first-unique-character",
    "Hash Frequency Map",
    0,
    "Find the first non-repeating character in a string. Strings Hashing Frequency Map.",
    `
int firstUnique(string s) {
    unordered_map<char, int> freq;

    for (char c : s) {
        freq[c]++;
    }

    for (int i = 0; i < s.size(); i++) {
        if (freq[s[i]] == 1) return i;
    }

    return -1;
}
`
);

// Problem: Count Distinct Elements

add(
    "hash-003",
    "Count Distinct Elements",
    "count-distinct",
    "Repeated Duplicate Checking",
    1,
    "Count the number of distinct elements in an integer array. Arrays Hashing Duplicate Detection.",
    `
int countDistinct(vector<int>& nums) {
    int count = 0;

    for (int i = 0; i < nums.size(); i++) {
        bool found = false;

        for (int j = 0; j < i; j++) {
            if (nums[i] == nums[j]) {
                found = true;
                break;
            }
        }

        if (!found) count++;
    }

    return count;
}
`
);

add(
    "eff-007",
    "Count Distinct Elements",
    "count-distinct",
    "Hash Set",
    0,
    "Count the number of distinct elements in an integer array. Arrays Hashing Duplicate Detection.",
    `
int countDistinct(vector<int>& nums) {
    unordered_set<int> seen;

    for (int x : nums) {
        seen.insert(x);
    }

    return seen.size();
}
`
);

// ==========================================================
// BATCH 2: BINARY SEARCH
// ==========================================================

// Problem: Last Occurrence

add(
    "bin-002",
    "Last Occurrence",
    "last-occurrence",
    "Sequential Search",
    2,
    "Find the last occurrence of a target in a sorted integer array. Arrays Binary Search.",
    `
int lastOccurrence(vector<int>& nums, int target) {
    int ans = -1;

    for (int i = 0; i < nums.size(); i++) {
        if (nums[i] == target) {
            ans = i;
        }
    }

    return ans;
}
`
);

add(
    "eff-008",
    "Last Occurrence",
    "last-occurrence",
    "Modified Binary Search",
    0,
    "Find the last occurrence of a target in a sorted integer array. Arrays Binary Search.",
    `
int lastOccurrence(vector<int>& nums, int target) {
    int left = 0;
    int right = (int)nums.size() - 1;
    int ans = -1;

    while (left <= right) {
        int mid = left + (right - left) / 2;

        if (nums[mid] == target) {
            ans = mid;
            left = mid + 1;
        } else if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return ans;
}
`
);

// Problem: Integer Square Root

add(
    "bin-003",
    "Integer Square Root",
    "integer-square-root",
    "Sequential Candidate Search",
    2,
    "Find the floor of the square root of a non-negative integer. Mathematics Binary Search.",
    `
int integerSqrt(int x) {
    int ans = 0;

    for (long long i = 1; i * i <= x; i++) {
        ans = i;
    }

    return ans;
}
`
);

add(
    "eff-009",
    "Integer Square Root",
    "integer-square-root",
    "Binary Search on Answer",
    0,
    "Find the floor of the square root of a non-negative integer. Mathematics Binary Search.",
    `
int integerSqrt(int x) {
    long long left = 0;
    long long right = x;
    int ans = 0;

    while (left <= right) {
        long long mid = left + (right - left) / 2;

        if (mid * mid <= x) {
            ans = mid;
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return ans;
}
`
);

// ==========================================================
// BATCH 3: NESTED LOOP OPTIMIZATION
// ==========================================================

// Problem: Maximum Profit from One Stock Transaction

add(
    "nested-001",
    "Maximum Stock Profit",
    "maximum-stock-profit",
    "Enumerate Buy and Sell Days",
    3,
    "Find maximum profit from one stock transaction. Buy before selling. Arrays Single Pass.",
    `
int maxProfit(vector<int>& prices) {
    int best = 0;

    for (int i = 0; i < prices.size(); i++) {
        for (int j = i + 1; j < prices.size(); j++) {
            best = max(best, prices[j] - prices[i]);
        }
    }

    return best;
}
`
);

add(
    "eff-010",
    "Maximum Stock Profit",
    "maximum-stock-profit",
    "Running Minimum",
    0,
    "Find maximum profit from one stock transaction. Buy before selling. Arrays Single Pass.",
    `
int maxProfit(vector<int>& prices) {
    int minPrice = INT_MAX;
    int best = 0;

    for (int price : prices) {
        minPrice = min(minPrice, price);
        best = max(best, price - minPrice);
    }

    return best;
}
`
);
// ==========================================================
// BATCH 4: HEAP OPTIMIZATION
// ==========================================================

// Problem: Kth Largest Element

add(
    "heap-001",
    "Kth Largest Element",
    "kth-largest-element",
    "Full Array Sorting",
    7,
    "Find the kth largest element in an unsorted array using O(k) auxiliary space or less. Arrays Heap Priority Queue. Assume valid k.",
    `
int kthLargest(vector<int>& nums, int k) {
    sort(nums.begin(), nums.end());
    return nums[nums.size() - k];
}
`
);

add(
    "eff-011",
    "Kth Largest Element",
    "kth-largest-element",
    "Bounded Min Heap",
    0,
    "Find the kth largest element in an unsorted array using O(k) auxiliary space or less. Arrays Heap Priority Queue. Assume valid k.",
    `
int kthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;

    for (int x : nums) {
        pq.push(x);

        if (pq.size() > k) {
            pq.pop();
        }
    }

    return pq.top();
}
`
);

// Problem: Minimum Cost to Connect Ropes

add(
    "heap-002",
    "Minimum Cost to Connect Ropes",
    "connect-ropes",
    "Repeated Sorting",
    7,
    "Connect ropes with minimum total cost by repeatedly combining two smallest lengths. Heap Priority Queue Greedy. Nonnegative lengths.",
    `
long long connectRopes(vector<long long> ropes) {
    long long cost = 0;

    while (ropes.size() > 1) {
        sort(ropes.begin(), ropes.end());

        long long sum = ropes[0] + ropes[1];
        cost += sum;

        ropes.erase(ropes.begin(), ropes.begin() + 2);
        ropes.push_back(sum);
    }

    return cost;
}
`
);

add(
    "eff-012",
    "Minimum Cost to Connect Ropes",
    "connect-ropes",
    "Min Heap",
    0,
    "Connect ropes with minimum total cost by repeatedly combining two smallest lengths. Heap Priority Queue Greedy. Nonnegative lengths.",
    `
long long connectRopes(vector<long long> ropes) {
    priority_queue<
        long long,
        vector<long long>,
        greater<long long>
    > pq(ropes.begin(), ropes.end());

    long long cost = 0;

    while (pq.size() > 1) {
        long long a = pq.top();
        pq.pop();

        long long b = pq.top();
        pq.pop();

        cost += a + b;
        pq.push(a + b);
    }

    return cost;
}
`
);

// Problem: Kth Smallest Element

add(
    "heap-003",
    "Kth Smallest Element",
    "kth-smallest-element",
    "Repeated Minimum Selection",
    7,
    "Find kth smallest element in an unsorted array. Arrays Heap Priority Queue. Assume valid k.",
    `
int kthSmallest(vector<int> nums, int k) {
    int result = 0;

    for (int i = 0; i < k; i++) {
        auto it = min_element(
            nums.begin(), nums.end()
        );

        result = *it;
        nums.erase(it);
    }

    return result;
}
`
);

add(
    "eff-013",
    "Kth Smallest Element",
    "kth-smallest-element",
    "Bounded Max Heap",
    0,
    "Find kth smallest element in an unsorted array. Arrays Heap Priority Queue. Assume valid k.",
    `
int kthSmallest(vector<int>& nums, int k) {
    priority_queue<int> pq;

    for (int x : nums) {
        pq.push(x);

        if (pq.size() > k) {
            pq.pop();
        }
    }

    return pq.top();
}
`
);
// ==========================================================
// BATCH 5: GRAPH TRAVERSAL
// ==========================================================

// Problem: Path Exists in Undirected Graph

add(
    "graph-001",
    "Graph Path Exists",
    "graph-reachability",
    "Repeated Edge List Scanning",
    8,
    "Determine whether a path exists between source and destination in an undirected graph. Graph Traversal BFS DFS. Input is an edge list with valid vertices.",
    `
bool validPath(
    int n,
    vector<vector<int>>& edges,
    int source,
    int destination
) {
    vector<bool> visited(n, false);
    queue<int> q;

    q.push(source);
    visited[source] = true;

    while (!q.empty()) {
        int node = q.front();
        q.pop();

        if (node == destination) return true;

        for (auto& edge : edges) {
            int next = -1;

            if (edge[0] == node) next = edge[1];
            else if (edge[1] == node) next = edge[0];

            if (next != -1 && !visited[next]) {
                visited[next] = true;
                q.push(next);
            }
        }
    }

    return false;
}
`
);

add(
    "eff-014",
    "Graph Path Exists",
    "graph-reachability",
    "Adjacency List BFS",
    0,
    "Determine whether a path exists between source and destination in an undirected graph. Graph Traversal BFS DFS. Input is an edge list with valid vertices.",
    `
bool validPath(
    int n,
    vector<vector<int>>& edges,
    int source,
    int destination
) {
    vector<vector<int>> adj(n);

    for (auto& edge : edges) {
        adj[edge[0]].push_back(edge[1]);
        adj[edge[1]].push_back(edge[0]);
    }

    vector<bool> visited(n, false);
    queue<int> q;

    q.push(source);
    visited[source] = true;

    while (!q.empty()) {
        int node = q.front();
        q.pop();

        if (node == destination) return true;

        for (int next : adj[node]) {
            if (!visited[next]) {
                visited[next] = true;
                q.push(next);
            }
        }
    }

    return false;
}
`
);

// Problem: Shortest Path in Unweighted Graph

add(
    "graph-002",
    "Unweighted Shortest Path",
    "unweighted-shortest-path",
    "Repeated Distance Relaxation",
    8,
    "Find shortest path distances from a source in an unweighted undirected graph. Graph Traversal BFS. Valid vertices. Return -1 for unreachable vertices.",
    `
vector<int> shortestPath(
    int n,
    vector<vector<int>>& edges,
    int source
) {
    vector<int> dist(n, INT_MAX);
    dist[source] = 0;

    for (int i = 0; i < n - 1; i++) {
        for (auto& edge : edges) {
            int u = edge[0];
            int v = edge[1];

            if (dist[u] != INT_MAX) {
                dist[v] = min(dist[v], dist[u] + 1);
            }

            if (dist[v] != INT_MAX) {
                dist[u] = min(dist[u], dist[v] + 1);
            }
        }
    }

    for (int& d : dist) {
        if (d == INT_MAX) d = -1;
    }

    return dist;
}
`
);

add(
    "eff-015",
    "Unweighted Shortest Path",
    "unweighted-shortest-path",
    "Breadth First Search",
    0,
    "Find shortest path distances from a source in an unweighted undirected graph. Graph Traversal BFS. Valid vertices. Return -1 for unreachable vertices.",
    `
vector<int> shortestPath(
    int n,
    vector<vector<int>>& edges,
    int source
) {
    vector<vector<int>> adj(n);

    for (auto& edge : edges) {
        adj[edge[0]].push_back(edge[1]);
        adj[edge[1]].push_back(edge[0]);
    }

    vector<int> dist(n, -1);
    queue<int> q;

    dist[source] = 0;
    q.push(source);

    while (!q.empty()) {
        int node = q.front();
        q.pop();

        for (int next : adj[node]) {
            if (dist[next] == -1) {
                dist[next] = dist[node] + 1;
                q.push(next);
            }
        }
    }

    return dist;
}
`
);
// ==========================================================
// BATCH 6: BACKTRACKING / RECURSION
// ==========================================================

// Problem: Generate Valid Parentheses

add(
    "backtrack-001",
    "Generate Parentheses",
    "generate-parentheses",
    "Exhaustive Generation and Validation",
    9,
    "Generate all valid combinations of n pairs of parentheses. Strings Backtracking Recursion.",
    `
bool isValid(string s) {
    int balance = 0;

    for (char c : s) {
        balance += (c == '(' ? 1 : -1);
        if (balance < 0) return false;
    }

    return balance == 0;
}

void generate(
    string current,
    int n,
    vector<string>& result
) {
    if (current.size() == 2 * n) {
        if (isValid(current)) {
            result.push_back(current);
        }
        return;
    }

    generate(current + "(", n, result);
    generate(current + ")", n, result);
}

vector<string> generateParenthesis(int n) {
    vector<string> result;
    generate("", n, result);
    return result;
}
`
);

add(
    "eff-016",
    "Generate Parentheses",
    "generate-parentheses",
    "Pruned Backtracking",
    0,
    "Generate all valid combinations of n pairs of parentheses. Strings Backtracking Recursion.",
    `
void backtrack(
    string& current,
    int open,
    int close,
    int n,
    vector<string>& result
) {
    if (current.size() == 2 * n) {
        result.push_back(current);
        return;
    }

    if (open < n) {
        current.push_back('(');
        backtrack(current, open + 1, close, n, result);
        current.pop_back();
    }

    if (close < open) {
        current.push_back(')');
        backtrack(current, open, close + 1, n, result);
        current.pop_back();
    }
}

vector<string> generateParenthesis(int n) {
    vector<string> result;
    string current;

    backtrack(current, 0, 0, n, result);

    return result;
}
`
);

// Problem: Combinations

add(
    "backtrack-002",
    "Generate Combinations",
    "generate-combinations",
    "Exhaustive Subset Generation",
    9,
    "Generate all combinations of k distinct numbers selected from 1 to n. Backtracking Recursion. Assume 0 <= k <= n.",
    `
void generate(
    int index,
    int n,
    int k,
    vector<int>& current,
    vector<vector<int>>& result
) {
    if (index > n) {
        if (current.size() == k) {
            result.push_back(current);
        }
        return;
    }

    current.push_back(index);
    generate(index + 1, n, k, current, result);
    current.pop_back();

    generate(index + 1, n, k, current, result);
}

vector<vector<int>> combine(int n, int k) {
    vector<vector<int>> result;
    vector<int> current;

    generate(1, n, k, current, result);

    return result;
}
`
);

add(
    "eff-017",
    "Generate Combinations",
    "generate-combinations",
    "Pruned Combination Backtracking",
    0,
    "Generate all combinations of k distinct numbers selected from 1 to n. Backtracking Recursion. Assume 0 <= k <= n.",
    `
void backtrack(
    int start,
    int n,
    int k,
    vector<int>& current,
    vector<vector<int>>& result
) {
    if (current.size() == k) {
        result.push_back(current);
        return;
    }

    int remaining = k - (int)current.size();

    for (int i = start; i <= n - remaining + 1; i++) {
        current.push_back(i);
        backtrack(i + 1, n, k, current, result);
        current.pop_back();
    }
}

vector<vector<int>> combine(int n, int k) {
    vector<vector<int>> result;
    vector<int> current;

    backtrack(1, n, k, current, result);

    return result;
}
`
);
// ==========================================================
// BATCH 7: NESTED LOOP OPTIMIZATION
// ==========================================================

add(
    "nested-002",
    "Product Except Self",
    "product-except-self",
    "Repeated Product Calculation",
    3,
    "Return product of all elements except the current element without division. Arrays Prefix Product. Assume products fit in int.",
    `
vector<int> productExceptSelf(vector<int>& nums) {
    int n = nums.size();
    vector<int> result(n, 1);

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            if (i != j) result[i] *= nums[j];
        }
    }

    return result;
}
`
);

add(
    "eff-018",
    "Product Except Self",
    "product-except-self",
    "Prefix and Suffix Products",
    0,
    "Return product of all elements except the current element without division. Arrays Prefix Product. Assume products fit in int.",
    `
vector<int> productExceptSelf(vector<int>& nums) {
    int n = nums.size();
    vector<int> result(n, 1);

    int prefix = 1;
    for (int i = 0; i < n; i++) {
        result[i] = prefix;
        prefix *= nums[i];
    }

    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) {
        result[i] *= suffix;
        suffix *= nums[i];
    }

    return result;
}
`
);

add(
    "nested-003",
    "Running Sum",
    "running-sum",
    "Repeated Prefix Calculation",
    3,
    "Calculate running prefix sums of an integer array. Arrays Prefix Sum.",
    `
vector<long long> runningSum(vector<int>& nums) {
    vector<long long> result(nums.size(), 0);

    for (int i = 0; i < nums.size(); i++) {
        for (int j = 0; j <= i; j++) {
            result[i] += nums[j];
        }
    }

    return result;
}
`
);

add(
    "eff-019",
    "Running Sum",
    "running-sum",
    "Single Pass Prefix Sum",
    0,
    "Calculate running prefix sums of an integer array. Arrays Prefix Sum.",
    `
vector<long long> runningSum(vector<int>& nums) {
    vector<long long> result;
    long long sum = 0;

    for (int x : nums) {
        sum += x;
        result.push_back(sum);
    }

    return result;
}
`
);
// ==========================================================
// BATCH 8: SORTING OPTIMIZATION
// ==========================================================

add(
    "sort-002",
    "Sort Colors",
    "sort-colors",
    "Comparison Sorting",
    4,
    "Sort an array containing only 0, 1 and 2 in ascending order. Arrays Sorting.",
    `
void sortColors(vector<int>& nums) {
    sort(nums.begin(), nums.end());
}
`
);

add(
    "eff-020",
    "Sort Colors",
    "sort-colors",
    "Counting Based Sorting",
    0,
    "Sort an array containing only 0, 1 and 2 in ascending order. Arrays Sorting.",
    `
void sortColors(vector<int>& nums) {
    int count[3] = {0, 0, 0};

    for (int x : nums) {
        count[x]++;
    }

    int index = 0;

    for (int color = 0; color < 3; color++) {
        while (count[color] > 0) {
            nums[index++] = color;
            count[color]--;
        }
    }
}
`
);

add(
    "sort-003",
    "Maximum Element",
    "maximum-element",
    "Sort Entire Array",
    4,
    "Find the maximum element in a nonempty unsorted integer array. Arrays.",
    `
int findMaximum(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    return nums.back();
}
`
);

add(
    "eff-021",
    "Maximum Element",
    "maximum-element",
    "Single Pass Maximum",
    0,
    "Find the maximum element in a nonempty unsorted integer array. Arrays.",
    `
int findMaximum(vector<int>& nums) {
    int result = nums[0];

    for (int x : nums) {
        result = max(result, x);
    }

    return result;
}
`
);
// ==========================================================
// BATCH 9: DYNAMIC PROGRAMMING
// ==========================================================

add(
    "dp-002",
    "House Robber",
    "house-robber",
    "Exhaustive Recursive Decisions",
    5,
    "Find maximum sum of nonadjacent nonnegative house values. Dynamic Programming Memoization.",
    `
long long robHelper(vector<int>& nums, int i) {
    if (i >= nums.size()) return 0;

    return max(
        nums[i] + robHelper(nums, i + 2),
        robHelper(nums, i + 1)
    );
}

long long rob(vector<int>& nums) {
    return robHelper(nums, 0);
}
`
);

add(
    "eff-022",
    "House Robber",
    "house-robber",
    "Space Optimized Dynamic Programming",
    0,
    "Find maximum sum of nonadjacent nonnegative house values. Dynamic Programming Memoization.",
    `
long long rob(vector<int>& nums) {
    long long prev1 = 0;
    long long prev2 = 0;

    for (int x : nums) {
        long long current = max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = current;
    }

    return prev1;
}
`
);

add(
    "dp-003",
    "Longest Common Subsequence",
    "longest-common-subsequence",
    "Repeated Recursive Subproblems",
    5,
    "Find the length of the longest common subsequence of two strings. Strings Dynamic Programming Memoization.",
    `
int lcsHelper(string& a, string& b, int i, int j) {
    if (i == a.size() || j == b.size()) {
        return 0;
    }

    if (a[i] == b[j]) {
        return 1 + lcsHelper(a, b, i + 1, j + 1);
    }

    return max(
        lcsHelper(a, b, i + 1, j),
        lcsHelper(a, b, i, j + 1)
    );
}

int longestCommonSubsequence(string a, string b) {
    return lcsHelper(a, b, 0, 0);
}
`
);

add(
    "eff-023",
    "Longest Common Subsequence",
    "longest-common-subsequence",
    "Bottom Up Dynamic Programming",
    0,
    "Find the length of the longest common subsequence of two strings. Strings Dynamic Programming Memoization.",
    `
int longestCommonSubsequence(string a, string b) {
    int m = a.size();
    int n = b.size();

    vector<vector<int>> dp(
        m + 1, vector<int>(n + 1, 0)
    );

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) {
                dp[i][j] = 1 + dp[i - 1][j - 1];
            } else {
                dp[i][j] = max(
                    dp[i - 1][j], dp[i][j - 1]
                );
            }
        }
    }

    return dp[m][n];
}
`
);
// ==========================================================
// BATCH 10: TWO POINTER / SLIDING WINDOW
// ==========================================================

add(
    "window-002",
    "Minimum Size Subarray Sum",
    "minimum-size-subarray",
    "Repeated Subarray Enumeration",
    6,
    "Find minimum length of a contiguous subarray whose sum is at least a positive target. Positive integers. Arrays Sliding Window.",
    `
int minSubArrayLen(int target, vector<int>& nums) {
    int n = nums.size();
    int best = n + 1;

    for (int i = 0; i < n; i++) {
        long long sum = 0;

        for (int j = i; j < n; j++) {
            sum += nums[j];

            if (sum >= target) {
                best = min(best, j - i + 1);
                break;
            }
        }
    }

    return best == n + 1 ? 0 : best;
}
`
);

add(
    "eff-024",
    "Minimum Size Subarray Sum",
    "minimum-size-subarray",
    "Variable Sliding Window",
    0,
    "Find minimum length of a contiguous subarray whose sum is at least a positive target. Positive integers. Arrays Sliding Window.",
    `
int minSubArrayLen(int target, vector<int>& nums) {
    int left = 0;
    int n = nums.size();
    int best = n + 1;
    long long sum = 0;

    for (int right = 0; right < n; right++) {
        sum += nums[right];

        while (sum >= target) {
            best = min(best, right - left + 1);
            sum -= nums[left++];
        }
    }

    return best == n + 1 ? 0 : best;
}
`
);

add(
    "window-003",
    "Container With Most Water",
    "container-most-water",
    "Exhaustive Pair Comparison",
    6,
    "Find two nonnegative vertical heights that form a container holding maximum water. Arrays Two Pointer.",
    `
long long maxArea(vector<int>& height) {
    long long best = 0;

    for (int i = 0; i < height.size(); i++) {
        for (int j = i + 1; j < height.size(); j++) {
            long long area =
                1LL * min(height[i], height[j]) * (j - i);

            best = max(best, area);
        }
    }

    return best;
}
`
);

add(
    "eff-025",
    "Container With Most Water",
    "container-most-water",
    "Two Pointer Traversal",
    0,
    "Find two nonnegative vertical heights that form a container holding maximum water. Arrays Two Pointer.",
    `
long long maxArea(vector<int>& height) {
    int left = 0;
    int right = (int)height.size() - 1;
    long long best = 0;

    while (left < right) {
        long long area =
            1LL * min(height[left], height[right])
            * (right - left);

        best = max(best, area);

        if (height[left] < height[right]) {
            left++;
        } else {
            right--;
        }
    }

    return best;
}
`
);
add(
    "hash-004",
    "Count Pairs With Given Difference",
    "pair-difference",
    "Brute Force Pair Comparison",
    1,
    "Count index pairs i < j such that a[j] - a[i] equals target. Arrays Hashing Frequency Map. Values are bounded.",
    `
long long solve(vector<int>& a, int target) {
    long long count = 0;

    for (int i = 0; i < a.size(); i++) {
        for (int j = i + 1; j < a.size(); j++) {
            if (a[j] - a[i] == target) {
                count++;
            }
        }
    }

    return count;
}
`
);

add(
    "eff-026",
    "Count Pairs With Given Difference",
    "pair-difference",
    "Hash Map Complement Lookup",
    0,
    "Count index pairs i < j such that a[j] - a[i] equals target. Arrays Hashing Frequency Map. Values are bounded.",
    `
long long solve(vector<int>& a, int target) {
    unordered_map<int, int> freq;
    long long count = 0;

    for (int x : a) {
        int complement = x - target;

        if (freq.count(complement)) {
            count += freq[complement];
        }

        freq[x]++;
    }

    return count;
}
`
);
add(
    "graph-003",
    "Count Connected Components",
    "connected-components",
    "DFS With Repeated Edge Scanning",
    8,
    "Count connected components in an undirected graph given an edge list. Graph Traversal DFS. Valid vertices.",
    `
void dfs(int u, vector<vector<int>>& edges,
         vector<int>& visited) {
    visited[u] = 1;

    for (auto& edge : edges) {
        int v = -1;

        if (edge[0] == u) v = edge[1];
        else if (edge[1] == u) v = edge[0];

        if (v != -1 && !visited[v]) {
            dfs(v, edges, visited);
        }
    }
}

int solve(int n, vector<vector<int>>& edges) {
    vector<int> visited(n, 0);
    int count = 0;

    for (int i = 0; i < n; i++) {
        if (!visited[i]) {
            dfs(i, edges, visited);
            count++;
        }
    }

    return count;
}
`
);

add(
    "eff-027",
    "Count Connected Components",
    "connected-components",
    "Adjacency List DFS",
    0,
    "Count connected components in an undirected graph given an edge list. Graph Traversal DFS. Valid vertices.",
    `
void dfs(int u, vector<vector<int>>& adj,
         vector<int>& visited) {
    visited[u] = 1;

    for (int v : adj[u]) {
        if (!visited[v]) {
            dfs(v, adj, visited);
        }
    }
}

int solve(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);

    for (auto& edge : edges) {
        adj[edge[0]].push_back(edge[1]);
        adj[edge[1]].push_back(edge[0]);
    }

    vector<int> visited(n, 0);
    int count = 0;

    for (int i = 0; i < n; i++) {
        if (!visited[i]) {
            dfs(i, adj, visited);
            count++;
        }
    }

    return count;
}
`
);
add(
    "sort-004",
    "Target Membership",
    "unsorted-membership",
    "Unnecessary Sorting Before Search",
    4,
    "Determine whether a target exists in an unsorted integer array for a single query. Arrays Searching.",
    `
bool solve(vector<int>& nums, int target) {
    sort(nums.begin(), nums.end());

    for (int i = 0; i < nums.size(); i++) {
        if (nums[i] == target) {
            return true;
        }
    }

    return false;
}
`
);

add(
    "eff-028",
    "Target Membership",
    "unsorted-membership",
    "Single Linear Search",
    0,
    "Determine whether a target exists in an unsorted integer array for a single query. Arrays Searching.",
    `
bool solve(vector<int>& nums, int target) {
    for (int i = 0; i < nums.size(); i++) {
        if (nums[i] == target) {
            return true;
        }
    }

    return false;
}
`
);
add(
    "nested-004",
    "Sum of Absolute Deviations",
    "absolute-deviation",
    "Repeated Mean Computation",
    3,
    "Calculate the sum of absolute deviations from the integer mean of a nonempty array. Arrays Aggregation. Values and sums fit in long long.",
    `
long long solve(vector<int>& nums) {
    long long result = 0;

    for (int x : nums) {
        const long long mean =
            accumulate(nums.begin(), nums.end(), 0LL)
            / static_cast<long long>(nums.size());

        result += abs(x - mean);
    }

    return result;
}
`
);

add(
    "eff-029",
    "Sum of Absolute Deviations",
    "absolute-deviation",
    "Precomputed Mean",
    0,
    "Calculate the sum of absolute deviations from the integer mean of a nonempty array. Arrays Aggregation. Values and sums fit in long long.",
    `
long long solve(vector<int>& nums) {
    long long mean =
        accumulate(nums.begin(), nums.end(), 0LL)
        / static_cast<long long>(nums.size());

    long long result = 0;

    for (int x : nums) {
        result += abs(x - mean);
    }

    return result;
}
`
);
// ==========================================================
// RELATED PROBLEM GROUPS
// ==========================================================

function addPair(id, eid, problem, group, label, context, brute, optimal, bcode, ocode) {
    add(id, problem, group, brute, label, context, bcode);
    add(eid, problem, group, optimal, 0, context, ocode);
}

// BATCH 11: DATASET EXPANSION

addPair(
    "hash-005", "eff-030",
    "Valid Anagram", "string-anagram", 1,
    "Determine whether two strings contain identical character frequencies. Strings Hashing Frequency Map.",
    "Repeated Character Search", "Frequency Map",
    `
bool solve(string a, string b) {
    if (a.size() != b.size()) return false;
    for (char c : a) {
        size_t pos = b.find(c);
        if (pos == string::npos) return false;
        b.erase(pos, 1);
    }
    return true;
}
`,
    `
bool solve(string a, string b) {
    if (a.size() != b.size()) return false;
    unordered_map<char, int> freq;
    for (char c : a) freq[c]++;
    for (char c : b) {
        if (--freq[c] < 0) return false;
    }
    return true;
}
`
);

addPair(
    "bin-004", "eff-031",
    "Minimum Feasible Capacity", "capacity-search", 2,
    "Find minimum shipping capacity to ship a nonempty array of positive weights within d days preserving order. Binary Search on Answer. Valid d and total weight fits in int.",
    "Sequential Capacity Search", "Binary Search on Answer",
    `
bool feasible(vector<int>& a, int cap, int d) {
    int days = 1, load = 0;
    for (int x : a) {
        if (load > cap - x) {
            days++;
            load = 0;
        }
        load += x;
    }
    return days <= d;
}
int solve(vector<int>& a, int d) {
    int low = *max_element(a.begin(), a.end());
    int high = accumulate(a.begin(), a.end(), 0);
    for (int cap = low; cap < high; cap++) {
        if (feasible(a, cap, d)) return cap;
    }
    return high;
}
`,
    `
bool feasible(vector<int>& a, int cap, int d) {
    int days = 1, load = 0;
    for (int x : a) {
        if (load > cap - x) {
            days++;
            load = 0;
        }
        load += x;
    }
    return days <= d;
}
int solve(vector<int>& a, int d) {
    int low = *max_element(a.begin(), a.end());
    int high = accumulate(a.begin(), a.end(), 0);
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (feasible(a, mid, d)) high = mid;
        else low = mid + 1;
    }
    return low;
}
`
);

addPair(
    "nested-005", "eff-032",
    "Equilibrium Index", "equilibrium-index", 3,
    "Find the first index whose left and right sums are equal. Arrays Prefix Sum. Sums fit in long long.",
    "Repeated Left and Right Summation", "Running Prefix Sum",
    `
int solve(vector<int>& a) {
    for (int i = 0; i < a.size(); i++) {
        long long left = 0, right = 0;
        for (int j = 0; j < i; j++) left += a[j];
        for (int j = i+1; j < a.size(); j++) right += a[j];
        if (left == right) return i;
    }
    return -1;
}
`,
    `
int solve(vector<int>& a) {
    long long total = accumulate(a.begin(), a.end(), 0LL);
    long long prefix = 0;
    for (int i = 0; i < a.size(); i++) {
        if (prefix == total-prefix-a[i]) return i;
        prefix += a[i];
    }
    return -1;
}
`
);

addPair(
    "sort-005", "eff-033",
    "Minimum Element", "array-extrema", 4,
    "Find the minimum element in a nonempty integer array. Arrays.",
    "Full Array Sorting", "Single Pass Minimum",
    `
int solve(vector<int>& a) {
    sort(a.begin(), a.end());
    return a.front();
}
`,
    `
int solve(vector<int>& a) {
    int answer = a[0];
    for (int x : a) answer = min(answer, x);
    return answer;
}
`
);

addPair(
    "dp-004", "eff-034",
    "Edit Distance", "edit-distance", 5,
    "Find minimum insertions, deletions and replacements to transform one string into another. Strings Dynamic Programming Memoization.",
    "Exponential Recursion", "Bottom Up Dynamic Programming",
    `
int helper(string& a, string& b, int i, int j) {
    if (i == 0) return j;
    if (j == 0) return i;
    if (a[i-1] == b[j-1])
        return helper(a,b,i-1,j-1);
    return 1 + min({
        helper(a,b,i-1,j),
        helper(a,b,i,j-1),
        helper(a,b,i-1,j-1)
    });
}
int solve(string a, string b) {
    return helper(a,b,a.size(),b.size());
}
`,
    `
int solve(string a, string b) {
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m+1, vector<int>(n+1));
    for (int i=0; i<=m; i++) dp[i][0]=i;
    for (int j=0; j<=n; j++) dp[0][j]=j;
    for (int i=1; i<=m; i++) {
        for (int j=1; j<=n; j++) {
            if (a[i-1]==b[j-1])
                dp[i][j]=dp[i-1][j-1];
            else
                dp[i][j]=1+min({
                    dp[i-1][j],
                    dp[i][j-1],
                    dp[i-1][j-1]
                });
        }
    }
    return dp[m][n];
}
`
);

addPair(
    "window-004", "eff-035",
    "Move Zeroes", "stable-array-compaction", 6,
    "Move all zeroes to the end preserving the relative order of nonzero elements. Arrays Two Pointer.",
    "Repeated Element Shifting", "Two Pointer Compaction",
    `
vector<int> solve(vector<int> a) {
    int end = a.size();
    for (int i=0; i<end;) {
        if (a[i]==0) {
            for (int j=i; j+1<end; j++)
                a[j]=a[j+1];
            a[--end]=0;
        } else {
            i++;
        }
    }
    return a;
}
`,
    `
vector<int> solve(vector<int> a) {
    int left=0;
    for (int right=0; right<a.size(); right++) {
        if (a[right]!=0) {
            swap(a[left],a[right]);
            left++;
        }
    }
    return a;
}
`
);

addPair(
    "heap-004", "eff-036",
    "Last Stone Weight", "stone-smashing", 7,
    "Repeatedly remove the two heaviest stones and insert their positive weight difference until at most one remains. Positive weights. Heap Priority Queue.",
    "Repeated Full Sorting", "Max Heap",
    `
int solve(vector<int> stones) {
    while (stones.size()>1) {
        sort(stones.begin(),stones.end());
        int x=stones.back();
        stones.pop_back();
        int y=stones.back();
        stones.pop_back();
        if (x!=y) stones.push_back(x-y);
    }
    return stones.empty()?0:stones[0];
}
`,
    `
int solve(vector<int> stones) {
    priority_queue<int> pq(stones.begin(),stones.end());
    while (pq.size()>1) {
        int x=pq.top();
        pq.pop();
        int y=pq.top();
        pq.pop();
        if (x!=y) pq.push(x-y);
    }
    return pq.empty()?0:pq.top();
}
`
);

addPair(
    "graph-004", "eff-037",
    "Bipartite Graph Check", "bipartite-check", 8,
    "Determine whether an undirected graph given as an edge list can be colored using two colors. Graph Traversal BFS. Valid vertices.",
    "BFS With Repeated Edge Scanning", "Adjacency List BFS",
    `
bool solve(int n, vector<vector<int>>& edges) {
    vector<int> color(n,-1);
    for (int i=0; i<n; i++) {
        if (color[i]!=-1) continue;
        queue<int> q;
        q.push(i);
        color[i]=0;
        while (!q.empty()) {
            int u=q.front();
            q.pop();
            for (auto& e:edges) {
                int v=-1;
                if (e[0]==u) v=e[1];
                else if (e[1]==u) v=e[0];
                if (v==-1) continue;
                if (color[v]==-1) {
                    color[v]=1-color[u];
                    q.push(v);
                } else if (color[v]==color[u]) {
                    return false;
                }
            }
        }
    }
    return true;
}
`,
    `
bool solve(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);
    for (auto& e:edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }
    vector<int> color(n,-1);
    for (int i=0; i<n; i++) {
        if (color[i]!=-1) continue;
        queue<int> q;
        q.push(i);
        color[i]=0;
        while (!q.empty()) {
            int u=q.front();
            q.pop();
            for (int v:adj[u]) {
                if (color[v]==-1) {
                    color[v]=1-color[u];
                    q.push(v);
                } else if (color[v]==color[u]) {
                    return false;
                }
            }
        }
    }
    return true;
}
`
);

addPair(
    "backtrack-003", "eff-038",
    "N Queens Count", "n-queens", 9,
    "Count valid arrangements of n queens on an n by n chessboard. Backtracking Recursion. Assume 1 <= n <= 12.",
    "Exhaustive Placement With Late Validation", "Pruned Backtracking",
    `
void helper(int row,int n,vector<int>& cols,int& count) {
    if (row==n) {
        for (int i=0; i<n; i++) {
            for (int j=i+1; j<n; j++) {
                if (cols[i]==cols[j] ||
                    abs(cols[i]-cols[j])==j-i)
                    return;
            }
        }
        count++;
        return;
    }
    for (int c=0; c<n; c++) {
        cols.push_back(c);
        helper(row+1,n,cols,count);
        cols.pop_back();
    }
}
int solve(int n) {
    vector<int> cols;
    int count=0;
    helper(0,n,cols,count);
    return count;
}
`,
    `
void helper(int row,int n,vector<int>& cols,
            vector<int>& diag1,vector<int>& diag2,int& count) {
    if (row==n) {
        count++;
        return;
    }
    for (int c=0; c<n; c++) {
        int d1=row+c;
        int d2=row-c+n-1;
        if (cols[c] || diag1[d1] || diag2[d2]) continue;
        cols[c]=diag1[d1]=diag2[d2]=1;
        helper(row+1,n,cols,diag1,diag2,count);
        cols[c]=diag1[d1]=diag2[d2]=0;
    }
}
int solve(int n) {
    vector<int> cols(n,0);
    vector<int> diag1(2*n-1,0);
    vector<int> diag2(2*n-1,0);
    int count=0;
    helper(0,n,cols,diag1,diag2,count);
    return count;
}
`
);


// BATCH 12: GRAPH FAMILY DIVERSITY

addPair(
    "graph-005", "eff-039",
    "Weighted Shortest Path",
    "weighted-shortest-path",
    8,
    "Find shortest path distances from a source in a directed graph with nonnegative edge weights. Graph Shortest Path Dijkstra. Valid vertices and distances below 1e18. Return -1 for unreachable vertices.",
    "Repeated Edge Relaxation",
    "Dijkstra With Min Heap",
    `
vector<long long> solve(
    int n, vector<vector<int>>& edges, int src
) {
    const long long INF = 1000000000000000000LL;
    vector<long long> dist(n, INF);
    dist[src] = 0;

    for (int i = 0; i < n-1; i++) {
        bool changed = false;

        for (auto& e : edges) {
            int u = e[0], v = e[1], w = e[2];

            if (dist[u] != INF &&
                dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                changed = true;
            }
        }

        if (!changed) break;
    }

    for (long long& x : dist)
        if (x == INF) x = -1;

    return dist;
}
`,
    `
vector<long long> solve(
    int n, vector<vector<int>>& edges, int src
) {
    const long long INF = 1000000000000000000LL;

    vector<vector<pair<int,int>>> adj(n);

    for (auto& e : edges)
        adj[e[0]].push_back({e[1], e[2]});

    vector<long long> dist(n, INF);

    typedef pair<long long,int> State;

    priority_queue<
        State, vector<State>, greater<State>
    > pq;

    dist[src] = 0;
    pq.push({0, src});

    while (!pq.empty()) {
        State cur = pq.top();
        pq.pop();

        long long d = cur.first;
        int u = cur.second;

        if (d != dist[u]) continue;

        for (auto& e : adj[u]) {
            int v = e.first;
            int w = e.second;

            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.push({dist[v], v});
            }
        }
    }

    for (long long& x : dist)
        if (x == INF) x = -1;

    return dist;
}
`
);

addPair(
    "graph-006", "eff-040",
    "Course Schedule Feasibility",
    "topological-sorting",
    8,
    "Determine whether all courses can be completed given directed prerequisite edges from prerequisite to dependent course. Graph Topological Sorting. Valid vertices.",
    "Repeated Prerequisite Scanning",
    "Kahn Topological Sorting",
    `
bool solve(int n, vector<vector<int>>& edges) {
    vector<int> done(n, 0);

    for (int step = 0; step < n; step++) {
        int selected = -1;

        for (int v = 0; v < n; v++) {
            if (done[v]) continue;

            bool ready = true;

            for (auto& e : edges) {
                if (e[1] == v && !done[e[0]]) {
                    ready = false;
                    break;
                }
            }

            if (ready) {
                selected = v;
                break;
            }
        }

        if (selected == -1) return false;
        done[selected] = 1;
    }

    return true;
}
`,
    `
bool solve(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);
    vector<int> indegree(n, 0);

    for (auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        indegree[e[1]]++;
    }

    queue<int> q;

    for (int i = 0; i < n; i++)
        if (indegree[i] == 0) q.push(i);

    int completed = 0;

    while (!q.empty()) {
        int u = q.front();
        q.pop();

        completed++;

        for (int v : adj[u]) {
            if (--indegree[v] == 0)
                q.push(v);
        }
    }

    return completed == n;
}
`
);

addPair(
    "graph-007", "eff-041",
    "First Redundant Connection",
    "incremental-connectivity",
    8,
    "Process undirected edges in order and return the first edge whose endpoints are already connected. Return an empty vector if none exists. Graph Disjoint Set Union. Vertices from 0 to n-1.",
    "Repeated DFS Connectivity Check",
    "Union Find With Path Compression",
    `
bool dfs(int u, int target,
         vector<vector<int>>& adj,
         vector<int>& visited) {
    if (u == target) return true;

    visited[u] = 1;

    for (int v : adj[u]) {
        if (!visited[v] &&
            dfs(v, target, adj, visited))
            return true;
    }

    return false;
}

vector<int> solve(
    int n, vector<vector<int>>& edges
) {
    vector<vector<int>> adj(n);

    for (auto& e : edges) {
        int u = e[0], v = e[1];
        vector<int> visited(n, 0);

        if (dfs(u, v, adj, visited))
            return e;

        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    return {};
}
`,
    `
int findRoot(int x, vector<int>& parent) {
    if (parent[x] != x)
        parent[x] = findRoot(parent[x], parent);

    return parent[x];
}

vector<int> solve(
    int n, vector<vector<int>>& edges
) {
    vector<int> parent(n), sz(n, 1);
    iota(parent.begin(), parent.end(), 0);

    for (auto& e : edges) {
        int u = findRoot(e[0], parent);
        int v = findRoot(e[1], parent);

        if (u == v) return e;

        if (sz[u] < sz[v]) swap(u, v);

        parent[v] = u;
        sz[u] += sz[v];
    }

    return {};
}
`
);

addPair(
    "graph-008", "eff-042",
    "Minimum Spanning Tree Cost",
    "minimum-spanning-tree",
    8,
    "Find the minimum spanning tree cost of a connected undirected weighted graph with n >= 1. Graph Minimum Spanning Tree Kruskal Disjoint Set Union. Valid vertices and total cost fits in long long.",
    "Kruskal With Component Relabeling",
    "Kruskal With Union Find",
    `
long long solve(
    int n, vector<vector<int>> edges
) {
    sort(edges.begin(), edges.end(),
        [](const vector<int>& a,
           const vector<int>& b) {
            return a[2] < b[2];
        });

    vector<int> component(n);
    iota(component.begin(), component.end(), 0);

    long long cost = 0;
    int used = 0;

    for (auto& e : edges) {
        int a = component[e[0]];
        int b = component[e[1]];

        if (a == b) continue;

        for (int i = 0; i < n; i++) {
            if (component[i] == b)
                component[i] = a;
        }

        cost += e[2];

        if (++used == n-1) break;
    }

    return cost;
}
`,
    `
int findRoot(int x, vector<int>& parent) {
    if (parent[x] != x)
        parent[x] = findRoot(parent[x], parent);

    return parent[x];
}

long long solve(
    int n, vector<vector<int>> edges
) {
    sort(edges.begin(), edges.end(),
        [](const vector<int>& a,
           const vector<int>& b) {
            return a[2] < b[2];
        });

    vector<int> parent(n), sz(n, 1);
    iota(parent.begin(), parent.end(), 0);

    long long cost = 0;
    int used = 0;

    for (auto& e : edges) {
        int u = findRoot(e[0], parent);
        int v = findRoot(e[1], parent);

        if (u == v) continue;

        if (sz[u] < sz[v]) swap(u, v);

        parent[v] = u;
        sz[u] += sz[v];

        cost += e[2];

        if (++used == n-1) break;
    }

    return cost;
}
`
);


// BATCH 12A: BINARY SEARCH EXPANSION

addPair(
    "bin-005", "eff-043",
    "Find Peak Element", "peak-element", 2,
    "Find any peak index in a nonempty array with unequal adjacent elements. Outside boundaries are negative infinity. Arrays Binary Search.",
    "Sequential Peak Search", "Binary Search on Slope",
    `
int solve(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n; i++) {
        if ((i == 0 || a[i] > a[i-1]) &&
            (i == n-1 || a[i] > a[i+1]))
            return i;
    }
    return -1;
}
`,
    `
int solve(vector<int>& a) {
    int left = 0, right = a.size()-1;
    while (left < right) {
        int mid = left + (right-left)/2;
        if (a[mid] < a[mid+1])
            left = mid+1;
        else
            right = mid;
    }
    return left;
}
`
);

addPair(
    "bin-006", "eff-044",
    "Search Rotated Sorted Array", "rotated-array-search", 2,
    "Find target index or return -1 in a rotated ascending array of distinct integers. Arrays Binary Search.",
    "Linear Search", "Modified Binary Search",
    `
int solve(vector<int>& a, int target) {
    for (int i = 0; i < (int)a.size(); i++) {
        if (a[i] == target) return i;
    }
    return -1;
}
`,
    `
int solve(vector<int>& a, int target) {
    int left = 0, right = (int)a.size()-1;
    while (left <= right) {
        int mid = left + (right-left)/2;
        if (a[mid] == target) return mid;
        if (a[left] <= a[mid]) {
            if (a[left] <= target && target < a[mid])
                right = mid-1;
            else
                left = mid+1;
        } else {
            if (a[mid] < target && target <= a[right])
                left = mid+1;
            else
                right = mid-1;
        }
    }
    return -1;
}
`
);

addPair(
    "bin-007", "eff-045",
    "Search Sorted Matrix", "sorted-matrix-search", 2,
    "Search a nonempty rectangular matrix sorted in row-major order. Total element count fits int. Arrays Matrix Binary Search.",
    "Full Matrix Scan", "Flattened Binary Search",
    `
bool solve(vector<vector<int>>& a, int target) {
    for (int i = 0; i < (int)a.size(); i++) {
        for (int j = 0; j < (int)a[i].size(); j++) {
            if (a[i][j] == target) return true;
        }
    }
    return false;
}
`,
    `
bool solve(vector<vector<int>>& a, int target) {
    int cols = a[0].size();
    int left = 0, right = a.size()*cols-1;
    while (left <= right) {
        int mid = left + (right-left)/2;
        int value = a[mid/cols][mid%cols];
        if (value == target) return true;
        if (value < target)
            left = mid+1;
        else
            right = mid-1;
    }
    return false;
}
`
);

addPair(
    "bin-008", "eff-046",
    "Missing Number in Sorted Array", "sorted-missing-number", 2,
    "An ascending array of n distinct integers from 0 through n contains exactly one missing number. Return the missing value. Arrays Binary Search.",
    "Sequential Index Comparison", "Binary Search on Index",
    `
int solve(vector<int>& a) {
    for (int i = 0; i < (int)a.size(); i++) {
        if (a[i] != i) return i;
    }
    return a.size();
}
`,
    `
int solve(vector<int>& a) {
    int left = 0, right = a.size();
    while (left < right) {
        int mid = left + (right-left)/2;
        if (a[mid] == mid)
            left = mid+1;
        else
            right = mid;
    }
    return left;
}
`
);

addPair(
    "bin-009", "eff-047",
    "Minimum Processing Speed", "capacity-search", 2,
    "Find minimum integer processing speed to finish positive workloads within h hours. Each workload requires ceil(workload/speed) hours. Nonempty workloads, h at least workload count. Binary Search on Answer.",
    "Sequential Speed Enumeration", "Binary Search on Speed",
    `
bool feasible(vector<int>& a, int speed, int h) {
    long long hours = 0;
    for (int x : a)
        hours += (x-1)/speed+1;
    return hours <= h;
}

int solve(vector<int>& a, int h) {
    int limit = *max_element(a.begin(), a.end());
    for (int speed = 1; speed < limit; speed++) {
        if (feasible(a, speed, h)) return speed;
    }
    return limit;
}
`,
    `
bool feasible(vector<int>& a, int speed, int h) {
    long long hours = 0;
    for (int x : a)
        hours += (x-1)/speed+1;
    return hours <= h;
}

int solve(vector<int>& a, int h) {
    int left = 1;
    int right = *max_element(a.begin(), a.end());
    while (left < right) {
        int mid = left + (right-left)/2;
        if (feasible(a, mid, h))
            right = mid;
        else
            left = mid+1;
    }
    return left;
}
`
);

addPair(
    "bin-010", "eff-048",
    "Maximum Equal Allocation", "capacity-search", 2,
    "Given positive pile sizes, split piles into equal-sized portions for k recipients. Portions cannot combine different piles. Return maximum feasible portion size or zero. Nonempty piles, k positive. Binary Search on Answer.",
    "Sequential Portion Enumeration", "Binary Search on Allocation",
    `
bool feasible(vector<int>& a, int size, long long k) {
    long long count = 0;
    for (int x : a) {
        count += x/size;
        if (count >= k) return true;
    }
    return false;
}

int solve(vector<int>& a, long long k) {
    int limit = *max_element(a.begin(), a.end());
    for (int size = limit; size >= 1; size--) {
        if (feasible(a, size, k)) return size;
    }
    return 0;
}
`,
    `
bool feasible(vector<int>& a, int size, long long k) {
    long long count = 0;
    for (int x : a) {
        count += x/size;
        if (count >= k) return true;
    }
    return false;
}

int solve(vector<int>& a, long long k) {
    int left = 1;
    int right = *max_element(a.begin(), a.end());
    int answer = 0;
    while (left <= right) {
        int mid = left + (right-left)/2;
        if (feasible(a, mid, k)) {
            answer = mid;
            if (mid == right) break;
            left = mid+1;
        } else {
            right = mid-1;
        }
    }
    return answer;
}
`
);


// BATCH 12B: TWO POINTER AND SLIDING WINDOW

addPair(
    "window-005", "eff-049",
    "Longest Unique Substring", "unique-substring", 6,
    "Find the maximum length of a substring without repeated characters. Input contains ASCII characters. Strings Sliding Window Hashing.",
    "Repeated Substring Exploration", "Variable Sliding Window",
    `
int solve(string s) {
    int best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        unordered_set<char> seen;
        for (int j = i; j < (int)s.size(); j++) {
            if (seen.count(s[j])) break;
            seen.insert(s[j]);
            best = max(best, j-i+1);
        }
    }
    return best;
}
`,
    `
int solve(string s) {
    unordered_map<char,int> freq;
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        freq[s[right]]++;
        while (freq[s[right]] > 1) {
            freq[s[left]]--;
            left++;
        }
        best = max(best, right-left+1);
    }
    return best;
}
`
);

addPair(
    "window-006", "eff-050",
    "Maximum Consecutive Ones III", "subarray-window", 6,
    "Find longest contiguous subarray of a binary array containing at most k zeros. k is nonnegative. Arrays Sliding Window Two Pointer.",
    "Nested Subarray Enumeration", "Variable Sliding Window",
    `
int solve(vector<int>& a, int k) {
    int best = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        int zeros = 0;
        for (int j = i; j < (int)a.size(); j++) {
            if (a[j] == 0) zeros++;
            if (zeros > k) break;
            best = max(best, j-i+1);
        }
    }
    return best;
}
`,
    `
int solve(vector<int>& a, int k) {
    int left = 0, zeros = 0, best = 0;
    for (int right = 0; right < (int)a.size(); right++) {
        if (a[right] == 0) zeros++;
        while (zeros > k) {
            if (a[left] == 0) zeros--;
            left++;
        }
        best = max(best, right-left+1);
    }
    return best;
}
`
);

addPair(
    "window-007", "eff-051",
    "Squares of Sorted Array", "sorted-squares", 6,
    "Return squares of an ascending array in ascending order. Absolute values at most 10000. Arrays Sorting Two Pointer.",
    "Square and Sort", "Opposite End Two Pointers",
    `
vector<int> solve(vector<int>& a) {
    vector<int> result;
    for (int x : a)
        result.push_back(x*x);
    sort(result.begin(), result.end());
    return result;
}
`,
    `
vector<int> solve(vector<int>& a) {
    int n = a.size();
    vector<int> result(n);
    int left = 0, right = n-1;
    for (int pos = n-1; pos >= 0; pos--) {
        int x = a[left]*a[left];
        int y = a[right]*a[right];
        if (x > y) {
            result[pos] = x;
            left++;
        } else {
            result[pos] = y;
            right--;
        }
    }
    return result;
}
`
);

addPair(
    "window-008", "eff-052",
    "Subsequence Matching", "subsequence-matching", 6,
    "Determine whether string s is a subsequence of string t. Strings Two Pointer.",
    "Repeated Prefix Removal", "Forward Two Pointers",
    `
bool solve(string s, string t) {
    while (!s.empty() && !t.empty()) {
        if (s[0] == t[0])
            s.erase(s.begin());
        t.erase(t.begin());
    }
    return s.empty();
}
`,
    `
bool solve(string s, string t) {
    int i = 0, j = 0;
    while (i < (int)s.size() && j < (int)t.size()) {
        if (s[i] == t[j]) i++;
        j++;
    }
    return i == (int)s.size();
}
`
);

addPair(
    "window-009", "eff-053",
    "Valid Palindrome", "palindrome-check", 6,
    "Determine whether a string reads identically forward and backward. Compare all characters exactly. Strings Two Pointer.",
    "Repeated Character Removal", "Opposite End Two Pointers",
    `
bool solve(string s) {
    while (s.size() > 1) {
        if (s.front() != s.back())
            return false;
        s.erase(s.begin());
        s.pop_back();
    }
    return true;
}
`,
    `
bool solve(string s) {
    int left = 0, right = (int)s.size()-1;
    while (left < right) {
        if (s[left] != s[right])
            return false;
        left++;
        right--;
    }
    return true;
}
`
);

addPair(
    "window-010", "eff-054",
    "Minimum Difference Pair", "sorted-pair-difference", 6,
    "Find minimum absolute difference between one element from each of two nonempty ascending arrays. Arrays Two Pointer.",
    "Exhaustive Pair Comparison", "Sorted Two Pointer Traversal",
    `
long long solve(vector<int>& a, vector<int>& b) {
    long long best = LLONG_MAX;
    for (int i = 0; i < (int)a.size(); i++) {
        for (int j = 0; j < (int)b.size(); j++) {
            long long diff = abs((long long)a[i]-b[j]);
            best = min(best, diff);
        }
    }
    return best;
}
`,
    `
long long solve(vector<int>& a, vector<int>& b) {
    int i = 0, j = 0;
    long long best = LLONG_MAX;
    while (i < (int)a.size() && j < (int)b.size()) {
        long long diff = abs((long long)a[i]-b[j]);
        best = min(best, diff);
        if (diff == 0) return 0;
        if (a[i] < b[j])
            i++;
        else
            j++;
    }
    return best;
}
`
);

addPair(
    "window-011", "eff-055",
    "Triplet Sum Existence", "triplet-sum", 6,
    "Determine whether three distinct array indices have values summing to target. Arrays Sorting Two Pointer.",
    "Triple Nested Enumeration", "Sorting and Two Pointers",
    `
bool solve(vector<int> a, int target) {
    int n = a.size();
    for (int i = 0; i < n; i++) {
        for (int j = i+1; j < n; j++) {
            for (int k = j+1; k < n; k++) {
                long long sum = (long long)a[i]+a[j]+a[k];
                if (sum == target) return true;
            }
        }
    }
    return false;
}
`,
    `
bool solve(vector<int> a, int target) {
    sort(a.begin(), a.end());
    int n = a.size();
    for (int i = 0; i < n-2; i++) {
        int left = i+1, right = n-1;
        while (left < right) {
            long long sum = (long long)a[i]+a[left]+a[right];
            if (sum == target) return true;
            if (sum < target)
                left++;
            else
                right--;
        }
    }
    return false;
}
`
);

addPair(
    "window-012", "eff-056",
    "Longest Bounded Frequency Substring", "unique-substring", 6,
    "Find longest substring in which each character occurs at most k times. ASCII input and positive k. Strings Hashing Sliding Window.",
    "Repeated Frequency Counting", "Frequency Based Sliding Window",
    `
int solve(string s, int k) {
    int best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        unordered_map<char,int> freq;
        for (int j = i; j < (int)s.size(); j++) {
            freq[s[j]]++;
            if (freq[s[j]] > k) break;
            best = max(best, j-i+1);
        }
    }
    return best;
}
`,
    `
int solve(string s, int k) {
    unordered_map<char,int> freq;
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        freq[s[right]]++;
        while (freq[s[right]] > k) {
            freq[s[left]]--;
            left++;
        }
        best = max(best, right-left+1);
    }
    return best;
}
`
);


// BATCH 12C: BACKTRACKING AND PRUNING

addPair(
    "backtrack-004", "eff-057",
    "Palindrome Partition Count", "palindrome-partitioning", 9,
    "Count partitions of a nonempty string into palindromic substrings. String length at most 20. Backtracking Recursion Pruning.",
    "Validate Complete Partitions", "Early Palindrome Pruning",
    `
bool palindrome(string s) {
    string t = s;
    reverse(t.begin(), t.end());
    return s == t;
}

int explore(string& s, int pos, vector<string>& parts) {
    if (pos == (int)s.size()) {
        for (string p : parts) {
            if (!palindrome(p)) return 0;
        }
        return 1;
    }

    int total = 0;
    for (int end = pos; end < (int)s.size(); end++) {
        parts.push_back(s.substr(pos, end-pos+1));
        total += explore(s, end+1, parts);
        parts.pop_back();
    }
    return total;
}

int solve(string s) {
    vector<string> parts;
    return explore(s, 0, parts);
}
`,
    `
bool palindrome(string& s, int left, int right) {
    while (left < right) {
        if (s[left++] != s[right--]) return false;
    }
    return true;
}

int explore(string& s, int pos) {
    if (pos == (int)s.size()) return 1;

    int total = 0;
    for (int end = pos; end < (int)s.size(); end++) {
        if (!palindrome(s, pos, end)) continue;
        total += explore(s, end+1);
    }
    return total;
}

int solve(string s) {
    return explore(s, 0);
}
`
);

addPair(
    "backtrack-005", "eff-058",
    "Combination Sum Count", "positive-subset-search", 9,
    "Count index subsets whose values sum to target. Each positive integer can be selected once. Duplicate values represent distinct indices. At most 25 elements, target nonnegative, total sum fits int. Backtracking Pruning.",
    "Exhaustive Subset Enumeration", "Target Based Pruning",
    `
int explore(vector<int>& a, int i, int sum, int target) {
    if (i == (int)a.size())
        return sum == target;

    return explore(a, i+1, sum+a[i], target)
         + explore(a, i+1, sum, target);
}

int solve(vector<int>& a, int target) {
    return explore(a, 0, 0, target);
}
`,
    `
int explore(vector<int>& a, int start, int remaining) {
    if (remaining == 0) return 1;

    int total = 0;
    for (int i = start; i < (int)a.size(); i++) {
        if (a[i] > remaining) break;
        total += explore(a, i+1, remaining-a[i]);
    }
    return total;
}

int solve(vector<int> a, int target) {
    sort(a.begin(), a.end());
    return explore(a, 0, target);
}
`
);

addPair(
    "backtrack-006", "eff-059",
    "Word Search", "grid-word-search", 9,
    "Determine whether a nonempty word exists along orthogonally adjacent cells of a nonempty rectangular character grid without reusing cells. Backtracking DFS Pruning.",
    "Exhaustive Path Construction", "Character Based Pruning",
    `
bool explore(vector<vector<char>>& board,
             vector<vector<int>>& used,
             int r, int c, string path, string& word) {

    int m = board.size(), n = board[0].size();

    if (r < 0 || c < 0 || r >= m || c >= n)
        return false;
    if (used[r][c]) return false;

    path += board[r][c];

    if (path.size() == word.size())
        return path == word;

    used[r][c] = 1;

    bool found =
        explore(board, used, r+1, c, path, word) ||
        explore(board, used, r-1, c, path, word) ||
        explore(board, used, r, c+1, path, word) ||
        explore(board, used, r, c-1, path, word);

    used[r][c] = 0;
    return found;
}

bool solve(vector<vector<char>>& board, string word) {
    int m = board.size(), n = board[0].size();
    vector<vector<int>> used(m, vector<int>(n, 0));

    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (explore(board, used, r, c, "", word))
                return true;
        }
    }
    return false;
}
`,
    `
bool explore(vector<vector<char>>& board,
             vector<vector<int>>& used,
             int r, int c, int pos, string& word) {

    int m = board.size(), n = board[0].size();

    if (r < 0 || c < 0 || r >= m || c >= n)
        return false;
    if (used[r][c] || board[r][c] != word[pos])
        return false;

    if (pos == (int)word.size()-1)
        return true;

    used[r][c] = 1;

    bool found =
        explore(board, used, r+1, c, pos+1, word) ||
        explore(board, used, r-1, c, pos+1, word) ||
        explore(board, used, r, c+1, pos+1, word) ||
        explore(board, used, r, c-1, pos+1, word);

    used[r][c] = 0;
    return found;
}

bool solve(vector<vector<char>>& board, string word) {
    int m = board.size(), n = board[0].size();
    vector<vector<int>> used(m, vector<int>(n, 0));

    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (explore(board, used, r, c, 0, word))
                return true;
        }
    }
    return false;
}
`
);

addPair(
    "backtrack-007", "eff-060",
    "Subset Sum Feasibility", "positive-subset-search", 9,
    "Determine whether a subset of positive integers sums to a nonnegative target. Each element may be used once. Total sum fits int. Backtracking Pruning.",
    "Exhaustive Include Exclude", "Remaining Sum Pruning",
    `
bool explore(vector<int>& a, int i, int sum, int target) {
    if (i == (int)a.size())
        return sum == target;

    return explore(a, i+1, sum+a[i], target)
        || explore(a, i+1, sum, target);
}

bool solve(vector<int>& a, int target) {
    return explore(a, 0, 0, target);
}
`,
    `
bool explore(vector<int>& a, vector<int>& suffix,
             int i, int remaining) {

    if (remaining == 0) return true;

    if (i == (int)a.size() ||
        remaining < 0 ||
        suffix[i] < remaining)
        return false;

    return explore(a, suffix, i+1, remaining-a[i])
        || explore(a, suffix, i+1, remaining);
}

bool solve(vector<int>& a, int target) {
    int n = a.size();
    vector<int> suffix(n+1, 0);

    for (int i = n-1; i >= 0; i--)
        suffix[i] = suffix[i+1]+a[i];

    return explore(a, suffix, 0, target);
}
`
);

addPair(
    "backtrack-008", "eff-061",
    "Graph Coloring Feasibility", "graph-coloring", 9,
    "Determine whether a simple undirected graph represented by a symmetric adjacency matrix can be colored using at most k colors. Adjacent vertices must have different colors. No self loops, k positive. Graph Backtracking Pruning.",
    "Exhaustive Color Assignment", "Incremental Conflict Checking",
    `
bool explore(vector<vector<int>>& graph,
             vector<int>& color, int v, int k) {

    int n = graph.size();

    if (v == n) {
        for (int i = 0; i < n; i++) {
            for (int j = i+1; j < n; j++) {
                if (graph[i][j] && color[i] == color[j])
                    return false;
            }
        }
        return true;
    }

    for (int c = 1; c <= k; c++) {
        color[v] = c;
        if (explore(graph, color, v+1, k))
            return true;
    }
    return false;
}

bool solve(vector<vector<int>>& graph, int k) {
    vector<int> color(graph.size(), 0);
    return explore(graph, color, 0, k);
}
`,
    `
bool explore(vector<vector<int>>& graph,
             vector<int>& color, int v, int k) {

    int n = graph.size();
    if (v == n) return true;

    for (int c = 1; c <= k; c++) {
        bool valid = true;

        for (int u = 0; u < v; u++) {
            if (graph[v][u] && color[u] == c) {
                valid = false;
                break;
            }
        }

        if (!valid) continue;

        color[v] = c;

        if (explore(graph, color, v+1, k))
            return true;

        color[v] = 0;
    }
    return false;
}

bool solve(vector<vector<int>>& graph, int k) {
    vector<int> color(graph.size(), 0);
    return explore(graph, color, 0, k);
}
`
);

addPair(
    "backtrack-009", "eff-062",
    "Restore IP Address Count", "ip-address-partitioning", 9,
    "Count valid IPv4 addresses obtainable by inserting three dots into a digit string of length at most 12. Each segment is 0 to 255 without leading zeros except zero itself. Backtracking Pruning.",
    "Exhaustive Segment Partitioning", "Segment Validation Pruning",
    `
bool valid(string part) {
    if (part.empty() || part.size() > 3)
        return false;
    if (part.size() > 1 && part[0] == '0')
        return false;
    return stoi(part) <= 255;
}

int explore(string& s, int pos, vector<string>& parts) {
    if (pos == (int)s.size()) {
        if (parts.size() != 4) return 0;

        for (string part : parts) {
            if (!valid(part)) return 0;
        }
        return 1;
    }

    int total = 0;

    for (int end = pos; end < (int)s.size(); end++) {
        parts.push_back(s.substr(pos, end-pos+1));
        total += explore(s, end+1, parts);
        parts.pop_back();
    }
    return total;
}

int solve(string s) {
    vector<string> parts;
    return explore(s, 0, parts);
}
`,
    `
int explore(string& s, int pos, int segments) {
    int remaining = (int)s.size()-pos;
    int needed = 4-segments;

    if (remaining < needed || remaining > 3*needed)
        return 0;

    if (segments == 4)
        return pos == (int)s.size();

    int total = 0, value = 0;

    for (int len = 1;
         len <= 3 && pos+len <= (int)s.size();
         len++) {

        if (len > 1 && s[pos] == '0') break;

        value = value*10 + s[pos+len-1]-'0';

        if (value > 255) break;

        total += explore(s, pos+len, segments+1);
    }
    return total;
}

int solve(string s) {
    return explore(s, 0, 0);
}
`
);


// BATCH 12D: HEAP OPTIMIZATION

addPair(
    "heap-005", "eff-063",
    "Merge K Sorted Arrays", "k-way-merge", 7,
    "Merge k ascending arrays into one ascending array. Individual arrays may be empty. Arrays Heap Priority Queue.",
    "Repeated Minimum Search", "Min Heap K Way Merge",
    `
vector<int> solve(vector<vector<int>>& a) {
    int k = a.size();
    vector<int> pos(k, 0);
    vector<int> result;

    while (true) {
        int best = -1;

        for (int i = 0; i < k; i++) {
            if (pos[i] == (int)a[i].size())
                continue;

            if (best == -1 ||
                a[i][pos[i]] < a[best][pos[best]])
                best = i;
        }

        if (best == -1) break;

        result.push_back(a[best][pos[best]]);
        pos[best]++;
    }

    return result;
}
`,
    `
vector<int> solve(vector<vector<int>>& a) {
    typedef tuple<int,int,int> Item;

    priority_queue<Item, vector<Item>, greater<Item>> pq;

    for (int i = 0; i < (int)a.size(); i++) {
        if (!a[i].empty())
            pq.push(make_tuple(a[i][0], i, 0));
    }

    vector<int> result;

    while (!pq.empty()) {
        Item item = pq.top();
        pq.pop();

        int value = get<0>(item);
        int row = get<1>(item);
        int col = get<2>(item);

        result.push_back(value);

        if (col+1 < (int)a[row].size()) {
            pq.push(make_tuple(
                a[row][col+1], row, col+1
            ));
        }
    }

    return result;
}
`
);

addPair(
    "heap-006", "eff-064",
    "Top K Frequent Elements", "frequency-selection", 7,
    "Return the k most frequent distinct integers in descending frequency order. Break ties by larger integer first. k is positive and at most the distinct element count. Hashing Heap.",
    "Repeated Maximum Frequency Search", "Bounded Min Heap",
    `
vector<int> solve(vector<int>& a, int k) {
    unordered_map<int,int> freq;

    for (int x : a)
        freq[x]++;

    vector<int> result;

    for (int i = 0; i < k; i++) {
        pair<int,int> best = make_pair(-1, 0);

        for (auto p : freq) {
            pair<int,int> candidate =
                make_pair(p.second, p.first);

            if (candidate > best)
                best = candidate;
        }

        result.push_back(best.second);
        freq.erase(best.second);
    }

    return result;
}
`,
    `
vector<int> solve(vector<int>& a, int k) {
    unordered_map<int,int> freq;

    for (int x : a)
        freq[x]++;

    typedef pair<int,int> Item;

    priority_queue<Item, vector<Item>, greater<Item>> pq;

    for (auto p : freq) {
        pq.push(make_pair(p.second, p.first));

        if ((int)pq.size() > k)
            pq.pop();
    }

    vector<int> result;

    while (!pq.empty()) {
        result.push_back(pq.top().second);
        pq.pop();
    }

    reverse(result.begin(), result.end());
    return result;
}
`
);

addPair(
    "heap-007", "eff-065",
    "Running Median", "streaming-median", 7,
    "Return the median after each integer insertion into a stream. For even counts use the arithmetic mean of the middle two elements. Heap Priority Queue.",
    "Repeated Prefix Sorting", "Balanced Two Heaps",
    `
vector<double> solve(vector<int>& a) {
    vector<int> seen;
    vector<double> result;

    for (int x : a) {
        seen.push_back(x);
        sort(seen.begin(), seen.end());

        int n = seen.size();

        if (n % 2)
            result.push_back(seen[n/2]);
        else
            result.push_back(
                ((double)seen[n/2-1]+seen[n/2])/2.0
            );
    }

    return result;
}
`,
    `
vector<double> solve(vector<int>& a) {
    priority_queue<int> lower;

    priority_queue<int, vector<int>, greater<int>> upper;

    vector<double> result;

    for (int x : a) {
        if (lower.empty() || x <= lower.top())
            lower.push(x);
        else
            upper.push(x);

        if (lower.size() > upper.size()+1) {
            upper.push(lower.top());
            lower.pop();
        }

        if (upper.size() > lower.size()) {
            lower.push(upper.top());
            upper.pop();
        }

        if (lower.size() == upper.size()) {
            result.push_back(
                ((double)lower.top()+upper.top())/2.0
            );
        } else {
            result.push_back(lower.top());
        }
    }

    return result;
}
`
);

addPair(
    "heap-008", "eff-066",
    "K Closest Points", "order-statistic-selection", 7,
    "Return k points closest to the origin, ordered by squared distance then x then y ascending. Each point has two coordinates with absolute values at most one million. k positive and at most n. Prefer bounded selection storage for small k. Heap.",
    "Full Sorting", "Bounded Max Heap",
    `
vector<vector<int>> solve(vector<vector<int>>& points,
                          int k) {

    typedef tuple<long long,int,int> Item;
    vector<Item> items;

    for (auto& p : points) {
        long long d =
            1LL*p[0]*p[0] + 1LL*p[1]*p[1];

        items.push_back(make_tuple(d, p[0], p[1]));
    }

    sort(items.begin(), items.end());

    vector<vector<int>> result;

    for (int i = 0; i < k; i++) {
        result.push_back({
            get<1>(items[i]),
            get<2>(items[i])
        });
    }

    return result;
}
`,
    `
vector<vector<int>> solve(vector<vector<int>>& points,
                          int k) {

    typedef tuple<long long,int,int> Item;
    priority_queue<Item> pq;

    for (auto& p : points) {
        long long d =
            1LL*p[0]*p[0] + 1LL*p[1]*p[1];

        pq.push(make_tuple(d, p[0], p[1]));

        if ((int)pq.size() > k)
            pq.pop();
    }

    vector<vector<int>> result;

    while (!pq.empty()) {
        Item item = pq.top();
        pq.pop();

        result.push_back({
            get<1>(item),
            get<2>(item)
        });
    }

    reverse(result.begin(), result.end());
    return result;
}
`
);

addPair(
    "heap-009", "eff-067",
    "Minimum Meeting Rooms", "interval-resource-allocation", 7,
    "Find the minimum number of rooms needed for meetings represented by start and end times. Each start is strictly less than end. A room can be reused when its previous meeting ends at or before the next start. Sorting Heap Greedy.",
    "Repeated Room Availability Scan", "Min Heap Room Scheduling",
    `
int solve(vector<vector<int>> meetings) {
    sort(meetings.begin(), meetings.end());

    vector<int> rooms;

    for (auto& meeting : meetings) {
        int start = meeting[0];
        int end = meeting[1];
        bool assigned = false;

        for (int i = 0; i < (int)rooms.size(); i++) {
            if (rooms[i] <= start) {
                rooms[i] = end;
                assigned = true;
                break;
            }
        }

        if (!assigned)
            rooms.push_back(end);
    }

    return rooms.size();
}
`,
    `
int solve(vector<vector<int>> meetings) {
    sort(meetings.begin(), meetings.end());

    priority_queue<int, vector<int>, greater<int>> pq;

    for (auto& meeting : meetings) {
        int start = meeting[0];
        int end = meeting[1];

        if (!pq.empty() && pq.top() <= start)
            pq.pop();

        pq.push(end);
    }

    return pq.size();
}
`
);


addPair(
    "hash-006", "eff-068",
    "Majority Element",
    "majority-frequency",
    1,
    "Array hashing frequency counting majority element. Nonempty array with a guaranteed majority.",
    "Repeated frequency counting",
    "Hash map frequency counting",
    `
int solve(vector<int>& a) {
    int n = a.size();

    for (int i = 0; i < n; i++) {
        int count = 0;

        for (int j = 0; j < n; j++) {
            if (a[i] == a[j])
                count++;
        }

        if (count > n / 2)
            return a[i];
    }

    return -1;
}
    `,
    `
int solve(vector<int>& a) {
    unordered_map<int, int> freq;

    for (int x : a) {
        freq[x]++;

        if (freq[x] > a.size() / 2)
            return x;
    }

    return -1;
}
    `
);


addPair(
    "hash-007", "eff-069",
    "Longest Consecutive Sequence",
    "consecutive-sequence",
    1,
    "Array hashing consecutive integer sequence. Values between -1000000000 and 1000000000.",
    "Repeated linear membership search",
    "Hash set sequence expansion",
    `
int solve(vector<int>& a) {
    int best = 0;

    for (int x : a) {
        int current = x;
        int length = 1;

        while (
            find(a.begin(), a.end(), current + 1)
            != a.end()
        ) {
            current++;
            length++;
        }

        best = max(best, length);
    }

    return best;
}
    `,
    `
int solve(vector<int>& a) {
    unordered_set<int> values(a.begin(), a.end());

    int best = 0;

    for (int x : values) {
        if (values.count(x - 1))
            continue;

        int current = x;
        int length = 1;

        while (values.count(current + 1)) {
            current++;
            length++;
        }

        best = max(best, length);
    }

    return best;
}
    `
);


addPair(
    "hash-008", "eff-070",
    "Isomorphic Strings",
    "character-bijection",
    1,
    "String hashing character mapping and one-to-one correspondence.",
    "Pairwise character consistency checking",
    "Bidirectional hash mapping",
    `
bool solve(string s, string t) {
    if (s.size() != t.size())
        return false;

    int n = s.size();

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if ((s[i] == s[j]) !=
                (t[i] == t[j]))
                return false;
        }
    }

    return true;
}
    `,
    `
bool solve(string s, string t) {
    if (s.size() != t.size())
        return false;

    unordered_map<char, char> forward;
    unordered_map<char, char> reverseMap;

    for (int i = 0; i < s.size(); i++) {

        char a = s[i];
        char b = t[i];

        if (forward.count(a) &&
            forward[a] != b)
            return false;

        if (reverseMap.count(b) &&
            reverseMap[b] != a)
            return false;

        forward[a] = b;
        reverseMap[b] = a;
    }

    return true;
}
    `
);


addPair(
    "hash-009", "eff-071",
    "Subarray Sum Equals K",
    "prefix-sum-frequency",
    1,
    "Array hashing prefix sum frequency lookup. Negative values allowed. Intermediate sums and answer fit long long.",
    "Nested subarray enumeration",
    "Prefix sum hash map",
    `
long long solve(vector<int>& a, int k) {
    long long answer = 0;
    int n = a.size();

    for (int i = 0; i < n; i++) {
        long long sum = 0;

        for (int j = i; j < n; j++) {
            sum += a[j];

            if (sum == k)
                answer++;
        }
    }

    return answer;
}
    `,
    `
long long solve(vector<int>& a, int k) {
    unordered_map<long long, long long> freq;

    freq[0] = 1;

    long long prefix = 0;
    long long answer = 0;

    for (int x : a) {
        prefix += x;

        if (freq.count(prefix - k))
            answer += freq[prefix - k];

        freq[prefix]++;
    }

    return answer;
}
    `
);


addPair(
    "nested-006", "eff-072",
    "Range Sum Queries",
    "range-sum-queries",
    3,
    "Array range sum queries using prefix aggregation. Each query contains valid inclusive indices.",
    "Repeated range traversal",
    "Prefix sum preprocessing",
    `
vector<long long> solve(
    vector<int>& a,
    vector<vector<int>>& queries
) {
    vector<long long> answer;

    for (auto& q : queries) {
        long long sum = 0;

        for (int i = q[0]; i <= q[1]; i++)
            sum += a[i];

        answer.push_back(sum);
    }

    return answer;
}
    `,
    `
vector<long long> solve(
    vector<int>& a,
    vector<vector<int>>& queries
) {
    int n = a.size();

    vector<long long> prefix(n + 1, 0);

    for (int i = 0; i < n; i++)
        prefix[i + 1] = prefix[i] + a[i];

    vector<long long> answer;

    for (auto& q : queries)
        answer.push_back(
            prefix[q[1] + 1] - prefix[q[0]]
        );

    return answer;
}
    `
);


addPair(
    "nested-007", "eff-073",
    "Range Addition",
    "range-update-aggregation",
    3,
    "Array range addition with inclusive valid update indices and integer increments. Intermediate values fit long long.",
    "Repeated range updates",
    "Difference array",
    `
vector<long long> solve(
    int n,
    vector<vector<int>>& updates
) {
    vector<long long> answer(n, 0);

    for (auto& u : updates) {
        for (int i = u[0]; i <= u[1]; i++)
            answer[i] += u[2];
    }

    return answer;
}
    `,
    `
vector<long long> solve(
    int n,
    vector<vector<int>>& updates
) {
    vector<long long> diff(n + 1, 0);

    for (auto& u : updates) {
        diff[u[0]] += u[2];
        diff[u[1] + 1] -= u[2];
    }

    vector<long long> answer(n, 0);
    long long current = 0;

    for (int i = 0; i < n; i++) {
        current += diff[i];
        answer[i] = current;
    }

    return answer;
}
    `
);


addPair(
    "nested-008", "eff-074",
    "Maximum Weighted Rotation Sum",
    "rotation-aggregation",
    3,
    "Nonempty integer array. Find maximum weighted sum of all cyclic rotations. Weighted sums and intermediate arithmetic fit long long.",
    "Recompute each rotation",
    "Incremental rotation recurrence",
    `
long long solve(vector<int>& a) {
    int n = a.size();
    long long best = LLONG_MIN;

    for (int shift = 0; shift < n; shift++) {
        long long current = 0;

        for (int i = 0; i < n; i++) {
            current += 1LL * i *
                a[(i + shift) % n];
        }

        best = max(best, current);
    }

    return best;
}
    `,
    `
long long solve(vector<int>& a) {
    int n = a.size();

    long long total = 0;
    long long current = 0;

    for (int i = 0; i < n; i++) {
        total += a[i];
        current += 1LL * i * a[i];
    }

    long long best = current;

    for (int shift = 1; shift < n; shift++) {
        current = current - total +
            1LL * n * a[shift - 1];

        best = max(best, current);
    }

    return best;
}
    `
);


addPair(
    "nested-009", "eff-075",
    "Maximum Absolute Difference",
    "absolute-difference-transform",
    3,
    "Nonempty integer array. Maximize absolute difference of values plus absolute difference of indices.",
    "Pairwise enumeration",
    "Mathematical transformation",
    `
long long solve(vector<int>& a) {
    int n = a.size();
    long long best = 0;

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {

            long long value =
                abs(1LL * a[i] - a[j]) +
                abs(1LL * i - j);

            best = max(best, value);
        }
    }

    return best;
}
    `,
    `
long long solve(vector<int>& a) {
    long long maxPlus = LLONG_MIN;
    long long minPlus = LLONG_MAX;

    long long maxMinus = LLONG_MIN;
    long long minMinus = LLONG_MAX;

    for (int i = 0; i < a.size(); i++) {

        long long plus = 1LL * a[i] + i;
        long long minus = 1LL * a[i] - i;

        maxPlus = max(maxPlus, plus);
        minPlus = min(minPlus, plus);

        maxMinus = max(maxMinus, minus);
        minMinus = min(minMinus, minus);
    }

    return max(
        maxPlus - minPlus,
        maxMinus - minMinus
    );
}
    `
);


addPair(
    "nested-010", "eff-076",
    "Left and Right Sum Differences",
    "prefix-suffix-aggregation",
    3,
    "Array prefix and suffix sum differences at each index. Intermediate sums and differences fit long long.",
    "Repeated left and right traversal",
    "Running prefix and suffix aggregation",
    `
vector<long long> solve(vector<int>& a) {
    int n = a.size();

    vector<long long> answer(n);

    for (int i = 0; i < n; i++) {
        long long left = 0;
        long long right = 0;

        for (int j = 0; j < i; j++)
            left += a[j];

        for (int j = i + 1; j < n; j++)
            right += a[j];

        answer[i] = abs(left - right);
    }

    return answer;
}
    `,
    `
vector<long long> solve(vector<int>& a) {
    int n = a.size();

    long long right = 0;
    long long left = 0;

    for (int x : a)
        right += x;

    vector<long long> answer(n);

    for (int i = 0; i < n; i++) {
        right -= a[i];

        answer[i] = abs(left - right);

        left += a[i];
    }

    return answer;
}
    `
);


addPair(
    "nested-011", "eff-077",
    "Count Strictly Increasing Subarrays",
    "increasing-run-count",
    3,
    "Count contiguous strictly increasing subarrays including single element subarrays. Answer fits long long.",
    "Nested subarray enumeration",
    "Incremental increasing run counting",
    `
long long solve(vector<int>& a) {
    int n = a.size();
    long long answer = 0;

    for (int i = 0; i < n; i++) {
        answer++;

        for (int j = i + 1; j < n; j++) {

            if (a[j] <= a[j - 1])
                break;

            answer++;
        }
    }

    return answer;
}
    `,
    `
long long solve(vector<int>& a) {
    long long answer = 0;
    long long length = 0;

    for (int i = 0; i < a.size(); i++) {

        if (i > 0 && a[i] > a[i - 1])
            length++;
        else
            length = 1;

        answer += length;
    }

    return answer;
}
    `
);


addPair(
    "nested-012", "eff-078",
    "Maximum Product Subarray",
    "subarray-product-aggregation",
    3,
    "Nonempty integer array. Find maximum product of a contiguous nonempty subarray. All contiguous products fit long long.",
    "Nested subarray product enumeration",
    "Running minimum and maximum products",
    `
long long solve(vector<int>& a) {
    int n = a.size();

    long long best = LLONG_MIN;

    for (int i = 0; i < n; i++) {
        long long product = 1;

        for (int j = i; j < n; j++) {
            product *= a[j];
            best = max(best, product);
        }
    }

    return best;
}
    `,
    `
long long solve(vector<int>& a) {
    long long currentMax = a[0];
    long long currentMin = a[0];
    long long best = a[0];

    for (int i = 1; i < a.size(); i++) {

        long long x = a[i];

        if (x < 0)
            swap(currentMax, currentMin);

        currentMax = max(x, currentMax * x);
        currentMin = min(x, currentMin * x);

        best = max(best, currentMax);
    }

    return best;
}
    `
);


addPair(
    "sort-006", "eff-079",
    "Sort Binary Array",
    "bounded-value-sorting",
    4,
    "Sort an array containing only zero and one in ascending order. Counting can replace comparison sorting.",
    "Comparison sorting",
    "Counting zeros and ones",
    `
vector<int> solve(vector<int>& a) {
    vector<int> answer = a;

    sort(answer.begin(), answer.end());

    return answer;
}
    `,
    `
vector<int> solve(vector<int>& a) {
    int zeros = 0;

    for (int x : a) {
        if (x == 0)
            zeros++;
    }

    vector<int> answer(a.size(), 1);

    for (int i = 0; i < zeros; i++)
        answer[i] = 0;

    return answer;
}
    `
);


addPair(
    "sort-007", "eff-080",
    "Maximum Adjacent Gap",
    "maximum-sorted-gap",
    4,
    "Find maximum difference between consecutive elements in sorted order. Return zero for fewer than two elements. Integer values are between -1000000000 and 1000000000.",
    "Comparison sorting and adjacent scan",
    "Linear bucket gap computation",
    `
long long solve(vector<int>& a) {
    if (a.size() < 2)
        return 0;

    vector<int> values = a;

    sort(values.begin(), values.end());

    long long answer = 0;

    for (int i = 1; i < values.size(); i++) {
        answer = max(
            answer,
            1LL * values[i] - values[i - 1]
        );
    }

    return answer;
}
    `,
    `
long long solve(vector<int>& a) {
    int n = a.size();

    if (n < 2)
        return 0;

    long long low = *min_element(
        a.begin(), a.end()
    );

    long long high = *max_element(
        a.begin(), a.end()
    );

    if (low == high)
        return 0;

    long long width = max(
        1LL,
        (high - low + n - 2) / (n - 1)
    );

    int count = (high - low) / width + 1;

    vector<long long> bucketMin(
        count, LLONG_MAX
    );

    vector<long long> bucketMax(
        count, LLONG_MIN
    );

    vector<bool> used(count, false);

    for (int x : a) {
        int index = (x - low) / width;

        used[index] = true;

        bucketMin[index] = min(
            bucketMin[index], 1LL * x
        );

        bucketMax[index] = max(
            bucketMax[index], 1LL * x
        );
    }

    long long answer = 0;
    long long previous = low;

    for (int i = 0; i < count; i++) {

        if (!used[i])
            continue;

        answer = max(
            answer,
            bucketMin[i] - previous
        );

        previous = bucketMax[i];
    }

    return answer;
}
    `
);


addPair(
    "sort-008", "eff-081",
    "H-Index",
    "citation-frequency",
    4,
    "Find the largest h such that at least h papers have at least h citations. Citation counts are nonnegative.",
    "Sort citation counts",
    "Bounded frequency buckets",
    `
int solve(vector<int>& citations) {
    vector<int> values = citations;

    sort(
        values.begin(),
        values.end(),
        greater<int>()
    );

    int answer = 0;

    for (int i = 0; i < values.size(); i++) {

        if (values[i] >= i + 1)
            answer = i + 1;
        else
            break;
    }

    return answer;
}
    `,
    `
int solve(vector<int>& citations) {
    int n = citations.size();

    vector<int> buckets(n + 1, 0);

    for (int x : citations)
        buckets[min(x, n)]++;

    int papers = 0;

    for (int h = n; h >= 0; h--) {
        papers += buckets[h];

        if (papers >= h)
            return h;
    }

    return 0;
}
    `
);


addPair(
    "sort-009", "eff-082",
    "Check Arithmetic Progression",
    "arithmetic-progression-check",
    4,
    "Determine whether an integer array can be rearranged into an arithmetic progression. Arrays of length zero, one or two are valid.",
    "Sort and compare adjacent differences",
    "Direct index placement",
    `
bool solve(vector<int>& a) {
    if (a.size() <= 2)
        return true;

    vector<int> values = a;

    sort(values.begin(), values.end());

    long long difference =
        1LL * values[1] - values[0];

    for (int i = 2; i < values.size(); i++) {

        if (1LL * values[i] -
            values[i - 1] != difference)
            return false;
    }

    return true;
}
    `,
    `
bool solve(vector<int>& a) {
    int n = a.size();

    if (n <= 2)
        return true;

    long long low = *min_element(
        a.begin(), a.end()
    );

    long long high = *max_element(
        a.begin(), a.end()
    );

    long long span = high - low;

    if (span == 0)
        return true;

    if (span % (n - 1) != 0)
        return false;

    long long difference = span / (n - 1);

    vector<bool> used(n, false);

    for (int x : a) {
        long long offset = x - low;

        if (offset % difference != 0)
            return false;

        long long index = offset / difference;

        if (index < 0 || index >= n)
            return false;

        if (used[index])
            return false;

        used[index] = true;
    }

    return true;
}
    `
);


addPair(
    "sort-010", "eff-083",
    "Minimum Moves to Equal Elements",
    "minimum-element-aggregation",
    4,
    "Find minimum moves to equalize a nonempty integer array when one move increments all but one element by one. Answer and intermediate arithmetic fit long long.",
    "Sort to obtain minimum",
    "Single pass minimum and sum",
    `
long long solve(vector<int>& a) {
    vector<int> values = a;

    sort(values.begin(), values.end());

    long long answer = 0;

    for (int x : values)
        answer += 1LL * x - values[0];

    return answer;
}
    `,
    `
long long solve(vector<int>& a) {
    long long total = 0;
    int minimum = INT_MAX;

    for (int x : a) {
        total += x;
        minimum = min(minimum, x);
    }

    return total -
        1LL * minimum * a.size();
}
    `
);


addPair(
    "dp-005", "eff-084",
    "Minimum Coin Change",
    "minimum-coin-change",
    5,
    "Dynamic programming minimum coin change. Positive coin denominations, unlimited reuse, amount between zero and 10000. Return minus one if impossible.",
    "Exhaustive recursive coin selection",
    "Bottom-up dynamic programming",
    `
int solve(vector<int>& coins, int amount) {
    if (amount == 0)
        return 0;

    int best = INT_MAX;

    for (int coin : coins) {
        if (coin <= amount) {
            int result = solve(
                coins, amount - coin
            );

            if (result != -1)
                best = min(best, result + 1);
        }
    }

    return best == INT_MAX ? -1 : best;
}
    `,
    `
int solve(vector<int>& coins, int amount) {
    vector<int> dp(amount + 1, amount + 1);

    dp[0] = 0;

    for (int i = 1; i <= amount; i++) {
        for (int coin : coins) {

            if (coin <= i)
                dp[i] = min(
                    dp[i],
                    dp[i - coin] + 1
                );
        }
    }

    return dp[amount] > amount
        ? -1 : dp[amount];
}
    `
);


addPair(
    "dp-006", "eff-085",
    "Unique Grid Paths",
    "grid-path-dp",
    5,
    "Dynamic programming count paths in an m by n grid moving only right or down. Positive dimensions. All path counts fit long long.",
    "Recursive path enumeration",
    "One-dimensional dynamic programming",
    `
long long solve(int m, int n) {
    if (m == 1 || n == 1)
        return 1;

    return solve(m - 1, n) +
           solve(m, n - 1);
}
    `,
    `
long long solve(int m, int n) {
    if (n > m)
        swap(m, n);

    vector<long long> dp(n, 1);

    for (int i = 1; i < m; i++) {
        for (int j = 1; j < n; j++) {
            dp[j] += dp[j - 1];
        }
    }

    return dp[n - 1];
}
    `
);


addPair(
    "dp-007", "eff-086",
    "Minimum Grid Path Sum",
    "grid-path-dp",
    5,
    "Dynamic programming minimum path sum in a nonempty rectangular grid with nonnegative values. Move only right or down. All path sums fit long long.",
    "Recursive exploration of grid paths",
    "Two-dimensional dynamic programming",
    `
long long path(
    vector<vector<int>>& grid,
    int i,
    int j
) {
    if (i == 0 && j == 0)
        return grid[0][0];

    if (i == 0)
        return grid[i][j] +
            path(grid, i, j - 1);

    if (j == 0)
        return grid[i][j] +
            path(grid, i - 1, j);

    return grid[i][j] + min(
        path(grid, i - 1, j),
        path(grid, i, j - 1)
    );
}

long long solve(vector<vector<int>>& grid) {
    return path(
        grid,
        grid.size() - 1,
        grid[0].size() - 1
    );
}
    `,
    `
long long solve(vector<vector<int>>& grid) {
    int m = grid.size();
    int n = grid[0].size();

    vector<vector<long long>> dp(
        m, vector<long long>(n, 0)
    );

    dp[0][0] = grid[0][0];

    for (int i = 1; i < m; i++)
        dp[i][0] =
            dp[i - 1][0] + grid[i][0];

    for (int j = 1; j < n; j++)
        dp[0][j] =
            dp[0][j - 1] + grid[0][j];

    for (int i = 1; i < m; i++) {
        for (int j = 1; j < n; j++) {
            dp[i][j] = grid[i][j] + min(
                dp[i - 1][j],
                dp[i][j - 1]
            );
        }
    }

    return dp[m - 1][n - 1];
}
    `
);


addPair(
    "dp-008", "eff-087",
    "Zero One Knapsack",
    "knapsack-dp",
    5,
    "Dynamic programming zero one knapsack. Equal length weight and value arrays. Positive weights, nonnegative values and capacity between zero and 10000. Total values fit int.",
    "Recursive include exclude exploration",
    "Space-optimized bottom-up dynamic programming",
    `
int knapsack(
    vector<int>& weights,
    vector<int>& values,
    int i,
    int capacity
) {
    if (i == 0 || capacity == 0)
        return 0;

    int best = knapsack(
        weights, values,
        i - 1, capacity
    );

    if (weights[i - 1] <= capacity) {
        best = max(
            best,
            values[i - 1] + knapsack(
                weights,
                values,
                i - 1,
                capacity - weights[i - 1]
            )
        );
    }

    return best;
}

int solve(
    vector<int>& weights,
    vector<int>& values,
    int capacity
) {
    return knapsack(
        weights,
        values,
        weights.size(),
        capacity
    );
}
    `,
    `
int solve(
    vector<int>& weights,
    vector<int>& values,
    int capacity
) {
    vector<int> dp(capacity + 1, 0);

    for (int i = 0; i < weights.size(); i++) {
        for (
            int w = capacity;
            w >= weights[i];
            w--
        ) {
            dp[w] = max(
                dp[w],
                values[i] +
                dp[w - weights[i]]
            );
        }
    }

    return dp[capacity];
}
    `
);


addPair(
    "dp-009", "eff-088",
    "Decode Ways",
    "string-decoding-dp",
    5,
    "Dynamic programming count ways to decode a nonempty digit string using mappings one through twenty-six. Zero cannot be decoded alone. All subproblem counts fit long long.",
    "Repeated recursive decoding",
    "Constant-space dynamic programming",
    `
long long decode(
    const string& s,
    int i
) {
    if (i == s.size())
        return 1;

    if (s[i] == '0')
        return 0;

    long long answer = decode(s, i + 1);

    if (i + 1 < s.size()) {
        int value =
            (s[i] - '0') * 10 +
            (s[i + 1] - '0');

        if (value >= 10 && value <= 26)
            answer += decode(s, i + 2);
    }

    return answer;
}

long long solve(string s) {
    return decode(s, 0);
}
    `,
    `
long long solve(string s) {
    long long next = 1;
    long long nextNext = 0;

    for (int i = int(s.size()) - 1; i >= 0; i--) {
        long long current = 0;

        if (s[i] != '0') {
            current = next;

            if (i + 1 < s.size()) {
                int value =
                    (s[i] - '0') * 10 +
                    (s[i + 1] - '0');

                if (value >= 10 && value <= 26)
                    current += nextNext;
            }
        }

        nextNext = next;
        next = current;
    }

    return next;
}
    `
);


addPair(
    "graph-009", "eff-089",
    "Network Delay Time",
    "nonnegative-shortest-path",
    8,
    "Directed weighted graph shortest paths from a source. Vertices numbered zero through n minus one. Nonnegative edge weights. Return minus one if any vertex is unreachable. Distances fit long long.",
    "Repeated Bellman Ford relaxation",
    "Dijkstra with adjacency list and priority queue",
    `
long long solve(
    int n,
    vector<vector<int>>& edges,
    int source
) {
    const long long INF = LLONG_MAX;

    vector<long long> dist(n, INF);
    dist[source] = 0;

    for (int i = 0; i < n - 1; i++) {
        bool changed = false;

        for (auto& e : edges) {
            int u = e[0];
            int v = e[1];
            int w = e[2];

            if (dist[u] != INF &&
                dist[u] <= INF - w &&
                dist[u] + w < dist[v]) {

                dist[v] = dist[u] + w;
                changed = true;
            }
        }

        if (!changed)
            break;
    }

    long long answer = 0;

    for (long long d : dist) {
        if (d == INF)
            return -1;

        answer = max(answer, d);
    }

    return answer;
}
    `,
    `
long long solve(
    int n,
    vector<vector<int>>& edges,
    int source
) {
    const long long INF = LLONG_MAX;

    vector<vector<pair<int, int>>> adj(n);

    for (auto& e : edges)
        adj[e[0]].push_back({e[1], e[2]});

    vector<long long> dist(n, INF);

    priority_queue<
        pair<long long, int>,
        vector<pair<long long, int>>,
        greater<pair<long long, int>>
    > pq;

    dist[source] = 0;
    pq.push({0, source});

    while (!pq.empty()) {
        auto current = pq.top();
        pq.pop();

        long long d = current.first;
        int u = current.second;

        if (d != dist[u])
            continue;

        for (auto& edge : adj[u]) {
            int v = edge.first;
            int w = edge.second;

            if (d <= INF - w &&
                d + w < dist[v]) {

                dist[v] = d + w;
                pq.push({dist[v], v});
            }
        }
    }

    long long answer = 0;

    for (long long d : dist) {
        if (d == INF)
            return -1;

        answer = max(answer, d);
    }

    return answer;
}
    `
);


addPair(
    "graph-010", "eff-090",
    "Number of Provinces",
    "union-find-graph",
    8,
    "Undirected graph connected component counting. Input is a symmetric adjacency matrix containing zero and one.",
    "Repeated component relabeling",
    "Disjoint set union with path compression",
    `
int solve(vector<vector<int>>& graph) {
    int n = graph.size();

    vector<int> component(n);

    iota(component.begin(), component.end(), 0);

    int answer = n;

    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {

            if (graph[i][j] &&
                component[i] != component[j]) {

                int oldLabel = component[j];
                int newLabel = component[i];

                for (int k = 0; k < n; k++) {
                    if (component[k] == oldLabel)
                        component[k] = newLabel;
                }

                answer--;
            }
        }
    }

    return answer;
}
    `,
    `
int findRoot(int x, vector<int>& parent) {
    if (parent[x] != x)
        parent[x] = findRoot(parent[x], parent);

    return parent[x];
}

int solve(vector<vector<int>>& graph) {
    int n = graph.size();

    vector<int> parent(n);
    vector<int> size(n, 1);

    iota(parent.begin(), parent.end(), 0);

    int answer = n;

    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {

            if (!graph[i][j])
                continue;

            int a = findRoot(i, parent);
            int b = findRoot(j, parent);

            if (a == b)
                continue;

            if (size[a] < size[b])
                swap(a, b);

            parent[b] = a;
            size[a] += size[b];

            answer--;
        }
    }

    return answer;
}
    `
);


addPair(
    "graph-011", "eff-091",
    "Transitive Reachability Queries",
    "graph-reachability-preprocessing",
    8,
    "Directed graph reachability queries on a fixed graph. Vertices numbered zero through n minus one. Many repeated queries. A vertex is reachable from itself.",
    "Repeated breadth first search for every query",
    "Cached reachability preprocessing per queried source",
    `
vector<int> solve(
    int n,
    vector<vector<int>>& edges,
    vector<vector<int>>& queries
) {
    vector<vector<int>> adj(n);

    for (auto& e : edges)
        adj[e[0]].push_back(e[1]);

    vector<int> answer;

    for (auto& query : queries) {
        int source = query[0];
        int target = query[1];

        vector<int> visited(n, 0);
        queue<int> q;

        q.push(source);
        visited[source] = 1;

        while (!q.empty()) {
            int u = q.front();
            q.pop();

            for (int v : adj[u]) {
                if (!visited[v]) {
                    visited[v] = 1;
                    q.push(v);
                }
            }
        }

        answer.push_back(visited[target]);
    }

    return answer;
}
    `,
    `
vector<int> solve(
    int n,
    vector<vector<int>>& edges,
    vector<vector<int>>& queries
) {
    vector<vector<int>> adj(n);

    for (auto& e : edges)
        adj[e[0]].push_back(e[1]);

    unordered_map<int, vector<int>> cache;

    vector<int> answer;

    for (auto& query : queries) {
        int source = query[0];
        int target = query[1];

        if (!cache.count(source)) {
            vector<int> visited(n, 0);
            queue<int> q;

            q.push(source);
            visited[source] = 1;

            while (!q.empty()) {
                int u = q.front();
                q.pop();

                for (int v : adj[u]) {
                    if (!visited[v]) {
                        visited[v] = 1;
                        q.push(v);
                    }
                }
            }

            cache.emplace(source, move(visited));
        }

        answer.push_back(cache[source][target]);
    }

    return answer;
}
    `
);


addPair(
    "graph-012", "eff-092",
    "Find Town Judge",
    "graph-degree-counting",
    8,
    "Directed trust graph with people numbered one through n. No duplicate edges or self trust. Find person trusted by everyone else who trusts nobody. Return minus one if absent.",
    "Repeated trust edge scanning",
    "Single pass indegree and outdegree counting",
    `
int solve(
    int n,
    vector<vector<int>>& trust
) {
    for (int person = 1; person <= n; person++) {
        int incoming = 0;
        int outgoing = 0;

        for (auto& edge : trust) {

            if (edge[0] == person)
                outgoing++;

            if (edge[1] == person)
                incoming++;
        }

        if (incoming == n - 1 &&
            outgoing == 0)
            return person;
    }

    return -1;
}
    `,
    `
int solve(
    int n,
    vector<vector<int>>& trust
) {
    vector<int> incoming(n + 1, 0);
    vector<int> outgoing(n + 1, 0);

    for (auto& edge : trust) {
        outgoing[edge[0]]++;
        incoming[edge[1]]++;
    }

    for (int person = 1; person <= n; person++) {

        if (incoming[person] == n - 1 &&
            outgoing[person] == 0)
            return person;
    }

    return -1;
}
    `
);


// ==========================================================
// Step 54.6 sample corrections
// ==========================================================

function correctSample(id, updates) {
    const sample = samples.find(s => s.id === id);

    if (!sample) {
        throw new Error("Sample not found: " + id);
    }

    Object.assign(sample, updates);
}

const edgeListContext =
    "Undirected graph connected component counting. " +
    "Input contains n vertices numbered zero through " +
    "n minus one and a list of valid undirected edges. " +
    "Isolated vertices, duplicate edges and self loops " +
    "are allowed.";

correctSample("graph-010", {
    problem: "Connected Components Using Edge List",
    problemContext: edgeListContext,
    approach: "Repeated component relabeling",
    code: HEADER + `
int solve(
    int n,
    vector<vector<int>>& edges
) {
    vector<int> component(n);

    iota(
        component.begin(),
        component.end(),
        0
    );

    int answer = n;

    for (auto& edge : edges) {
        int u = edge[0];
        int v = edge[1];

        if (component[u] == component[v])
            continue;

        int oldLabel = component[v];
        int newLabel = component[u];

        for (int i = 0; i < n; i++) {
            if (component[i] == oldLabel)
                component[i] = newLabel;
        }

        answer--;
    }

    return answer;
}
    `.trim()
});

correctSample("eff-090", {
    problem: "Connected Components Using Edge List",
    problemContext: edgeListContext,
    approach: "Disjoint set union with path compression and union by size",
    code: HEADER + `
int findRoot(
    int x,
    vector<int>& parent
) {
    if (parent[x] != x)
        parent[x] = findRoot(
            parent[x], parent
        );

    return parent[x];
}

int solve(
    int n,
    vector<vector<int>>& edges
) {
    vector<int> parent(n);
    vector<int> size(n, 1);

    iota(
        parent.begin(),
        parent.end(),
        0
    );

    int answer = n;

    for (auto& edge : edges) {
        int a = findRoot(
            edge[0], parent
        );

        int b = findRoot(
            edge[1], parent
        );

        if (a == b)
            continue;

        if (size[a] < size[b])
            swap(a, b);

        parent[b] = a;
        size[a] += size[b];

        answer--;
    }

    return answer;
}
    `.trim()
});

correctSample("eff-083", {
    code: HEADER + `
long long solve(vector<int>& a) {
    long long total = 0;
    int minimum = INT_MAX;

    for (int x : a) {
        total += x;
        minimum = min(minimum, x);
    }

    return total -
        1LL * minimum *
        static_cast<long long>(a.size());
}
    `.trim()
});

// Step 60 dataset quality corrections

const uniqueSequenceContext =
    "Find the maximum length of a contiguous integer " +
    "subarray without repeated values. The number of " +
    "distinct integer values may grow with input size. " +
    "Arrays Sliding Window Hashing.";

correctSample("window-005", {
    problem: "Longest Unique Subarray",
    problemContext: uniqueSequenceContext,
    approach: "Repeated Subarray Exploration",
    code: `#include <bits/stdc++.h>
using namespace std;

int solve(vector<int>& a) {
    int best = 0;

    for (int i = 0; i < (int)a.size(); i++) {
        unordered_set<int> seen;

        for (int j = i; j < (int)a.size(); j++) {
            if (seen.count(a[j])) {
                break;
            }

            seen.insert(a[j]);
            best = max(best, j - i + 1);
        }
    }

    return best;
}`
});

correctSample("eff-049", {
    problem: "Longest Unique Subarray",
    problemContext: uniqueSequenceContext,
    approach: "Variable Sliding Window",
    code: `#include <bits/stdc++.h>
using namespace std;

int solve(vector<int>& a) {
    unordered_map<int, int> frequency;

    int left = 0;
    int best = 0;

    for (int right = 0; right < (int)a.size(); right++) {
        frequency[a[right]]++;

        while (frequency[a[right]] > 1) {
            frequency[a[left]]--;
            left++;
        }

        best = max(best, right - left + 1);
    }

    return best;
}`
});

const reachabilityContext =
    "Directed graph reachability queries on a fixed graph. " +
    "Vertices numbered zero through n minus one. " +
    "Many queries share the same source vertex, and the " +
    "number of distinct queried sources is substantially " +
    "smaller than the total number of queries. " +
    "A vertex is reachable from itself.";

correctSample("graph-011", {
    problemContext: reachabilityContext
});

correctSample("eff-091", {
    problemContext: reachabilityContext
});

for (const sample of samples) {
    if (
        sample.group === "unweighted-graph-search" ||
        sample.group === "union-find-graph"
    ) {
        sample.group = "graph-connectivity-family";
    }
}

// Step 62 leakage corrections

const collisionGroups = {
    "linear-recurrence-dp": "recursive-dp-family",
    "grid-path-dp": "recursive-dp-family",

    "rotation-aggregation": "subarray-aggregation-family",
    "subarray-product-aggregation": "subarray-aggregation-family",

    "absolute-difference-transform": "nested-aggregation-family",
    "increasing-run-count": "nested-aggregation-family"
};

for (const sample of samples) {
    if (collisionGroups[sample.group]) {
        sample.group = collisionGroups[sample.group];
    }
}

const relatedGroups = {

    // Step 54 group consolidation
    "sort-colors": "bounded-value-sorting",
    "weighted-shortest-path": "nonnegative-shortest-path",
    "minimum-element-aggregation": "array-extrema",
    "running-sum": "prefix-sum-aggregation",
    "range-sum-queries": "prefix-sum-aggregation",
    "equilibrium-index": "prefix-suffix-aggregation",
    "knapsack-dp": "subset-selection",
    "positive-subset-search": "subset-selection",
    "climbing-stairs": "linear-recurrence-dp",
    "string-decoding-dp": "linear-recurrence-dp",

    "sorted-occurrence-search": "sorted-array-search",
    "rotated-array-search": "sorted-array-search",
    "longest-common-subsequence": "two-dimensional-string-dp",
    "edit-distance": "two-dimensional-string-dp",
    "incremental-connectivity": "union-find-graph",
    "minimum-spanning-tree": "union-find-graph",

    "maximum-element": "array-extrema",
    "connected-components": "unweighted-graph-search",
    "bipartite-check": "unweighted-graph-search",

    "first-occurrence": "sorted-array-search",
    "last-occurrence": "sorted-array-search",

    "kth-largest-element": "order-statistic-selection",
    "kth-smallest-element": "order-statistic-selection",

    "graph-reachability": "unweighted-graph-search",
    "unweighted-shortest-path": "unweighted-graph-search",

    "fixed-window-sum": "subarray-window",
    "minimum-size-subarray": "subarray-window",
};

for (const sample of samples) {
    if (relatedGroups[sample.group]) {
        sample.group = relatedGroups[sample.group];
    }
}
// ==========================================================
// SAVE DATASET
// ==========================================================

fs.writeFileSync(
    OUTPUT_PATH,
    JSON.stringify(samples, null, 2),
    "utf8"
);

console.log("Total code samples:", samples.length);

console.log(
    "Unique problem groups:",
    new Set(samples.map(s => s.group)).size
);

console.log("Dataset saved:", OUTPUT_PATH);















