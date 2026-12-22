import json
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

DIR = Path(__file__).resolve().parent

samples = json.loads(
    (DIR / "batch2_samples.json")
    .read_text(encoding="utf-8-sig")
)

compiler = shutil.which("g++")

if not compiler:
    raise RuntimeError("g++ compiler not found.")

tests = {

    "Sort Fixed Length Strings": [
        'vector<string> a={}; CHECK(solve(a).empty());',
        'vector<string> a={"abc"}; CHECK(solve(a)==vector<string>({"abc"}));',
        'vector<string> a={"cab","abc","bca"}; CHECK(solve(a)==vector<string>({"abc","bca","cab"}));',
        'vector<string> a={"z","a","m","a"}; CHECK(solve(a)==vector<string>({"a","a","m","z"}));',
        'vector<string> a={"","",""}; CHECK(solve(a)==a);',
        'vector<string> a={"aaa","aab","aaa","aba"}; CHECK(solve(a)==vector<string>({"aaa","aaa","aab","aba"}));',
        'vector<string> a={"zz","za","az","aa"}; CHECK(solve(a)==vector<string>({"aa","az","za","zz"}));'
    ],

    "Sort Linked List": [
        'CHECK(solve(nullptr)==nullptr);',
        'Node a(5); Node* p=solve(&a); CHECK(p && p->val==5 && !p->next);',
        'Node a(2),b(1); a.next=&b; Node* p=solve(&a); CHECK(p && p->val==1 && p->next && p->next->val==2 && !p->next->next);',
        'Node a(3),b(2),c(1); a.next=&b; b.next=&c; Node* p=solve(&a); vector<int> r; while(p && r.size()<4){r.push_back(p->val);p=p->next;} CHECK(!p && r==vector<int>({1,2,3}));',
        'Node a(2),b(1),c(2),d(-1); a.next=&b;b.next=&c;c.next=&d; Node* p=solve(&a); vector<int> r; while(p && r.size()<5){r.push_back(p->val);p=p->next;} CHECK(!p && r==vector<int>({-1,1,2,2}));',
        'Node a(1),b(2),c(3); a.next=&b;b.next=&c; Node* p=solve(&a); vector<int> r; while(p && r.size()<4){r.push_back(p->val);p=p->next;} CHECK(!p && r==vector<int>({1,2,3}));',
        'Node a(INT_MAX),b(INT_MIN); a.next=&b; Node* p=solve(&a); CHECK(p && p->val==INT_MIN && p->next && p->next->val==INT_MAX && !p->next->next);'
    ],

    "Sort Calendar Dates": [
        'vector<vector<int>> a={}; CHECK(solve(a).empty());',
        'vector<vector<int>> a={{2024,2,29}}; CHECK(solve(a)==a);',
        'vector<vector<int>> a={{2024,12,31},{2024,1,1}}; CHECK(solve(a)==vector<vector<int>>({{2024,1,1},{2024,12,31}}));',
        'vector<vector<int>> a={{2100,1,1},{1900,12,31},{2000,2,29}}; CHECK(solve(a)==vector<vector<int>>({{1900,12,31},{2000,2,29},{2100,1,1}}));',
        'vector<vector<int>> a={{2025,5,20},{2025,5,1},{2025,5,10}}; CHECK(solve(a)==vector<vector<int>>({{2025,5,1},{2025,5,10},{2025,5,20}}));',
        'vector<vector<int>> a={{2020,1,1},{2019,1,1},{2020,1,1}}; CHECK(solve(a)==vector<vector<int>>({{2019,1,1},{2020,1,1},{2020,1,1}}));',
        'vector<vector<int>> a={{2026,3,2},{2026,1,31},{2026,2,1}}; CHECK(solve(a)==vector<vector<int>>({{2026,1,31},{2026,2,1},{2026,3,2}}));'
    ],

    "Shortest Unsorted Continuous Subarray": [
        'vector<int> a={}; CHECK(solve(a)==0);',
        'vector<int> a={1}; CHECK(solve(a)==0);',
        'vector<int> a={1,2,3,4}; CHECK(solve(a)==0);',
        'vector<int> a={2,6,4,8,10,9,15}; CHECK(solve(a)==5);',
        'vector<int> a={5,4,3,2,1}; CHECK(solve(a)==5);',
        'vector<int> a={1,3,2,2,2}; CHECK(solve(a)==4);',
        'vector<int> a={1,1,1}; CHECK(solve(a)==0);',
        'vector<int> a={-3,-1,-2,0}; CHECK(solve(a)==2);'
    ],

    "Matrix Chain Multiplication": [
        'vector<int> a={10,20}; CHECK(solve(a)==0);',
        'vector<int> a={10,20,30}; CHECK(solve(a)==6000);',
        'vector<int> a={10,30,5,60}; CHECK(solve(a)==4500);',
        'vector<int> a={40,20,30,10,30}; CHECK(solve(a)==26000);',
        'vector<int> a={1,1,1,1}; CHECK(solve(a)==2);',
        'vector<int> a={30,35,15,5,10,20,25}; CHECK(solve(a)==15125);',
        'vector<int> a={100000,100000,100000}; CHECK(solve(a)==1000000000000000LL);'
    ],

    "Longest Increasing Subsequence": [
        'vector<int> a={}; CHECK(solve(a)==0);',
        'vector<int> a={7}; CHECK(solve(a)==1);',
        'vector<int> a={10,9,2,5,3,7,101,18}; CHECK(solve(a)==4);',
        'vector<int> a={0,1,0,3,2,3}; CHECK(solve(a)==4);',
        'vector<int> a={7,7,7,7}; CHECK(solve(a)==1);',
        'vector<int> a={5,4,3,2,1}; CHECK(solve(a)==1);',
        'vector<int> a={-3,-2,-1,0,1}; CHECK(solve(a)==5);',
        'vector<int> a={INT_MIN,0,INT_MAX}; CHECK(solve(a)==3);'
    ],

    "Boolean Parenthesization Count": [
        'CHECK(solve("T")==1);',
        'CHECK(solve("F")==0);',
        'CHECK(solve("T&F")==0);',
        'CHECK(solve("T|F")==1);',
        'CHECK(solve("T^T")==0);',
        'CHECK(solve("T|T&F")==1);',
        'CHECK(solve("T|T|T|T")==5);',
        'CHECK(solve("T|T&F^T")==4);'
    ],

    "Minimum Window Substring": [
        'CHECK(solve("","a")=="");',
        'CHECK(solve("abc","")=="");',
        'CHECK(solve("ADOBECODEBANC","ABC")=="BANC");',
        'CHECK(solve("a","a")=="a");',
        'CHECK(solve("a","aa")=="");',
        'CHECK(solve("aaab","aab")=="aab");',
        'CHECK(solve("abxxba","ab")=="ab");',
        'CHECK(solve("aAa","A")=="A");'
    ],

    "Trapping Rain Water": [
        'vector<int> a={}; CHECK(solve(a)==0);',
        'vector<int> a={5}; CHECK(solve(a)==0);',
        'vector<int> a={0,1,0,2,1,0,1,3,2,1,2,1}; CHECK(solve(a)==6);',
        'vector<int> a={4,2,0,3,2,5}; CHECK(solve(a)==9);',
        'vector<int> a={1,2,3,4}; CHECK(solve(a)==0);',
        'vector<int> a={4,3,2,1}; CHECK(solve(a)==0);',
        'vector<int> a={3,0,3}; CHECK(solve(a)==3);',
        'vector<int> a={INT_MAX,0,0,INT_MAX}; CHECK(solve(a)==2LL*INT_MAX);'
    ],

    "Interval List Intersection": [
        'vector<vector<int>> a={},b={{1,2}}; CHECK(solve(a,b).empty());',
        'vector<vector<int>> a={{1,2}},b={{3,4}}; CHECK(solve(a,b).empty());',
        'vector<vector<int>> a={{1,5}},b={{2,3}}; CHECK(solve(a,b)==vector<vector<int>>({{2,3}}));',
        'vector<vector<int>> a={{1,3}},b={{3,5}}; CHECK(solve(a,b)==vector<vector<int>>({{3,3}}));',
        'vector<vector<int>> a={{0,2},{5,10},{13,23},{24,25}},b={{1,5},{8,12},{15,24},{25,26}}; CHECK(solve(a,b)==vector<vector<int>>({{1,2},{5,5},{8,10},{15,23},{24,24},{25,25}}));',
        'vector<vector<int>> a={{-5,-1}},b={{-3,0}}; CHECK(solve(a,b)==vector<vector<int>>({{-3,-1}}));',
        'vector<vector<int>> a={{1,3},{5,7}},b={{1,3},{5,7}}; CHECK(solve(a,b)==a);',
        'vector<vector<int>> a={{INT_MIN,INT_MAX}},b={{0,0}}; CHECK(solve(a,b)==vector<vector<int>>({{0,0}}));'
    ]
}

assert len(samples) == 20
assert len(tests) == 10

assert set(tests) == {
    s["problem"] for s in samples
}

results = []
start = time.time()

print("=" * 65)
print("HELD-OUT BATCH 2 FUNCTIONAL VALIDATION")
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

output = DIR / "batch2_validation_report.json"

output.write_text(
    json.dumps(results, indent=2),
    encoding="utf-8"
)

print("\n" + "=" * 65)
print("BATCH 2 VALIDATION SUMMARY")
print("=" * 65)

print("Implementations:", len(results))
print("Compilation passed:", compiled_count, "/20")
print("Functional validation passed:", passed, "/20")
print("Scheduled test executions:", total_cases)
print("Verified passing test executions:", passed_cases)

print(
    f"Implementation pass rate: "
    f"{passed/len(results)*100:.2f}%"
)

print(f"Elapsed time: {time.time()-start:.2f}s")
print("Report saved:", output)
print("No model predictions performed.")

if passed == 20:
    print("BATCH 2 FUNCTIONAL VALIDATION: PASS")
else:
    print("BATCH 2 FUNCTIONAL VALIDATION: FAIL")
    raise SystemExit(1)


