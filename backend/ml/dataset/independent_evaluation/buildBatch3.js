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


// HEAP OPTIMIZATION

addPair(
    "020",
    "Priority Based Task Scheduling",
    "eval-priority-task-scheduling",
    7,
    "Each task has an arrival time and a priority. At each integer time starting at zero, execute one available task with highest priority, breaking ties by smallest original index. Jump to the next arrival if no task is available. Arrival times are nonnegative. Return execution order.",
    "Repeatedly scan unfinished tasks. O(n^2) time.",
    "Sort arrivals and maintain a priority queue. O(n log n) time.",

    `
vector<int> solve(vector<vector<int>>& a) {
    int n = a.size();
    vector<int> done(n, 0), ans;
    long long time = 0;

    while ((int)ans.size() < n) {
        int best = -1;
        long long nextTime = LLONG_MAX;

        for (int i = 0; i < n; i++) {
            if (done[i]) continue;

            if (a[i][0] <= time) {
                if (best == -1 || a[i][1] > a[best][1])
                    best = i;
            } else {
                nextTime = min(nextTime, (long long)a[i][0]);
            }
        }

        if (best == -1) {
            time = nextTime;
            continue;
        }

        done[best] = 1;
        ans.push_back(best);
        time++;
    }

    return ans;
}
`,

    `
vector<int> solve(vector<vector<int>>& a) {
    int n = a.size();
    vector<int> order(n), ans;
    iota(order.begin(), order.end(), 0);

    sort(order.begin(), order.end(), [&](int x, int y) {
        return a[x][0] < a[y][0];
    });

    priority_queue<pair<int,int>> ready;

    long long time = 0;
    int i = 0;

    while (i < n || !ready.empty()) {
        if (ready.empty())
            time = max(time, (long long)a[order[i]][0]);

        while (i < n && a[order[i]][0] <= time) {
            int id = order[i++];
            ready.push({a[id][1], -id});
        }

        ans.push_back(-ready.top().second);
        ready.pop();
        time++;
    }

    return ans;
}
`
);

addPair(
    "021",
    "Maximize Capital With Limited Projects",
    "eval-capital-project-selection",
    7,
    "Given nonnegative required capital and profit for each project, initial capital w and maximum project count k, maximize final capital. Each project can be selected once. Arrays have equal lengths. Results fit long long.",
    "Scan all unused projects for each selection. O(kn) time.",
    "Sort by required capital and select maximum available profit using a heap. O(n log n) time.",

    `
long long solve(int k, long long w,
                vector<int>& profit, vector<int>& capital) {
    int n = profit.size();
    vector<int> used(n, 0);

    for (int step = 0; step < k; step++) {
        int best = -1;

        for (int i = 0; i < n; i++) {
            if (!used[i] && capital[i] <= w) {
                if (best == -1 || profit[i] > profit[best])
                    best = i;
            }
        }

        if (best == -1) break;

        used[best] = 1;
        w += profit[best];
    }

    return w;
}
`,

    `
long long solve(int k, long long w,
                vector<int>& profit, vector<int>& capital) {
    int n = profit.size();
    vector<pair<int,int>> projects;

    for (int i = 0; i < n; i++)
        projects.push_back({capital[i], profit[i]});

    sort(projects.begin(), projects.end());

    priority_queue<int> available;
    int i = 0;

    for (int step = 0; step < k; step++) {
        while (i < n && projects[i].first <= w)
            available.push(projects[i++].second);

        if (available.empty()) break;

        w += available.top();
        available.pop();
    }

    return w;
}
`
);

addPair(
    "022",
    "Minimum Refueling Stops",
    "eval-refueling-heap",
    7,
    "Reach a nonnegative target distance using initial fuel and stations with nonnegative fuel amounts. Stations are sorted by position and lie before the target. Each unit of fuel travels one distance unit. Unlimited tank capacity. Return minimum stops or minus one.",
    "Repeatedly scan reachable unused stations for maximum fuel. O(n^2) time.",
    "Maintain reachable fuel amounts in a max heap. O(n log n) time.",

    `
int solve(long long target, long long fuel,
          vector<vector<int>>& stations) {
    int n = stations.size();
    vector<int> used(n, 0);
    int stops = 0;

    while (fuel < target) {
        int best = -1;

        for (int i = 0; i < n; i++) {
            if (!used[i] && stations[i][0] <= fuel) {
                if (best == -1 ||
                    stations[i][1] > stations[best][1])
                    best = i;
            }
        }

        if (best == -1 || stations[best][1] == 0)
            return -1;

        used[best] = 1;
        fuel += stations[best][1];
        stops++;
    }

    return stops;
}
`,

    `
int solve(long long target, long long fuel,
          vector<vector<int>>& stations) {
    priority_queue<int> available;
    int i = 0, stops = 0;

    while (fuel < target) {
        while (i < (int)stations.size() &&
               stations[i][0] <= fuel) {
            available.push(stations[i][1]);
            i++;
        }

        if (available.empty() || available.top() == 0)
            return -1;

        fuel += available.top();
        available.pop();
        stops++;
    }

    return stops;
}
`
);

