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
    "Sort Colors": [
        'vector<int> a={2,0,2,1,1,0}; vector<int> e={0,0,1,1,2,2}; sortColors(a); CHECK(a==e);',
        'vector<int> a={}; sortColors(a); CHECK(a.empty());',
        'vector<int> a={1}; vector<int> e={1}; sortColors(a); CHECK(a==e);',
        'vector<int> a={2,2,2}; vector<int> e={2,2,2}; sortColors(a); CHECK(a==e);',
        'vector<int> a={2,1,0}; vector<int> e={0,1,2}; sortColors(a); CHECK(a==e);',
    ],
    "Maximum Element": [
        'vector<int> a={3,1,9,2}; CHECK(findMaximum(a)==9);',
        'vector<int> a={-5,-2,-8}; CHECK(findMaximum(a)==-2);',
        'vector<int> a={7}; CHECK(findMaximum(a)==7);',
        'vector<int> a={4,4,4}; CHECK(findMaximum(a)==4);',
        'vector<int> a={INT_MIN,INT_MAX,0}; CHECK(findMaximum(a)==INT_MAX);',
    ],
    "House Robber": [
        'vector<int> a={1,2,3,1}; CHECK(rob(a)==4);',
        'vector<int> a={2,7,9,3,1}; CHECK(rob(a)==12);',
        'vector<int> a={}; CHECK(rob(a)==0);',
        'vector<int> a={7}; CHECK(rob(a)==7);',
        'vector<int> a={INT_MAX,0,INT_MAX}; CHECK(rob(a)==4294967294LL);',
    ],
    "Longest Common Subsequence": [
        'CHECK(longestCommonSubsequence("abcde","ace")==3);',
        'CHECK(longestCommonSubsequence("abc","abc")==3);',
        'CHECK(longestCommonSubsequence("abc","def")==0);',
        'CHECK(longestCommonSubsequence("","abc")==0);',
        'CHECK(longestCommonSubsequence("aab","aba")==2);',
    ],
    "Minimum Size Subarray Sum": [
        'vector<int> a={2,3,1,2,4,3}; CHECK(minSubArrayLen(7,a)==2);',
        'vector<int> a={1,4,4}; CHECK(minSubArrayLen(4,a)==1);',
        'vector<int> a={1,1,1}; CHECK(minSubArrayLen(5,a)==0);',
        'vector<int> a={}; CHECK(minSubArrayLen(1,a)==0);',
        'vector<int> a={1500000000,1500000000}; CHECK(minSubArrayLen(INT_MAX,a)==2);',
    ],
    "Container With Most Water": [
        'vector<int> a={1,8,6,2,5,4,8,3,7}; CHECK(maxArea(a)==49);',
        'vector<int> a={1,1}; CHECK(maxArea(a)==1);',
        'vector<int> a={0,0,0}; CHECK(maxArea(a)==0);',
        'vector<int> a={4,3,2,1,4}; CHECK(maxArea(a)==16);',
        'vector<int> a={INT_MAX,0,INT_MAX}; CHECK(maxArea(a)==4294967294LL);',
    ],
    "Target Membership": [
        'vector<int> a={4,1,7,2}; CHECK(solve(a,7)==true);',
        'vector<int> a={4,1,7,2}; CHECK(solve(a,5)==false);',
        'vector<int> a={}; CHECK(solve(a,1)==false);',
        'vector<int> a={-3,-3,0}; CHECK(solve(a,-3)==true);',
        'vector<int> a={INT_MIN}; CHECK(solve(a,INT_MIN)==true);',
    ],
    "Minimum Element": [
        'vector<int> a={3,1,9,2}; CHECK(solve(a)==1);',
        'vector<int> a={-5,-2,-8}; CHECK(solve(a)==-8);',
        'vector<int> a={7}; CHECK(solve(a)==7);',
        'vector<int> a={4,4,4}; CHECK(solve(a)==4);',
        'vector<int> a={INT_MIN,INT_MAX,0}; CHECK(solve(a)==INT_MIN);',
    ],
    "Edit Distance": [
        'CHECK(solve("horse","ros")==3);',
        'CHECK(solve("kitten","sitting")==3);',
        'CHECK(solve("","abc")==3);',
        'CHECK(solve("abc","abc")==0);',
        'CHECK(solve("a","b")==1);',
    ],
    "Move Zeroes": [
        'vector<int> a={0,1,0,3,12}; vector<int> e={1,3,12,0,0}; CHECK(solve(a)==e);',
        'vector<int> a={}; vector<int> e={}; CHECK(solve(a)==e);',
        'vector<int> a={0,0,0}; vector<int> e={0,0,0}; CHECK(solve(a)==e);',
        'vector<int> a={1,2,3}; vector<int> e={1,2,3}; CHECK(solve(a)==e);',
        'vector<int> a={0,-2,0,-1}; vector<int> e={-2,-1,0,0}; CHECK(solve(a)==e);',
    ],
    "Longest Unique Substring": [
        'CHECK(solve("abcabcbb")==3);',
        'CHECK(solve("bbbbb")==1);',
        'CHECK(solve("pwwkew")==3);',
        'CHECK(solve("")==0);',
        'CHECK(solve("aA b")==4);',
    ],
    "Maximum Consecutive Ones III": [
        'vector<int> a={1,1,1,0,0,0,1,1,1,1,0}; CHECK(solve(a,2)==6);',
        'vector<int> a={0,0,0}; CHECK(solve(a,1)==1);',
        'vector<int> a={1,1,0,1}; CHECK(solve(a,0)==2);',
        'vector<int> a={}; CHECK(solve(a,2)==0);',
        'vector<int> a={0,1,0}; CHECK(solve(a,5)==3);',
    ],
    "Squares of Sorted Array": [
        'vector<int> a={-4,-1,0,3,10}; vector<int> e={0,1,9,16,100}; CHECK(solve(a)==e);',
        'vector<int> a={-7,-3,2,3,11}; vector<int> e={4,9,9,49,121}; CHECK(solve(a)==e);',
        'vector<int> a={}; vector<int> e={}; CHECK(solve(a)==e);',
        'vector<int> a={-5}; vector<int> e={25}; CHECK(solve(a)==e);',
        'vector<int> a={-10000,0,10000}; vector<int> e={0,100000000,100000000}; CHECK(solve(a)==e);',
    ],
    "Subsequence Matching": [
        'CHECK(solve("abc","ahbgdc")==true);',
        'CHECK(solve("axc","ahbgdc")==false);',
        'CHECK(solve("","abc")==true);',
        'CHECK(solve("a","")==false);',
        'CHECK(solve("aaa","aa")==false);',
    ],
    "Valid Palindrome": [
        'CHECK(solve("racecar")==true);',
        'CHECK(solve("abba")==true);',
        'CHECK(solve("abc")==false);',
        'CHECK(solve("")==true);',
        'CHECK(solve("Aa")==false);',
    ],
    "Minimum Difference Pair": [
        'vector<int> a={1,3,15}; vector<int> b={8,10,16}; CHECK(solve(a,b)==1);',
        'vector<int> a={1,3,5}; vector<int> b={3,4}; CHECK(solve(a,b)==0);',
        'vector<int> a={-8,-4}; vector<int> b={-3,2}; CHECK(solve(a,b)==1);',
        'vector<int> a={5}; vector<int> b={9}; CHECK(solve(a,b)==4);',
        'vector<int> a={INT_MIN}; vector<int> b={INT_MAX}; CHECK(solve(a,b)==4294967295LL);',
    ],
    "Triplet Sum Existence": [
        'vector<int> a={1,4,45,6,10,8}; CHECK(solve(a,22)==true);',
        'vector<int> a={1,2,3}; CHECK(solve(a,7)==false);',
        'vector<int> a={1,1,1}; CHECK(solve(a,3)==true);',
        'vector<int> a={1,2}; CHECK(solve(a,3)==false);',
        'vector<int> a={INT_MAX,INT_MAX,-INT_MAX}; CHECK(solve(a,INT_MAX)==true);',
    ],
    "Longest Bounded Frequency Substring": [
        'CHECK(solve("abcabcbb",1)==3);',
        'CHECK(solve("aaaaa",2)==2);',
        'CHECK(solve("aabbcc",2)==6);',
        'CHECK(solve("",1)==0);',
        'CHECK(solve("aaabbbccc",2)==4);',
    ],
    "Sort Binary Array": [
        'vector<int> a={1,0,1,0,0}; vector<int> e={0,0,0,1,1}; CHECK(solve(a)==e);',
        'vector<int> a={}; vector<int> e={}; CHECK(solve(a)==e);',
        'vector<int> a={1,1,1}; vector<int> e={1,1,1}; CHECK(solve(a)==e);',
        'vector<int> a={0,0,0}; vector<int> e={0,0,0}; CHECK(solve(a)==e);',
        'vector<int> a={1,0}; vector<int> e={0,1}; CHECK(solve(a)==e);',
    ],
    "Maximum Adjacent Gap": [
        'vector<int> a={3,6,9,1}; CHECK(solve(a)==3);',
        'vector<int> a={10}; CHECK(solve(a)==0);',
        'vector<int> a={}; CHECK(solve(a)==0);',
        'vector<int> a={5,5,5}; CHECK(solve(a)==0);',
        'vector<int> a={-1000000000,1000000000}; CHECK(solve(a)==2000000000LL);',
    ],
    "H-Index": [
        'vector<int> a={3,0,6,1,5}; CHECK(solve(a)==3);',
        'vector<int> a={1,3,1}; CHECK(solve(a)==1);',
        'vector<int> a={}; CHECK(solve(a)==0);',
        'vector<int> a={0,0,0}; CHECK(solve(a)==0);',
        'vector<int> a={INT_MAX,INT_MAX,INT_MAX}; CHECK(solve(a)==3);',
    ],
    "Check Arithmetic Progression": [
        'vector<int> a={3,5,1}; CHECK(solve(a)==true);',
        'vector<int> a={1,2,4}; CHECK(solve(a)==false);',
        'vector<int> a={}; CHECK(solve(a)==true);',
        'vector<int> a={7,7,7}; CHECK(solve(a)==true);',
        'vector<int> a={0,0,2}; CHECK(solve(a)==false);',
    ],
    "Minimum Coin Change": [
        'vector<int> a={1,2,5}; CHECK(solve(a,11)==3);',
        'vector<int> a={2}; CHECK(solve(a,3)==-1);',
        'vector<int> a={1}; CHECK(solve(a,0)==0);',
        'vector<int> a={1,3,4}; CHECK(solve(a,6)==2);',
        'vector<int> a={5,7}; CHECK(solve(a,1)==-1);',
    ],
    "Unique Grid Paths": [
        'CHECK(solve(3,7)==28);',
        'CHECK(solve(3,2)==3);',
        'CHECK(solve(1,1)==1);',
        'CHECK(solve(1,10)==1);',
        'CHECK(solve(5,5)==70);',
    ],
    "Minimum Grid Path Sum": [
        'vector<vector<int>> a={{1,3,1},{1,5,1},{4,2,1}}; CHECK(solve(a)==7);',
        'vector<vector<int>> a={{1,2,3},{4,5,6}}; CHECK(solve(a)==12);',
        'vector<vector<int>> a={{7}}; CHECK(solve(a)==7);',
        'vector<vector<int>> a={{0,0},{0,0}}; CHECK(solve(a)==0);',
        'vector<vector<int>> a={{INT_MAX,INT_MAX}}; CHECK(solve(a)==4294967294LL);',
    ],
    "Zero One Knapsack": [
        'vector<int> w={1,3,4,5}, v={1,4,5,7}; CHECK(solve(w,v,7)==9);',
        'vector<int> w={2}, v={3}; CHECK(solve(w,v,6)==3);',
        'vector<int> w={1,2}, v={5,6}; CHECK(solve(w,v,0)==0);',
        'vector<int> w={}, v={}; CHECK(solve(w,v,10)==0);',
        'vector<int> w={5,6}, v={10,20}; CHECK(solve(w,v,4)==0);',
    ],
    "Decode Ways": [
        'CHECK(solve("12")==2);',
        'CHECK(solve("226")==3);',
        'CHECK(solve("06")==0);',
        'CHECK(solve("10")==1);',
        'CHECK(solve("11106")==2);',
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
print(f"Batch 4 implementations: {len(results)} | Passed: {passed} | Failed: {len(results)-passed}")
print(f"Cases scheduled: {sum(r['cases'] for r in results)}")
print(f"Untested implementations: {len(samples)-len(results)}")
(ROOT / "functional_tests").mkdir(exist_ok=True)
(ROOT / "functional_tests" / "batch4_report.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
raise SystemExit(0 if len(results)==54 and passed==54 else 1)




