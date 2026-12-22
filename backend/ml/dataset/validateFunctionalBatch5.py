import json
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
samples = json.loads((ROOT / "code_samples.json").read_text(encoding="utf-8-sig"))
compiler = shutil.which("g++")
if not compiler:
    raise SystemExit("g++ not found on PATH")

# Pilot: independent expected results, fresh inputs for every case.
tests = {
    "Kth Largest Element": [
        'vector<int> a={3,2,1,5,6,4}; CHECK(kthLargest(a,2)==5);',
        'vector<int> a={3,2,3,1,2,4,5,5,6}; CHECK(kthLargest(a,4)==4);',
        'vector<int> a={7}; CHECK(kthLargest(a,1)==7);',
        'vector<int> a={-3,-1,-2}; CHECK(kthLargest(a,3)==-3);',
        'vector<int> a={INT_MIN,INT_MAX}; CHECK(kthLargest(a,1)==INT_MAX);',
    ],
    "Kth Smallest Element": [
        'vector<int> a={7,10,4,3,20,15}; CHECK(kthSmallest(a,3)==7);',
        'vector<int> a={2,2,1,3}; CHECK(kthSmallest(a,3)==2);',
        'vector<int> a={7}; CHECK(kthSmallest(a,1)==7);',
        'vector<int> a={-3,-1,-2}; CHECK(kthSmallest(a,2)==-2);',
        'vector<int> a={INT_MIN,INT_MAX}; CHECK(kthSmallest(a,2)==INT_MAX);',
    ],
    "Minimum Cost to Connect Ropes": [
        'CHECK(connectRopes({4,3,2,6})==29);',
        'CHECK(connectRopes({})==0);',
        'CHECK(connectRopes({7})==0);',
        'CHECK(connectRopes({1,1,1,1})==8);',
        'CHECK(connectRopes({2000000000LL,2000000000LL})==4000000000LL);',
    ],
    "Last Stone Weight": [
        'CHECK(solve(vector<int>{2,7,4,1,8,1})==1);',
        'CHECK(solve(vector<int>{})==0);',
        'CHECK(solve(vector<int>{7})==7);',
        'CHECK(solve(vector<int>{5,5})==0);',
        'CHECK(solve(vector<int>{10,4})==6);',
    ],
    "Merge K Sorted Arrays": [
        'vector<vector<int>> a={{1,4,5},{1,3,4},{2,6}}; CHECK(solve(a)==vector<int>({1,1,2,3,4,4,5,6}));',
        'vector<vector<int>> a={}; CHECK(solve(a).empty());',
        'vector<vector<int>> a={{},{1,2},{}}; CHECK(solve(a)==vector<int>({1,2}));',
        'vector<vector<int>> a={{-5,-1},{-3,0}}; CHECK(solve(a)==vector<int>({-5,-3,-1,0}));',
        'vector<vector<int>> a={{2,2},{2}}; CHECK(solve(a)==vector<int>({2,2,2}));',
    ],
    "Top K Frequent Elements": [
        'vector<int> a={1,1,1,2,2,3}; CHECK(solve(a,2)==vector<int>({1,2}));',
        'vector<int> a={1,2,3}; CHECK(solve(a,2)==vector<int>({3,2}));',
        'vector<int> a={-1,-1,-2,-2}; CHECK(solve(a,2)==vector<int>({-1,-2}));',
        'vector<int> a={7}; CHECK(solve(a,1)==vector<int>({7}));',
        'vector<int> a={0,0,1,2,2}; CHECK(solve(a,3)==vector<int>({2,0,1}));',
    ],
    "Running Median": [
        'vector<int> a={1,2,3,4}; CHECK(solve(a)==vector<double>({1,1.5,2,2.5}));',
        'vector<int> a={}; CHECK(solve(a).empty());',
        'vector<int> a={5,5,5}; CHECK(solve(a)==vector<double>({5,5,5}));',
        'vector<int> a={-3,-1,-2}; CHECK(solve(a)==vector<double>({-3,-2,-2}));',
        'vector<int> a={INT_MAX,INT_MIN}; CHECK(solve(a)==vector<double>({2147483647.0,-0.5}));',
    ],
    "K Closest Points": [
        'vector<vector<int>> a={{1,3},{-2,2}}; CHECK(solve(a,1)==vector<vector<int>>({{-2,2}}));',
        'vector<vector<int>> a={{1,0},{-1,0},{0,1}}; CHECK(solve(a,2)==vector<vector<int>>({{-1,0},{0,1}}));',
        'vector<vector<int>> a={{0,0}}; CHECK(solve(a,1)==a);',
        'vector<vector<int>> a={{2,2},{1,1},{1,1}}; CHECK(solve(a,2)==vector<vector<int>>({{1,1},{1,1}}));',
        'vector<vector<int>> a={{1000000,1000000},{0,1}}; CHECK(solve(a,1)==vector<vector<int>>({{0,1}}));',
    ],
    "Minimum Meeting Rooms": [
        'CHECK(solve(vector<vector<int>>{{0,30},{5,10},{15,20}})==2);',
        'CHECK(solve(vector<vector<int>>{})==0);',
        'CHECK(solve(vector<vector<int>>{{1,2},{2,3},{3,4}})==1);',
        'CHECK(solve(vector<vector<int>>{{1,5},{1,5},{1,5}})==3);',
        'CHECK(solve(vector<vector<int>>{{7,10},{2,4}})==1);',
    ],
    "Graph Path Exists": [
        'vector<vector<int>> e={{0,1},{1,2}}; CHECK(validPath(3,e,0,2));',
        'vector<vector<int>> e={{0,1},{2,3}}; CHECK(!validPath(4,e,0,3));',
        'vector<vector<int>> e={}; CHECK(validPath(1,e,0,0));',
        'vector<vector<int>> e={{0,1},{1,2},{2,0}}; CHECK(validPath(3,e,2,1));',
        'vector<vector<int>> e={}; CHECK(!validPath(2,e,0,1));',
    ],
    "Unweighted Shortest Path": [
        'vector<vector<int>> e={{0,1},{1,2},{0,3}}; CHECK(shortestPath(4,e,0)==vector<int>({0,1,2,1}));',
        'vector<vector<int>> e={{0,1}}; CHECK(shortestPath(3,e,0)==vector<int>({0,1,-1}));',
        'vector<vector<int>> e={}; CHECK(shortestPath(1,e,0)==vector<int>({0}));',
        'vector<vector<int>> e={{0,1},{1,2},{2,0}}; CHECK(shortestPath(3,e,2)==vector<int>({1,1,0}));',
        'vector<vector<int>> e={{2,3},{1,2},{0,1}}; CHECK(shortestPath(4,e,0)==vector<int>({0,1,2,3}));',
    ],
    "Count Connected Components": [
        'vector<vector<int>> e={{0,1},{1,2},{3,4}}; CHECK(solve(5,e)==2);',
        'vector<vector<int>> e={}; CHECK(solve(4,e)==4);',
        'vector<vector<int>> e={}; CHECK(solve(1,e)==1);',
        'vector<vector<int>> e={{0,1},{1,2},{2,0}}; CHECK(solve(3,e)==1);',
        'vector<vector<int>> e={{0,1},{0,1},{2,2}}; CHECK(solve(3,e)==2);',
    ],
    "Bipartite Graph Check": [
        'vector<vector<int>> e={{0,1},{1,2},{2,3},{3,0}}; CHECK(solve(4,e));',
        'vector<vector<int>> e={{0,1},{1,2},{2,0}}; CHECK(!solve(3,e));',
        'vector<vector<int>> e={}; CHECK(solve(4,e));',
        'vector<vector<int>> e={{0,1},{2,3}}; CHECK(solve(4,e));',
        'vector<vector<int>> e={{0,0}}; CHECK(!solve(1,e));',
    ],
    "Weighted Shortest Path": [
        'vector<vector<int>> e={{0,1,5},{0,2,1},{2,1,2}}; CHECK(solve(3,e,0)==vector<long long>({0,3,1}));',
        'vector<vector<int>> e={{0,1,2}}; CHECK(solve(3,e,0)==vector<long long>({0,2,-1}));',
        'vector<vector<int>> e={}; CHECK(solve(1,e,0)==vector<long long>({0}));',
        'vector<vector<int>> e={{0,1,0},{1,2,0}}; CHECK(solve(3,e,0)==vector<long long>({0,0,0}));',
        'vector<vector<int>> e={{0,1,INT_MAX},{1,2,INT_MAX}}; CHECK(solve(3,e,0)==vector<long long>({0,2147483647LL,4294967294LL}));',
    ],
    "Course Schedule Feasibility": [
        'vector<vector<int>> e={{0,1},{1,2}}; CHECK(solve(3,e));',
        'vector<vector<int>> e={{0,1},{1,0}}; CHECK(!solve(2,e));',
        'vector<vector<int>> e={}; CHECK(solve(4,e));',
        'vector<vector<int>> e={{0,0}}; CHECK(!solve(1,e));',
        'vector<vector<int>> e={{0,2},{1,2},{2,3}}; CHECK(solve(4,e));',
    ],
    "First Redundant Connection": [
        'vector<vector<int>> e={{0,1},{1,2},{0,2}}; CHECK(solve(3,e)==vector<int>({0,2}));',
        'vector<vector<int>> e={{0,1},{1,2}}; CHECK(solve(3,e).empty());',
        'vector<vector<int>> e={{0,0}}; CHECK(solve(1,e)==vector<int>({0,0}));',
        'vector<vector<int>> e={{0,1},{0,1}}; CHECK(solve(2,e)==vector<int>({0,1}));',
        'vector<vector<int>> e={}; CHECK(solve(3,e).empty());',
    ],
    "Minimum Spanning Tree Cost": [
        'CHECK(solve(3,vector<vector<int>>{{0,1,1},{1,2,2},{0,2,5}})==3);',
        'CHECK(solve(1,vector<vector<int>>{})==0);',
        'CHECK(solve(2,vector<vector<int>>{{0,1,-5}})==-5);',
        'CHECK(solve(3,vector<vector<int>>{{0,1,INT_MAX},{1,2,INT_MAX}})==4294967294LL);',
        'CHECK(solve(3,vector<vector<int>>{{0,1,5},{0,1,1},{1,2,2}})==3);',
    ],
    "Network Delay Time": [
        'vector<vector<int>> e={{0,1,1},{1,2,2}}; CHECK(solve(3,e,0)==3);',
        'vector<vector<int>> e={{0,1,1}}; CHECK(solve(3,e,0)==-1);',
        'vector<vector<int>> e={}; CHECK(solve(1,e,0)==0);',
        'vector<vector<int>> e={{0,1,0},{1,2,0}}; CHECK(solve(3,e,0)==0);',
        'vector<vector<int>> e={{0,1,INT_MAX},{1,2,INT_MAX}}; CHECK(solve(3,e,0)==4294967294LL);',
    ],
    "Transitive Reachability Queries": [
        'vector<vector<int>> e={{0,1},{1,2}}, q={{0,2},{2,0},{0,1}}; CHECK(solve(3,e,q)==vector<int>({1,0,1}));',
        'vector<vector<int>> e={}, q={{0,0},{0,1}}; CHECK(solve(2,e,q)==vector<int>({1,0}));',
        'vector<vector<int>> e={{0,1},{1,0}}, q={{0,1},{1,0}}; CHECK(solve(2,e,q)==vector<int>({1,1}));',
        'vector<vector<int>> e={{0,1}}, q={}; CHECK(solve(2,e,q).empty());',
        'vector<vector<int>> e={{0,1}}, q={{0,1},{0,1},{0,0}}; CHECK(solve(2,e,q)==vector<int>({1,1,1}));',
    ],
    "Find Town Judge": [
        'vector<vector<int>> e={{1,3},{2,3}}; CHECK(solve(3,e)==3);',
        'vector<vector<int>> e={{1,2},{2,1}}; CHECK(solve(2,e)==-1);',
        'vector<vector<int>> e={}; CHECK(solve(1,e)==1);',
        'vector<vector<int>> e={}; CHECK(solve(3,e)==-1);',
        'vector<vector<int>> e={{1,3},{2,3},{3,1}}; CHECK(solve(3,e)==-1);',
    ],
    "Generate Parentheses": [
        'auto r=generateParenthesis(0); CHECK(r==vector<string>({""}));',
        'auto r=generateParenthesis(1); CHECK(r==vector<string>({"()"}));',
        'auto r=generateParenthesis(2); sort(r.begin(),r.end()); CHECK(r==vector<string>({"(())","()()"}));',
        'auto r=generateParenthesis(3); sort(r.begin(),r.end()); CHECK(r==vector<string>({"((()))","(()())","(())()","()(())","()()()"}));',
        'auto r=generateParenthesis(4); set<string> u(r.begin(),r.end()); CHECK(r.size()==14 && u.size()==14); for(auto s:r){int b=0; CHECK(s.size()==8); for(char c:s){CHECK(c==40 || c==41); b+=(c==40?1:-1); CHECK(b>=0);} CHECK(b==0);}',
    ],
    "Generate Combinations": [
        'auto r=combine(4,2); sort(r.begin(),r.end()); CHECK(r==vector<vector<int>>({{1,2},{1,3},{1,4},{2,3},{2,4},{3,4}}));',
        'CHECK(combine(3,0)==vector<vector<int>>({{}}));',
        'CHECK(combine(3,3)==vector<vector<int>>({{1,2,3}}));',
        'auto r=combine(3,1); sort(r.begin(),r.end()); CHECK(r==vector<vector<int>>({{1},{2},{3}}));',
        'auto r=combine(5,3); set<vector<int>> u(r.begin(),r.end()); CHECK(r.size()==10 && u.size()==10); for(auto v:r){CHECK(v.size()==3 && v[0]>=1 && v[0]<v[1] && v[1]<v[2] && v[2]<=5);}',
    ],
    "N Queens Count": [
        'CHECK(solve(1)==1);',
        'CHECK(solve(2)==0);',
        'CHECK(solve(3)==0);',
        'CHECK(solve(4)==2);',
        'CHECK(solve(5)==10);',
    ],
    "Palindrome Partition Count": [
        'CHECK(solve("aab")==2);',
        'CHECK(solve("a")==1);',
        'CHECK(solve("abc")==1);',
        'CHECK(solve("aaa")==4);',
        'CHECK(solve("abba")==3);',
    ],
    "Combination Sum Count": [
        'vector<int> a={1,2,3}; CHECK(solve(a,3)==2);',
        'vector<int> a={1,1,1}; CHECK(solve(a,2)==3);',
        'vector<int> a={}; CHECK(solve(a,0)==1);',
        'vector<int> a={2,4}; CHECK(solve(a,3)==0);',
        'vector<int> a={5,1,2}; CHECK(solve(a,0)==1);',
    ],
    "Word Search": [
        'vector<vector<char>> a={{65,66,67,69},{83,70,67,83},{65,68,69,69}}; CHECK(solve(a,"ABCCED"));',
        'vector<vector<char>> a={{65,66,67,69},{83,70,67,83},{65,68,69,69}}; CHECK(solve(a,"SEE"));',
        'vector<vector<char>> a={{65,66,67,69},{83,70,67,83},{65,68,69,69}}; CHECK(!solve(a,"ABCB"));',
        'vector<vector<char>> a={{65}}; CHECK(solve(a,"A"));',
        'vector<vector<char>> a={{65}}; CHECK(!solve(a,"AA"));',
    ],
    "Subset Sum Feasibility": [
        'vector<int> a={3,34,4,12,5,2}; CHECK(solve(a,9));',
        'vector<int> a={3,34,4,12,5,2}; CHECK(!solve(a,30));',
        'vector<int> a={}; CHECK(solve(a,0));',
        'vector<int> a={2,2}; CHECK(solve(a,4));',
        'vector<int> a={7}; CHECK(!solve(a,1));',
    ],
    "Graph Coloring Feasibility": [
        'vector<vector<int>> a={{0,1,1},{1,0,1},{1,1,0}}; CHECK(!solve(a,2));',
        'vector<vector<int>> a={{0,1,1},{1,0,1},{1,1,0}}; CHECK(solve(a,3));',
        'vector<vector<int>> a={{0,1},{1,0}}; CHECK(!solve(a,1));',
        'vector<vector<int>> a={{0,0},{0,0}}; CHECK(solve(a,1));',
        'vector<vector<int>> a={{0,1,0},{1,0,1},{0,1,0}}; CHECK(solve(a,2));',
    ],
    "Restore IP Address Count": [
        'CHECK(solve("25525511135")==2);',
        'CHECK(solve("0000")==1);',
        'CHECK(solve("101023")==5);',
        'CHECK(solve("111")==0);',
        'CHECK(solve("256256256256")==0);',
    ],
}