// GRAPH TRAVERSAL

addPair(
    "023",
    "Critical Connections In Undirected Graph",
    "eval-graph-low-link",
    8,
    "Given an undirected simple graph with vertices zero through n minus one, return the number of bridges. Disconnected graphs and isolated vertices are allowed.",
    "Remove each edge and check endpoint connectivity. O(E(V+E)) time.",
    "Use DFS discovery times and low-link values. O(V+E) time.",

    `
int solve(int n, vector<vector<int>>& edges) {
    int ans = 0;

    for (int skip = 0; skip < (int)edges.size(); skip++) {
        vector<vector<int>> adj(n);

        for (int i = 0; i < (int)edges.size(); i++) {
            if (i == skip) continue;
            int u = edges[i][0], v = edges[i][1];
            adj[u].push_back(v);
            adj[v].push_back(u);
        }

        vector<int> seen(n, 0);
        queue<int> q;

        q.push(edges[skip][0]);
        seen[edges[skip][0]] = 1;

        while (!q.empty()) {
            int u = q.front();
            q.pop();

            for (int v : adj[u]) {
                if (!seen[v]) {
                    seen[v] = 1;
                    q.push(v);
                }
            }
        }

        if (!seen[edges[skip][1]]) ans++;
    }

    return ans;
}
`,

    `
void dfs(int u, int parent,
         vector<vector<int>>& adj,
         vector<int>& tin, vector<int>& low,
         int& timer, int& ans) {
    tin[u] = low[u] = timer++;

    for (int v : adj[u]) {
        if (v == parent) continue;

        if (tin[v] != -1) {
            low[u] = min(low[u], tin[v]);
        } else {
            dfs(v, u, adj, tin, low, timer, ans);
            low[u] = min(low[u], low[v]);

            if (low[v] > tin[u]) ans++;
        }
    }
}

int solve(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);

    for (auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }

    vector<int> tin(n, -1), low(n);
    int timer = 0, ans = 0;

    for (int u = 0; u < n; u++)
        if (tin[u] == -1)
            dfs(u, -1, adj, tin, low, timer, ans);

    return ans;
}
`
);

addPair(
    "024",
    "Count Articulation Points",
    "eval-graph-articulation-low-link",
    8,
    "Given an undirected simple graph, count vertices whose removal increases the number of connected components. Disconnected graphs are allowed.",
    "Recount components after removing each vertex. O(V(V+E)) time.",
    "Use DFS low-link values and root child counts. O(V+E) time.",

    `
int components(int n, vector<vector<int>>& adj, int skip) {
    vector<int> seen(n, 0);
    int count = 0;

    for (int s = 0; s < n; s++) {
        if (s == skip || seen[s]) continue;

        count++;
        queue<int> q;
        q.push(s);
        seen[s] = 1;

        while (!q.empty()) {
            int u = q.front();
            q.pop();

            for (int v : adj[u]) {
                if (v != skip && !seen[v]) {
                    seen[v] = 1;
                    q.push(v);
                }
            }
        }
    }

    return count;
}

int solve(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);

    for (auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }

    int base = components(n, adj, -1);
    int ans = 0;

    for (int u = 0; u < n; u++)
        if (components(n, adj, u) > base) ans++;

    return ans;
}
`,

    `
void dfs(int u, int parent,
         vector<vector<int>>& adj,
         vector<int>& tin, vector<int>& low,
         vector<int>& cut, int& timer) {
    tin[u] = low[u] = timer++;
    int children = 0;

    for (int v : adj[u]) {
        if (v == parent) continue;

        if (tin[v] != -1) {
            low[u] = min(low[u], tin[v]);
        } else {
            children++;
            dfs(v, u, adj, tin, low, cut, timer);
            low[u] = min(low[u], low[v]);

            if (parent != -1 && low[v] >= tin[u])
                cut[u] = 1;
        }
    }

    if (parent == -1 && children > 1)
        cut[u] = 1;
}

int solve(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);

    for (auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }

    vector<int> tin(n, -1), low(n), cut(n, 0);
    int timer = 0;

    for (int u = 0; u < n; u++)
        if (tin[u] == -1)
            dfs(u, -1, adj, tin, low, cut, timer);

    return accumulate(cut.begin(), cut.end(), 0);
}
`
);

