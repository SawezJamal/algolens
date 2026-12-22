import json
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

DIR = Path(__file__).resolve().parent

samples = json.loads(
    (DIR / "batch1_samples.json")
    .read_text(encoding="utf-8-sig")
)

compiler = shutil.which("g++")

if not compiler:
    raise RuntimeError("g++ compiler not found.")

tests = {

    "Count Equal Row Column Pairs": [
        'vector<vector<int>> a={{1}}; CHECK(solve(a)==1);',
        'vector<vector<int>> a={{1,2},{2,1}}; CHECK(solve(a)==2);',
        'vector<vector<int>> a={{1,1},{1,1}}; CHECK(solve(a)==4);',
        'vector<vector<int>> a={{3,2,1},{1,7,6},{2,7,7}}; CHECK(solve(a)==1);',
        'vector<vector<int>> a={{1,2},{3,4}}; CHECK(solve(a)==0);',
        'vector<vector<int>> a={{-1,2},{2,-1}}; CHECK(solve(a)==2);',
        'vector<vector<int>> a={{1,11},{11,1}}; CHECK(solve(a)==2);'
    ],

    "Count Shift Equivalent String Pairs": [
        'vector<string> a={}; CHECK(solve(a)==0);',
        'vector<string> a={"abc"}; CHECK(solve(a)==0);',
        'vector<string> a={"abc","bcd","xyz"}; CHECK(solve(a)==3);',
        'vector<string> a={"az","ba","ab"}; CHECK(solve(a)==1);',
        'vector<string> a={"a","z","b"}; CHECK(solve(a)==3);',
        'vector<string> a={"","","a"}; CHECK(solve(a)==1);',
        'vector<string> a={"abc","abc","ab","bc"}; CHECK(solve(a)==2);'
    ],

    "Minimum Index Sum of Common Strings": [
        'vector<string> a={},b={"a"}; CHECK(solve(a,b)==-1);',
        'vector<string> a={"a"},b={"a"}; CHECK(solve(a,b)==0);',
        'vector<string> a={"a"},b={"b"}; CHECK(solve(a,b)==-1);',
        'vector<string> a={"a","b","c"},b={"c","b","a"}; CHECK(solve(a,b)==2);',
        'vector<string> a={"x","y","z"},b={"a","z"}; CHECK(solve(a,b)==3);',
        'vector<string> a={"abc","def"},b={"def","xyz"}; CHECK(solve(a,b)==1);',
        'vector<string> a={"","x"},b={"y",""}; CHECK(solve(a,b)==1);'
    ],

    "Single Element in Paired Array": [
        'vector<int> a={7}; CHECK(solve(a)==7);',
        'vector<int> a={1,2,2}; CHECK(solve(a)==1);',
        'vector<int> a={1,1,2}; CHECK(solve(a)==2);',
        'vector<int> a={1,1,2,3,3}; CHECK(solve(a)==2);',
        'vector<int> a={-5,-5,-2,0,0}; CHECK(solve(a)==-2);',
        'vector<int> a={1,1,2,2,3,4,4}; CHECK(solve(a)==3);',
        'vector<int> a={INT_MIN,0,0,INT_MAX,INT_MAX}; CHECK(solve(a)==INT_MIN);'
    ],

    "Search Unknown Length Sorted Array": [
        'vector<int> a={}; CHECK(solve(a,5)==-1);',
        'vector<int> a={7}; CHECK(solve(a,7)==0);',
        'vector<int> a={7}; CHECK(solve(a,8)==-1);',
        'vector<int> a={1,3,5,7,9}; CHECK(solve(a,9)==4);',
        'vector<int> a={1,3,5,7,9}; CHECK(solve(a,4)==-1);',
        'vector<int> a={-10,-5,0,5,10}; CHECK(solve(a,-10)==0);',
        'vector<int> a={INT_MIN,0,INT_MAX}; CHECK(solve(a,INT_MAX)==2);',
        'vector<int> a(1000); iota(a.begin(),a.end(),0); CHECK(solve(a,999)==999);'
    ],

    "Find Right Interval": [
        'vector<vector<int>> a={}; CHECK(solve(a).empty());',
        'vector<vector<int>> a={{1,2}}; CHECK(solve(a)==vector<int>({-1}));',
        'vector<vector<int>> a={{1,1}}; CHECK(solve(a)==vector<int>({0}));',
        'vector<vector<int>> a={{3,4},{2,3},{1,2}}; CHECK(solve(a)==vector<int>({-1,0,1}));',
        'vector<vector<int>> a={{1,4},{2,3},{3,4}}; CHECK(solve(a)==vector<int>({-1,2,-1}));',
        'vector<vector<int>> a={{-5,-2},{-2,0},{0,3}}; CHECK(solve(a)==vector<int>({1,2,-1}));',
        'vector<vector<int>> a={{0,INT_MAX},{INT_MAX,INT_MAX}}; CHECK(solve(a)==vector<int>({1,1}));'
    ],

    "Daily Temperatures": [
        'vector<int> a={}; CHECK(solve(a).empty());',
        'vector<int> a={70}; CHECK(solve(a)==vector<int>({0}));',
        'vector<int> a={30,40,50,60}; CHECK(solve(a)==vector<int>({1,1,1,0}));',
        'vector<int> a={60,50,40,30}; CHECK(solve(a)==vector<int>({0,0,0,0}));',
        'vector<int> a={70,70,70}; CHECK(solve(a)==vector<int>({0,0,0}));',
        'vector<int> a={73,74,75,71,69,72,76,73}; CHECK(solve(a)==vector<int>({1,1,4,2,1,1,0,0}));',
        'vector<int> a={30,30,40}; CHECK(solve(a)==vector<int>({2,1,0}));'
    ],

    "Largest Rectangle in Histogram": [
        'vector<int> a={}; CHECK(solve(a)==0);',
        'vector<int> a={5}; CHECK(solve(a)==5);',
        'vector<int> a={0,0,0}; CHECK(solve(a)==0);',
        'vector<int> a={2,1,5,6,2,3}; CHECK(solve(a)==10);',
        'vector<int> a={2,2,2}; CHECK(solve(a)==6);',
        'vector<int> a={1,2,3,4,5}; CHECK(solve(a)==9);',
        'vector<int> a={5,4,3,2,1}; CHECK(solve(a)==9);',
        'vector<int> a={INT_MAX,INT_MAX}; CHECK(solve(a)==2LL*INT_MAX);'
    ],

    "Maximum Sum Rectangle": [
        'vector<vector<int>> a={{5}}; CHECK(solve(a)==5);',
        'vector<vector<int>> a={{-5}}; CHECK(solve(a)==-5);',
        'vector<vector<int>> a={{1,2},{3,4}}; CHECK(solve(a)==10);',
        'vector<vector<int>> a={{-4,-2},{-7,-3}}; CHECK(solve(a)==-2);',
        'vector<vector<int>> a={{1,-2,3,4,-1}}; CHECK(solve(a)==7);',
        'vector<vector<int>> a={{-2},{3},{4},{-1}}; CHECK(solve(a)==7);',
        'vector<vector<int>> a={{1,-2,3},{-4,5,6},{-7,8,9}}; CHECK(solve(a)==29);',
        'vector<vector<int>> a={{INT_MAX,INT_MAX}}; CHECK(solve(a)==2LL*INT_MAX);'
    ]
}