results = []
for sample in samples:
    cases = tests.get(sample["problem"])
    if cases is None:
        continue
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "test.cpp"
        exe = Path(tmp) / "test.exe"
        harness = '\n#define CHECK(...) do { if (!(__VA_ARGS__)) { cerr << "Assertion failed: " << #__VA_ARGS__ << endl; return 1; } } while(0)\nint main() {\n'
        for i, case in enumerate(cases, 1):
            harness += '{ cerr << "Case ' + str(i) + '" << endl; ' + case + ' }\n'
        harness += 'return 0; }\n'
        src.write_text(sample["code"] + harness, encoding="utf-8")
        status, detail = "PASS", ""
        try:
            build = subprocess.run([compiler, "-std=c++14", "-O0", str(src), "-o", str(exe)], capture_output=True, text=True, timeout=30)
            if build.returncode:
                status, detail = "COMPILE_FAIL", build.stderr
            else:
                run = subprocess.run([str(exe)], capture_output=True, text=True, timeout=5)
                if run.returncode:
                    status, detail = "RUN_FAIL", run.stderr
        except subprocess.TimeoutExpired:
            status, detail = "TIMEOUT", "Compilation or execution exceeded timeout"
        results.append({"id": sample["id"], "problem": sample["problem"], "status": status, "cases": len(cases), "detail": detail})
        print(status, sample["id"], sample["problem"], flush=True)
        if detail:
            print(detail)
passed = sum(r["status"] == "PASS" for r in results)
print(f"Batch 5 implementations: {len(results)} | Passed: {passed} | Failed: {len(results)-passed}")
print(f"Cases scheduled: {sum(r['cases'] for r in results)}")
print(f"Untested implementations: {len(samples)-len(results)}")
(ROOT / "functional_tests").mkdir(exist_ok=True)
(ROOT / "functional_tests" / "batch5_report.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
raise SystemExit(0 if len(results)==58 and passed==58 else 1)