addPair(
    "025",
    "Count Strongly Connected Components",
    "eval-directed-scc",
    8,
    "Given a directed graph with n vertices and directed edges, return the number of strongly connected components. Isolated vertices and self loops are allowed.",
    "Compute reachability from every vertex and group mutually reachable vertices. O(V(V+E)) time.",
    "Use Kosaraju DFS on original and reversed adjacency lists. O(V+E) time.",

    `
int solve(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);

    for (auto& e : edges)
        adj[e[0]].push_back(e[1]);

    vector<vector<int>> reach(n, vector<int>(n, 0));

    for (int s = 0; s < n; s++) {
        queue<int> q;
        q.push(s);
        reach[s][s] = 1;

        while (!q.empty()) {
            int u = q.front();
            q.pop();

            for (int v : adj[u]) {
                if (!reach[s][v]) {
                    reach[s][v] = 1;
                    q.push(v);
                }
            }
        }
    }

    vector<int> assigned(n, 0);
    int ans = 0;

    for (int u = 0; u < n; u++) {
        if (assigned[u]) continue;

        ans++;

        for (int v = 0; v < n; v++)
            if (reach[u][v] && reach[v][u])
                assigned[v] = 1;
    }

    return ans;
}
`,

    `
void finish(int u, vector<vector<int>>& adj,
            vector<int>& seen, vector<int>& order) {
    seen[u] = 1;

    for (int v : adj[u])
        if (!seen[v]) finish(v, adj, seen, order);

    order.push_back(u);
}

void visit(int u, vector<vector<int>>& adj,
           vector<int>& seen) {
    seen[u] = 1;

    for (int v : adj[u])
        if (!seen[v]) visit(v, adj, seen);
}

int solve(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n), rev(n);

    for (auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        rev[e[1]].push_back(e[0]);
    }

    vector<int> seen(n, 0), order;

    for (int u = 0; u < n; u++)
        if (!seen[u]) finish(u, adj, seen, order);

    fill(seen.begin(), seen.end(), 0);
    reverse(order.begin(), order.end());

    int ans = 0;

    for (int u : order) {
        if (!seen[u]) {
            ans++;
            visit(u, rev, seen);
        }
    }

    return ans;
}
`
);

addPair(
    "026",
    "Dense Graph All Pairs Shortest Paths",
    "eval-dense-all-pairs-paths",
    8,
    "Given a dense directed weighted graph without negative cycles, return the matrix of shortest path distances between every pair of vertices. Unreachable pairs have value 1000000000000000. Edge weights are bounded integers and finite path costs fit within the sentinel.",
    "Run Bellman-Ford independently from every source. O(V^2 E) time.",
    "Use Floyd-Warshall distance updates. O(V^3) time.",

    `
vector<vector<long long>> solve(
    int n, vector<vector<int>>& edges) {
    const long long INF = 1000000000000000LL;

    vector<vector<long long>> ans(
        n, vector<long long>(n, INF));

    for (int s = 0; s < n; s++) {
        ans[s][s] = 0;

        for (int step = 0; step < n - 1; step++) {
            for (auto& e : edges) {
                int u = e[0], v = e[1];

                if (ans[s][u] != INF)
                    ans[s][v] = min(
                        ans[s][v],
                        ans[s][u] + e[2]);
            }
        }
    }

    return ans;
}
`,

    `
vector<vector<long long>> solve(
    int n, vector<vector<int>>& edges) {
    const long long INF = 1000000000000000LL;

    vector<vector<long long>> dist(
        n, vector<long long>(n, INF));

    for (int i = 0; i < n; i++)
        dist[i][i] = 0;

    for (auto& e : edges)
        dist[e[0]][e[1]] = min(
            dist[e[0]][e[1]], (long long)e[2]);

    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (dist[i][k] != INF &&
                    dist[k][j] != INF)
                    dist[i][j] = min(
                        dist[i][j],
                        dist[i][k] + dist[k][j]);
            }
        }
    }

    return dist;
}
`
);

