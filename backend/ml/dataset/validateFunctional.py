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
    "Intersection of Two Arrays": [
        'vector<int> a={4,9,5,4}, b={9,4,9,8,4}; auto r=intersection(a,b); sort(r.begin(),r.end()); CHECK(r==vector<int>({4,9}));',
        'vector<int> a={}, b={1}; CHECK(intersection(a,b).empty());',
        'vector<int> a={-1,-1,0}, b={-1}; CHECK(intersection(a,b)==vector<int>({-1}));',
        'vector<int> a={1}, b={2}; CHECK(intersection(a,b).empty());',
    ],
    "First Occurrence": [
        'vector<int> a={1,2,2,2,4}; CHECK(firstOccurrence(a,2)==1);',
        'vector<int> a={}; CHECK(firstOccurrence(a,2)==-1);',
        'vector<int> a={-3,-3,0}; CHECK(firstOccurrence(a,-3)==0);',
        'vector<int> a={1,3,5}; CHECK(firstOccurrence(a,4)==-1);',
        'vector<int> a={7}; CHECK(firstOccurrence(a,7)==0);',
    ],
    "Climbing Stairs": [
        'CHECK(climbStairs(0)==1);',
        'CHECK(climbStairs(1)==1);',
        'CHECK(climbStairs(2)==2);',
        'CHECK(climbStairs(5)==8);',
        'CHECK(climbStairs(10)==89);',
    ],
    "Maximum Sum Subarray of Size K": [
        'vector<int> a={2,1,5,1,3,2}; CHECK(maxSum(a,3)==9);',
        'vector<int> a={-5,-2,-8}; CHECK(maxSum(a,2)==-7);',
        'vector<int> a={-4}; CHECK(maxSum(a,1)==-4);',
        'vector<int> a={1,-2,3}; CHECK(maxSum(a,3)==2);',
        'vector<int> a={2147483647,2147483647}; CHECK(maxSum(a,2)==4294967294LL);',
    ],
    "Sort Integer Array": [
        'vector<int> a={3,-1,2,2,0}; CHECK(sortArray(a)==vector<int>({-1,0,2,2,3}));',
        'vector<int> a={}; CHECK(sortArray(a).empty());',
        'vector<int> a={7}; CHECK(sortArray(a)==vector<int>({7}));',
        'vector<int> a={3,2,1}; CHECK(sortArray(a)==vector<int>({1,2,3}));',
        'vector<int> a={INT_MAX,INT_MIN,0}; CHECK(sortArray(a)==vector<int>({INT_MIN,0,INT_MAX}));',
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
print(f"Pilot implementations: {len(results)} | Passed: {passed} | Failed: {len(results)-passed}")
print(f"Cases scheduled: {sum(r['cases'] for r in results)}")
print(f"Untested implementations: {len(samples)-len(results)}")
(ROOT / "functional_tests").mkdir(exist_ok=True)
(ROOT / "functional_tests" / "pilot_report.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
raise SystemExit(0 if len(results)==10 and passed==10 else 1)

