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
    "Last Occurrence": [
        'vector<int> a={1,2,2,2,3}; CHECK(lastOccurrence(a,2)==3);',
        'vector<int> a={}; CHECK(lastOccurrence(a,2)==-1);',
        'vector<int> a={5}; CHECK(lastOccurrence(a,5)==0);',
        'vector<int> a={1,3,5}; CHECK(lastOccurrence(a,2)==-1);',
        'vector<int> a={4,4,4,4}; CHECK(lastOccurrence(a,4)==3);',
    ],
    "Integer Square Root": [
        'CHECK(integerSqrt(0)==0);',
        'CHECK(integerSqrt(1)==1);',
        'CHECK(integerSqrt(8)==2);',
        'CHECK(integerSqrt(144)==12);',
        'CHECK(integerSqrt(INT_MAX)==46340);',
    ],
    "Maximum Stock Profit": [
        'vector<int> a={7,1,5,3,6,4}; CHECK(maxProfit(a)==5);',
        'vector<int> a={7,6,4,3,1}; CHECK(maxProfit(a)==0);',
        'vector<int> a={5}; CHECK(maxProfit(a)==0);',
        'vector<int> a={1,2,3,4}; CHECK(maxProfit(a)==3);',
        'vector<int> a={3,3,3}; CHECK(maxProfit(a)==0);',
    ],
    "Product Except Self": [
        'vector<int> a={1,2,3,4}; vector<int> e={24,12,8,6}; CHECK(productExceptSelf(a)==e);',
        'vector<int> a={0,2,3}; vector<int> e={6,0,0}; CHECK(productExceptSelf(a)==e);',
        'vector<int> a={0,2,0}; vector<int> e={0,0,0}; CHECK(productExceptSelf(a)==e);',
        'vector<int> a={-1,2,-3}; vector<int> e={-6,3,-2}; CHECK(productExceptSelf(a)==e);',
        'vector<int> a={7}; vector<int> e={1}; CHECK(productExceptSelf(a)==e);',
    ],
    "Running Sum": [
        'vector<int> a={1,2,3,4}; vector<long long> e={1,3,6,10}; CHECK(runningSum(a)==e);',
        'vector<int> a={}; vector<long long> e={}; CHECK(runningSum(a)==e);',
        'vector<int> a={-5}; vector<long long> e={-5}; CHECK(runningSum(a)==e);',
        'vector<int> a={2,-3,4,-1}; vector<long long> e={2,-1,3,2}; CHECK(runningSum(a)==e);',
        'vector<int> a={INT_MAX,INT_MAX}; vector<long long> e={2147483647LL,4294967294LL}; CHECK(runningSum(a)==e);',
    ],
    "Count Pairs With Given Difference": [
        'vector<int> a={1,2,3,4}; CHECK(solve(a,1)==3);',
        'vector<int> a={1,1,1}; CHECK(solve(a,0)==3);',
        'vector<int> a={4,3,2,1}; CHECK(solve(a,-1)==3);',
        'vector<int> a={}; CHECK(solve(a,1)==0);',
        'vector<int> a={1,3,1,3}; CHECK(solve(a,2)==3);',
    ],
    "Sum of Absolute Deviations": [
        'vector<int> a={1,2,3}; CHECK(solve(a)==2);',
        'vector<int> a={5,5,5}; CHECK(solve(a)==0);',
        'vector<int> a={7}; CHECK(solve(a)==0);',
        'vector<int> a={-5,-2}; CHECK(solve(a)==3);',
        'vector<int> a={INT_MIN,INT_MAX}; CHECK(solve(a)==4294967295LL);',
    ],
    "Valid Anagram": [
        'CHECK(solve("anagram","nagaram")==true);',
        'CHECK(solve("rat","car")==false);',
        'CHECK(solve("","")==true);',
        'CHECK(solve("a","aa")==false);',
        'CHECK(solve("aabb","abab")==true);',
    ],
    "Minimum Feasible Capacity": [
        'vector<int> a={1,2,3,4,5,6,7,8,9,10}; CHECK(solve(a,5)==15);',
        'vector<int> a={3,2,2,4,1,4}; CHECK(solve(a,3)==6);',
        'vector<int> a={1,2,3}; CHECK(solve(a,1)==6);',
        'vector<int> a={1,2,3}; CHECK(solve(a,3)==3);',
        'vector<int> a={7}; CHECK(solve(a,1)==7);',
    ],
    "Equilibrium Index": [
        'vector<int> a={1,7,3,6,5,6}; CHECK(solve(a)==3);',
        'vector<int> a={1,2,3}; CHECK(solve(a)==-1);',
        'vector<int> a={7}; CHECK(solve(a)==0);',
        'vector<int> a={0,0,0}; CHECK(solve(a)==0);',
        'vector<int> a={-1,-1,0,1,1,0}; CHECK(solve(a)==5);',
    ],
    "Find Peak Element": [
        'vector<int> a={1,2,3,1}; CHECK(solve(a)==2);',
        'vector<int> a={5}; CHECK(solve(a)==0);',
        'vector<int> a={1,2,3,4}; CHECK(solve(a)==3);',
        'vector<int> a={4,3,2,1}; CHECK(solve(a)==0);',
        'vector<int> a={1,3,2,5,4}; int p=solve(a); CHECK(p>=0 && p<(int)a.size() && (p==0 || a[p]>a[p-1]) && (p==(int)a.size()-1 || a[p]>a[p+1]));',
    ],
    "Search Rotated Sorted Array": [
        'vector<int> a={4,5,6,7,0,1,2}; CHECK(solve(a,0)==4);',
        'vector<int> a={4,5,6,7,0,1,2}; CHECK(solve(a,3)==-1);',
        'vector<int> a={1}; CHECK(solve(a,1)==0);',
        'vector<int> a={1,2,3,4}; CHECK(solve(a,4)==3);',
        'vector<int> a={3,1}; CHECK(solve(a,1)==1);',
    ],
    "Search Sorted Matrix": [
        'vector<vector<int>> a={{1,3,5},{7,9,11}}; CHECK(solve(a,9)==true);',
        'vector<vector<int>> a={{1,3,5},{7,9,11}}; CHECK(solve(a,6)==false);',
        'vector<vector<int>> a={{5}}; CHECK(solve(a,5)==true);',
        'vector<vector<int>> a={{-5,-3,-1}}; CHECK(solve(a,-3)==true);',
        'vector<vector<int>> a={{1},{3},{5}}; CHECK(solve(a,5)==true);',
    ],
    "Missing Number in Sorted Array": [
        'vector<int> a={0,1,3,4}; CHECK(solve(a)==2);',
        'vector<int> a={1,2,3}; CHECK(solve(a)==0);',
        'vector<int> a={0,1,2}; CHECK(solve(a)==3);',
        'vector<int> a={}; CHECK(solve(a)==0);',
        'vector<int> a={0}; CHECK(solve(a)==1);',
    ],
    "Minimum Processing Speed": [
        'vector<int> a={3,6,7,11}; CHECK(solve(a,8)==4);',
        'vector<int> a={30,11,23,4,20}; CHECK(solve(a,5)==30);',
        'vector<int> a={30,11,23,4,20}; CHECK(solve(a,6)==23);',
        'vector<int> a={10}; CHECK(solve(a,10)==1);',
        'vector<int> a={1,1,1}; CHECK(solve(a,3)==1);',
    ],
    "Maximum Equal Allocation": [
        'vector<int> a={5,8,6}; CHECK(solve(a,3)==5);',
        'vector<int> a={2,5}; CHECK(solve(a,11)==0);',
        'vector<int> a={10}; CHECK(solve(a,2)==5);',
        'vector<int> a={1,1,1}; CHECK(solve(a,3)==1);',
        'vector<int> a={3,7,4}; CHECK(solve(a,1)==7);',
    ],
    "Range Sum Queries": [
        'vector<int> a={1,2,3,4}; vector<vector<int>> q={{0,3},{1,2},{2,2}}; vector<long long> e={10,5,3}; CHECK(solve(a,q)==e);',
        'vector<int> a={-1,2,-3}; vector<vector<int>> q={{0,2},{1,2}}; vector<long long> e={-2,-1}; CHECK(solve(a,q)==e);',
        'vector<int> a={7}; vector<vector<int>> q={{0,0}}; vector<long long> e={7}; CHECK(solve(a,q)==e);',
        'vector<int> a={1,2}; vector<vector<int>> q={}; vector<long long> e={}; CHECK(solve(a,q)==e);',
        'vector<int> a={INT_MAX,INT_MAX}; vector<vector<int>> q={{0,1}}; vector<long long> e={4294967294LL}; CHECK(solve(a,q)==e);',
    ],
    "Range Addition": [
        'vector<vector<int>> u={{1,3,2},{2,4,3},{0,2,-2}}; vector<long long> e={-2,0,3,5,3}; CHECK(solve(5,u)==e);',
        'vector<vector<int>> u={}; vector<long long> e={0,0,0}; CHECK(solve(3,u)==e);',
        'vector<vector<int>> u={{0,0,5}}; vector<long long> e={5}; CHECK(solve(1,u)==e);',
        'vector<vector<int>> u={{0,2,-3}}; vector<long long> e={-3,-3,-3}; CHECK(solve(3,u)==e);',
        'vector<vector<int>> u={{0,0,INT_MAX},{0,0,INT_MAX}}; vector<long long> e={4294967294LL}; CHECK(solve(1,u)==e);',
    ],
    "Maximum Weighted Rotation Sum": [
        'vector<int> a={4,3,2,6}; CHECK(solve(a)==26);',
        'vector<int> a={1,2,3}; CHECK(solve(a)==8);',
        'vector<int> a={7}; CHECK(solve(a)==0);',
        'vector<int> a={-1,-2,-3}; CHECK(solve(a)==-5);',
        'vector<int> a={5,5,5}; CHECK(solve(a)==15);',
    ],
    "Maximum Absolute Difference": [
        'vector<int> a={1,3,-1}; CHECK(solve(a)==5);',
        'vector<int> a={7}; CHECK(solve(a)==0);',
        'vector<int> a={4,4,4}; CHECK(solve(a)==2);',
        'vector<int> a={1,2,3,4}; CHECK(solve(a)==6);',
        'vector<int> a={INT_MIN,INT_MAX}; CHECK(solve(a)==4294967296LL);',
    ],
    "Left and Right Sum Differences": [
        'vector<int> a={10,4,8,3}; vector<long long> e={15,1,11,22}; CHECK(solve(a)==e);',
        'vector<int> a={7}; vector<long long> e={0}; CHECK(solve(a)==e);',
        'vector<int> a={}; vector<long long> e={}; CHECK(solve(a)==e);',
        'vector<int> a={-1,2,-3}; vector<long long> e={1,2,1}; CHECK(solve(a)==e);',
        'vector<int> a={INT_MAX,INT_MAX,INT_MAX}; vector<long long> e={4294967294LL,0,4294967294LL}; CHECK(solve(a)==e);',
    ],
    "Count Strictly Increasing Subarrays": [
        'vector<int> a={1,2,3}; CHECK(solve(a)==6);',
        'vector<int> a={3,2,1}; CHECK(solve(a)==3);',
        'vector<int> a={1,1,1}; CHECK(solve(a)==3);',
        'vector<int> a={1,2,1,2}; CHECK(solve(a)==6);',
        'vector<int> a={}; CHECK(solve(a)==0);',
    ],
    "Maximum Product Subarray": [
        'vector<int> a={2,3,-2,4}; CHECK(solve(a)==6);',
        'vector<int> a={-2,0,-1}; CHECK(solve(a)==0);',
        'vector<int> a={-2,3,-4}; CHECK(solve(a)==24);',
        'vector<int> a={-5}; CHECK(solve(a)==-5);',
        'vector<int> a={100000,100000}; CHECK(solve(a)==10000000000LL);',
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
print(f"Batch 3 implementations: {len(results)} | Passed: {passed} | Failed: {len(results)-passed}")
print(f"Cases scheduled: {sum(r['cases'] for r in results)}")
print(f"Untested implementations: {len(samples)-len(results)}")
(ROOT / "functional_tests").mkdir(exist_ok=True)
(ROOT / "functional_tests" / "batch3_report.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
raise SystemExit(0 if len(results)==46 and passed==46 else 1)