addPair(
    "027",
    "Construct Directed Eulerian Trail",
    "eval-directed-eulerian-trail",
    8,
    "Given a directed graph guaranteed to have an Eulerian trail starting at vertex start, return a vertex sequence using every edge exactly once. Choose outgoing edges in input order. Parallel edges are allowed.",
    "Hierholzer traversal with repeated scans of the complete edge list. O(E^2) time.",
    "Hierholzer traversal with adjacency lists and per-vertex cursors. O(V+E) time.",

    `
vector<int> solve(int n, vector<vector<int>>& edges,
                  int start) {
    vector<int> used(edges.size(), 0);
    vector<int> st = {start}, ans;

    while (!st.empty()) {
        int u = st.back();
        int next = -1;

        for (int i = 0; i < (int)edges.size(); i++) {
            if (!used[i] && edges[i][0] == u) {
                next = i;
                break;
            }
        }

        if (next == -1) {
            ans.push_back(u);
            st.pop_back();
        } else {
            used[next] = 1;
            st.push_back(edges[next][1]);
        }
    }

    reverse(ans.begin(), ans.end());
    return ans;
}
`,

    `
vector<int> solve(int n, vector<vector<int>>& edges,
                  int start) {
    vector<vector<int>> adj(n);

    for (auto& e : edges)
        adj[e[0]].push_back(e[1]);

    vector<int> cursor(n, 0);
    vector<int> st = {start}, ans;

    while (!st.empty()) {
        int u = st.back();

        if (cursor[u] < (int)adj[u].size()) {
            st.push_back(adj[u][cursor[u]++]);
        } else {
            ans.push_back(u);
            st.pop_back();
        }
    }

    reverse(ans.begin(), ans.end());
    return ans;
}
`
);

// BACKTRACKING AND RECURSION

addPair(
    "028",
    "Sudoku Solver",
    "eval-sudoku-constraint-search",
    9,
    "Solve a valid nine by nine Sudoku puzzle with zero denoting an empty cell. Return whether a solution exists and modify the board to a solution if successful. Initial clues contain no conflicts.",
    "Choose the first empty cell and scan row column and box for each candidate.",
    "Maintain row column and box bit masks and choose the cell with fewest candidates.",

    `
bool solve(vector<vector<int>>& a) {
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            if (a[r][c] != 0) continue;

            for (int d = 1; d <= 9; d++) {
                bool ok = true;

                for (int i = 0; i < 9; i++) {
                    if (a[r][i] == d ||
                        a[i][c] == d ||
                        a[r/3*3+i/3][c/3*3+i%3] == d)
                        ok = false;
                }

                if (!ok) continue;

                a[r][c] = d;

                if (solve(a)) return true;

                a[r][c] = 0;
            }

            return false;
        }
    }

    return true;
}
`,

    `
bool search(vector<vector<int>>& a,
            int row[], int col[], int box[]) {
    int r = -1, c = -1, candidates = 0;
    int best = 10;

    for (int i = 0; i < 9; i++) {
        for (int j = 0; j < 9; j++) {
            if (a[i][j]) continue;

            int b = i/3*3+j/3;
            int mask = 511 & ~(row[i] | col[j] | box[b]);
            int count = __builtin_popcount((unsigned)mask);

            if (count == 0) return false;

            if (count < best) {
                best = count;
                r = i;
                c = j;
                candidates = mask;
            }
        }
    }

    if (r == -1) return true;

    int b = r/3*3+c/3;

    while (candidates) {
        int bit = candidates & -candidates;
        candidates ^= bit;

        int d = __builtin_ctz((unsigned)bit) + 1;

        a[r][c] = d;
        row[r] |= bit;
        col[c] |= bit;
        box[b] |= bit;

        if (search(a, row, col, box)) return true;

        row[r] ^= bit;
        col[c] ^= bit;
        box[b] ^= bit;
        a[r][c] = 0;
    }

    return false;
}

bool solve(vector<vector<int>>& a) {
    int row[9] = {}, col[9] = {}, box[9] = {};

    for (int i = 0; i < 9; i++) {
        for (int j = 0; j < 9; j++) {
            if (a[i][j]) {
                int bit = 1 << (a[i][j] - 1);
                row[i] |= bit;
                col[j] |= bit;
                box[i/3*3+j/3] |= bit;
            }
        }
    }

    return search(a, row, col, box);
}
`
);