assert len(samples) == 18
assert len(tests) == 9

assert set(tests) == {
    s["problem"] for s in samples
}

results = []
start = time.time()

print("=" * 65)
print("HELD-OUT BATCH 1 FUNCTIONAL VALIDATION")
print("=" * 65)

print("Compiler:", compiler)

for sample in samples:

    cases = tests[sample["problem"]]

    harness = sample["code"] + "\n"

    harness += """
#define CHECK(...) do { \
if (!(__VA_ARGS__)) { \
cerr << "Assertion failed: " << #__VA_ARGS__ << endl; \
return 1; \
} \
} while(0)

int main() {
"""

    for i, case in enumerate(cases, 1):
        harness += (
            '{ cerr << "Case ' + str(i) +
            '" << endl; ' + case + ' }\n'
        )

    harness += "return 0;\n}\n"

    status = "PASS"
    detail = ""
    compiled = False
    passed_cases = 0

    try:

        with tempfile.TemporaryDirectory() as tmp:

            cpp = Path(tmp) / "test.cpp"
            exe = Path(tmp) / "test.exe"

            cpp.write_text(
                harness,
                encoding="utf-8"
            )

            compilation = subprocess.run(
                [
                    compiler,
                    "-std=c++14",
                    "-O0",
                    str(cpp),
                    "-o",
                    str(exe)
                ],
                capture_output=True,
                text=True,
                timeout=30
            )

            if compilation.returncode != 0:

                status = "COMPILE_FAIL"
                detail = compilation.stderr

            else:

                compiled = True

                execution = subprocess.run(
                    [str(exe)],
                    capture_output=True,
                    text=True,
                    timeout=5
                )

                if execution.returncode != 0:

                    status = "TEST_FAIL"
                    detail = execution.stderr

                else:

                    passed_cases = len(cases)

    except subprocess.TimeoutExpired as e:

        status = "TIMEOUT"
        detail = str(e)

    except Exception as e:

        status = "ERROR"
        detail = str(e)

    results.append({
        "id": sample["id"],
        "problem": sample["problem"],
        "status": status,
        "compiled": compiled,
        "cases": len(cases),
        "passedCases": passed_cases,
        "detail": detail
    })

    print(
        f"{sample['id']:22} "
        f"{status:14} "
        f"{passed_cases}/{len(cases)} cases",
        flush=True
    )

    if status != "PASS":
        print(detail)

passed = sum(
    r["status"] == "PASS"
    for r in results
)

compiled_count = sum(
    r["compiled"] for r in results
)

total_cases = sum(
    r["cases"] for r in results
)

passed_cases = sum(
    r["passedCases"] for r in results
)

output = DIR / "batch1_validation_report.json"

output.write_text(
    json.dumps(results, indent=2),
    encoding="utf-8"
)

print("\n" + "=" * 65)
print("BATCH 1 VALIDATION SUMMARY")
print("=" * 65)

print("Implementations:", len(results))
print("Compilation passed:", compiled_count, "/18")
print("Functional validation passed:", passed, "/18")
print("Scheduled test executions:", total_cases)
print("Verified passing test executions:", passed_cases)

print(
    f"Implementation pass rate: "
    f"{passed/len(results)*100:.2f}%"
)

print(f"Elapsed time: {time.time()-start:.2f}s")
print("Report saved:", output)
print("No model predictions performed.")

if passed == 18:
    print("BATCH 1 FUNCTIONAL VALIDATION: PASS")
else:
    print("BATCH 1 FUNCTIONAL VALIDATION: FAIL")
    raise SystemExit(1)

