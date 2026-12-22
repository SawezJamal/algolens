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
    "First Unique Character": [
        'CHECK(firstUnique("leetcode")==0);',
        'CHECK(firstUnique("loveleetcode")==2);',
        'CHECK(firstUnique("aabb")==-1);',
        'CHECK(firstUnique("")==-1);',
        'CHECK(firstUnique("z")==0);',
    ],
    "Count Distinct Elements": [
        'vector<int> a={1,2,2,3,1}; CHECK(countDistinct(a)==3);',
        'vector<int> a={}; CHECK(countDistinct(a)==0);',
        'vector<int> a={7,7,7}; CHECK(countDistinct(a)==1);',
        'vector<int> a={-2,-1,0,-2}; CHECK(countDistinct(a)==3);',
        'vector<int> a={INT_MIN,INT_MAX,0}; CHECK(countDistinct(a)==3);',
    ],
    "Majority Element": [
        'vector<int> a={3,2,3}; CHECK(solve(a)==3);',
        'vector<int> a={2,2,1,1,1,2,2}; CHECK(solve(a)==2);',
        'vector<int> a={7}; CHECK(solve(a)==7);',
        'vector<int> a={-3,-3,1}; CHECK(solve(a)==-3);',
        'vector<int> a={0,0,0,1,2}; CHECK(solve(a)==0);',
    ],
    "Longest Consecutive Sequence": [
        'vector<int> a={100,4,200,1,3,2}; CHECK(solve(a)==4);',
        'vector<int> a={}; CHECK(solve(a)==0);',
        'vector<int> a={5}; CHECK(solve(a)==1);',
        'vector<int> a={1,2,2,3}; CHECK(solve(a)==3);',
        'vector<int> a={-2,-1,0,1,8}; CHECK(solve(a)==4);',
        'vector<int> a={999999999,1000000000,-1000000000}; CHECK(solve(a)==2);',
    ],
    "Isomorphic Strings": [
        'CHECK(solve("egg","add")==true);',
        'CHECK(solve("foo","bar")==false);',
        'CHECK(solve("paper","title")==true);',
        'CHECK(solve("ab","aa")==false);',
        'CHECK(solve("","")==true);',
        'CHECK(solve("a","ab")==false);',
    ],
    "Subarray Sum Equals K": [
        'vector<int> a={1,1,1}; CHECK(solve(a,2)==2);',
        'vector<int> a={1,2,3}; CHECK(solve(a,3)==2);',
        'vector<int> a={1,-1,0}; CHECK(solve(a,0)==3);',
        'vector<int> a={0,0,0}; CHECK(solve(a,0)==6);',
        'vector<int> a={}; CHECK(solve(a,0)==0);',
        'vector<int> a={INT_MAX,INT_MAX,-INT_MAX}; CHECK(solve(a,INT_MAX)==3);',
    ],
    "Minimum Moves to Equal Elements": [
        'vector<int> a={1,2,3}; CHECK(solve(a)==3);',
        'vector<int> a={5,5,5}; CHECK(solve(a)==0);',
        'vector<int> a={7}; CHECK(solve(a)==0);',
        'vector<int> a={-3,-1,2}; CHECK(solve(a)==7);',
        'vector<int> a={INT_MIN,INT_MAX}; CHECK(solve(a)==4294967295LL);',
    ],
    "Connected Components Using Edge List": [
        'vector<vector<int>> e={{0,1},{1,2},{3,4}}; CHECK(solve(5,e)==2);',
        'vector<vector<int>> e={}; CHECK(solve(4,e)==4);',
        'vector<vector<int>> e={}; CHECK(solve(1,e)==1);',
        'vector<vector<int>> e={{0,1},{0,1},{1,1}}; CHECK(solve(3,e)==2);',
        'vector<vector<int>> e={{0,1},{1,2},{2,0}}; CHECK(solve(3,e)==1);',
        'vector<vector<int>> e={{0,1},{2,3},{1,2}}; CHECK(solve(4,e)==1);',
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
print(f"Batch 2 implementations: {len(results)} | Passed: {passed} | Failed: {len(results)-passed}")
print(f"Cases scheduled: {sum(r['cases'] for r in results)}")
print(f"Untested implementations: {len(samples)-len(results)}")
(ROOT / "functional_tests").mkdir(exist_ok=True)
(ROOT / "functional_tests" / "batch2_report.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
raise SystemExit(0 if len(results)==16 and passed==16 else 1)