addPair(
    "029",
    "Generate Unique Permutations",
    "eval-duplicate-permutation-pruning",
    9,
    "Return every distinct permutation of an integer array containing possible duplicates, in lexicographic order. Empty input has one empty permutation.",
    "Generate permutations of all index arrangements and deduplicate with a set.",
    "Sort input and skip duplicate branches during backtracking.",

    `
void generate(vector<int>& a, int pos,
              set<vector<int>>& result) {
    if (pos == (int)a.size()) {
        result.insert(a);
        return;
    }

    for (int i = pos; i < (int)a.size(); i++) {
        swap(a[pos], a[i]);
        generate(a, pos + 1, result);
        swap(a[pos], a[i]);
    }
}

vector<vector<int>> solve(vector<int>& a) {
    set<vector<int>> result;
    generate(a, 0, result);

    return vector<vector<int>>(result.begin(), result.end());
}
`,

    `
void generate(vector<int>& a, vector<int>& used,
              vector<int>& current,
              vector<vector<int>>& result) {
    if (current.size() == a.size()) {
        result.push_back(current);
        return;
    }

    for (int i = 0; i < (int)a.size(); i++) {
        if (used[i]) continue;

        if (i > 0 && a[i] == a[i-1] && !used[i-1])
            continue;

        used[i] = 1;
        current.push_back(a[i]);

        generate(a, used, current, result);

        current.pop_back();
        used[i] = 0;
    }
}

vector<vector<int>> solve(vector<int>& a) {
    vector<int> b = a;
    sort(b.begin(), b.end());

    vector<int> used(b.size(), 0), current;
    vector<vector<int>> result;

    generate(b, used, current, result);
    return result;
}
`
);

addPair(
    "030",
    "Hamiltonian Path Existence",
    "eval-hamiltonian-path-pruning",
    9,
    "Given an undirected simple graph, determine whether a path visits every vertex exactly once. Empty graph returns true. Vertices are numbered zero through n minus one.",
    "Enumerate vertex permutations and check adjacency only after generating each permutation.",
    "Extend partial paths only through adjacent unvisited vertices, pruning invalid prefixes.",

    `
bool solve(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n, vector<int>(n, 0));

    for (auto& e : edges) {
        adj[e[0]][e[1]] = 1;
        adj[e[1]][e[0]] = 1;
    }

    vector<int> order(n);
    iota(order.begin(), order.end(), 0);

    do {
        bool ok = true;

        for (int i = 1; i < n; i++) {
            if (!adj[order[i-1]][order[i]]) {
                ok = false;
                break;
            }
        }

        if (ok) return true;

    } while (next_permutation(order.begin(), order.end()));

    return false;
}
`,

    `
bool search(int u, int count,
            vector<vector<int>>& adj,
            vector<int>& used) {
    if (count == (int)adj.size()) return true;

    for (int v : adj[u]) {
        if (used[v]) continue;

        used[v] = 1;

        if (search(v, count + 1, adj, used))
            return true;

        used[v] = 0;
    }

    return false;
}

bool solve(int n, vector<vector<int>>& edges) {
    if (n == 0) return true;

    vector<vector<int>> adj(n);

    for (auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }

    vector<int> used(n, 0);

    for (int u = 0; u < n; u++) {
        used[u] = 1;

        if (search(u, 1, adj, used)) return true;

        used[u] = 0;
    }

    return false;
}
`
);

// DATASET INTEGRITY CHECK
// ============================================

const training = [...require("../code_samples.json"), ...require("./batch1_samples.json"), ...require("./batch2_samples.json")];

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

assert.strictEqual(samples.length, 22);
assert.strictEqual(ids.size, 22);
assert.strictEqual(problems.size, 11);

assert.deepStrictEqual(
    distribution,
    [11, 0, 0, 0, 0, 0, 0, 3, 5, 3]
);

const output = path.join(
    __dirname,
    "batch3_samples.json"
);

if (fs.existsSync(output)) {
    throw new Error("Batch 3 dataset already exists.");
}

fs.writeFileSync(
    output,
    JSON.stringify(samples, null, 2),
    "utf8"
);

console.log("========================================");
console.log("HELD-OUT EVALUATION BATCH 3");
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
console.log("BATCH 3 GENERATION: PASS");
