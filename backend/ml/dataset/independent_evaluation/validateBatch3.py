import json
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

DIR = Path(__file__).resolve().parent

samples = json.loads(
    (DIR / "batch3_samples.json")
    .read_text(encoding="utf-8-sig")
)

compiler = shutil.which("g++")

if not compiler:
    raise RuntimeError("g++ compiler not found.")

tests = {

    "Priority Based Task Scheduling": [
        'vector<vector<int>> a={}; CHECK(solve(a).empty());',
        'vector<vector<int>> a={{0,5}}; CHECK(solve(a)==vector<int>({0}));',
        'vector<vector<int>> a={{0,1},{0,3},{0,2}}; CHECK(solve(a)==vector<int>({1,2,0}));',
        'vector<vector<int>> a={{0,5},{0,5},{0,5}}; CHECK(solve(a)==vector<int>({0,1,2}));',
        'vector<vector<int>> a={{5,10},{0,1},{2,3}}; CHECK(solve(a)==vector<int>({1,2,0}));',
        'vector<vector<int>> a={{0,2},{1,10},{0,1}}; CHECK(solve(a)==vector<int>({0,1,2}));',
        'vector<vector<int>> a={{INT_MAX,1},{INT_MAX,2}}; CHECK(solve(a)==vector<int>({1,0}));'
    ],

    "Maximize Capital With Limited Projects": [
        'vector<int> p={},c={}; CHECK(solve(3,5,p,c)==5);',
        'vector<int> p={1,2,3},c={0,1,1}; CHECK(solve(2,0,p,c)==4);',
        'vector<int> p={5},c={10}; CHECK(solve(1,0,p,c)==0);',
        'vector<int> p={5},c={0}; CHECK(solve(0,10,p,c)==10);',
        'vector<int> p={1,2,3},c={0,0,0}; CHECK(solve(10,0,p,c)==6);',
        'vector<int> p={0,0},c={0,1}; CHECK(solve(2,0,p,c)==0);',
        'vector<int> p={INT_MAX,INT_MAX},c={0,0}; CHECK(solve(2,0,p,c)==2LL*INT_MAX);'
    ],

    "Minimum Refueling Stops": [
        'vector<vector<int>> a={}; CHECK(solve(100,100,a)==0);',
        'vector<vector<int>> a={}; CHECK(solve(100,10,a)==-1);',
        'vector<vector<int>> a={{10,60},{20,30},{30,30},{60,40}}; CHECK(solve(100,10,a)==2);',
        'vector<vector<int>> a={{10,90}}; CHECK(solve(100,10,a)==1);',
        'vector<vector<int>> a={{20,100}}; CHECK(solve(100,10,a)==-1);',
        'vector<vector<int>> a={{5,0},{10,0}}; CHECK(solve(100,10,a)==-1);',
        'vector<vector<int>> a={{0,10},{10,10},{20,10}}; CHECK(solve(30,0,a)==3);'
    ],

    "Critical Connections In Undirected Graph": [
        'vector<vector<int>> e={}; CHECK(solve(0,e)==0);',
        'vector<vector<int>> e={}; CHECK(solve(4,e)==0);',
        'vector<vector<int>> e={{0,1}}; CHECK(solve(2,e)==1);',
        'vector<vector<int>> e={{0,1},{1,2},{2,0}}; CHECK(solve(3,e)==0);',
        'vector<vector<int>> e={{0,1},{1,2},{2,0},{1,3}}; CHECK(solve(4,e)==1);',
        'vector<vector<int>> e={{0,1},{1,2},{2,3}}; CHECK(solve(4,e)==3);',
        'vector<vector<int>> e={{0,1},{1,2},{2,0},{3,4}}; CHECK(solve(6,e)==1);'
    ],

    "Count Articulation Points": [
        'vector<vector<int>> e={}; CHECK(solve(0,e)==0);',
        'vector<vector<int>> e={}; CHECK(solve(5,e)==0);',
        'vector<vector<int>> e={{0,1}}; CHECK(solve(2,e)==0);',
        'vector<vector<int>> e={{0,1},{1,2},{2,3}}; CHECK(solve(4,e)==2);',
        'vector<vector<int>> e={{0,1},{1,2},{2,0}}; CHECK(solve(3,e)==0);',
        'vector<vector<int>> e={{0,1},{0,2},{0,3},{0,4}}; CHECK(solve(5,e)==1);',
        'vector<vector<int>> e={{0,1},{1,2},{3,4},{4,5}}; CHECK(solve(7,e)==2);'
    ],

    "Count Strongly Connected Components": [
        'vector<vector<int>> e={}; CHECK(solve(0,e)==0);',
        'vector<vector<int>> e={}; CHECK(solve(4,e)==4);',
        'vector<vector<int>> e={{0,0}}; CHECK(solve(1,e)==1);',
        'vector<vector<int>> e={{0,1},{1,2},{2,0}}; CHECK(solve(3,e)==1);',
        'vector<vector<int>> e={{0,1},{1,2},{2,3}}; CHECK(solve(4,e)==4);',
        'vector<vector<int>> e={{0,1},{1,0},{1,2},{2,3},{3,2}}; CHECK(solve(4,e)==2);',
        'vector<vector<int>> e={{0,1},{1,0},{2,3},{3,2},{3,4}}; CHECK(solve(6,e)==4);'
    ],

    "Dense Graph All Pairs Shortest Paths": [
        'vector<vector<int>> e={}; CHECK(solve(0,e).empty());',
        'vector<vector<int>> e={}; CHECK(solve(1,e)==vector<vector<long long>>({{0}}));',
        'long long I=1000000000000000LL; vector<vector<int>> e={{0,1,5}}; CHECK(solve(2,e)==vector<vector<long long>>({{0,5},{I,0}}));',
        'long long I=1000000000000000LL; vector<vector<int>> e={{0,1,4},{1,2,3},{0,2,10}}; CHECK(solve(3,e)==vector<vector<long long>>({{0,4,7},{I,0,3},{I,I,0}}));',
        'long long I=1000000000000000LL; vector<vector<int>> e={{0,1,4},{1,2,-2},{0,2,5}}; CHECK(solve(3,e)==vector<vector<long long>>({{0,4,2},{I,0,-2},{I,I,0}}));',
        'long long I=1000000000000000LL; vector<vector<int>> e={{0,1,9},{0,1,2}}; CHECK(solve(2,e)==vector<vector<long long>>({{0,2},{I,0}}));',
        'vector<vector<int>> e={{0,1,2},{1,2,3},{2,0,4}}; CHECK(solve(3,e)==vector<vector<long long>>({{0,2,5},{7,0,3},{4,6,0}}));'
    ],

    "Construct Directed Eulerian Trail": [
        'vector<vector<int>> e={}; CHECK(solve(1,e,0)==vector<int>({0}));',
        'vector<vector<int>> e={{0,1}}; CHECK(solve(2,e,0)==vector<int>({0,1}));',
        'vector<vector<int>> e={{0,1},{1,2},{2,0}}; CHECK(solve(3,e,0)==vector<int>({0,1,2,0}));',
        'vector<vector<int>> e={{0,1},{0,2},{1,0},{2,0}}; CHECK(solve(3,e,0)==vector<int>({0,1,0,2,0}));',
        'vector<vector<int>> e={{0,1},{0,1},{1,0}}; CHECK(solve(2,e,0)==vector<int>({0,1,0,1}));',
        'vector<vector<int>> e={{0,0},{0,1}}; CHECK(solve(2,e,0)==vector<int>({0,0,1}));',
        'vector<vector<int>> e={{2,1},{1,0}}; CHECK(solve(3,e,2)==vector<int>({2,1,0}));'
    ],

    "Sudoku Solver": [
        'vector<vector<int>> a(9,vector<int>(9)); for(int r=0;r<9;r++)for(int c=0;c<9;c++)a[r][c]=(r*3+r/3+c)%9+1; auto expected=a; CHECK(solve(a)); CHECK(a==expected);',

        'vector<vector<int>> a(9,vector<int>(9)); for(int r=0;r<9;r++)for(int c=0;c<9;c++)a[r][c]=(r*3+r/3+c)%9+1; auto expected=a; a[0][0]=0; CHECK(solve(a)); CHECK(a==expected);',

        'vector<vector<int>> a(9,vector<int>(9)); for(int r=0;r<9;r++)for(int c=0;c<9;c++)a[r][c]=(r*3+r/3+c)%9+1; auto expected=a; for(int i=0;i<9;i++)a[i][i]=0; CHECK(solve(a)); CHECK(a==expected);',

        'vector<vector<int>> a={{5,3,0,0,7,0,0,0,0},{6,0,0,1,9,5,0,0,0},{0,9,8,0,0,0,0,6,0},{8,0,0,0,6,0,0,0,3},{4,0,0,8,0,3,0,0,1},{7,0,0,0,2,0,0,0,6},{0,6,0,0,0,0,2,8,0},{0,0,0,4,1,9,0,0,5},{0,0,0,0,8,0,0,7,9}}; vector<vector<int>> expected={{5,3,4,6,7,8,9,1,2},{6,7,2,1,9,5,3,4,8},{1,9,8,3,4,2,5,6,7},{8,5,9,7,6,1,4,2,3},{4,2,6,8,5,3,7,9,1},{7,1,3,9,2,4,8,5,6},{9,6,1,5,3,7,2,8,4},{2,8,7,4,1,9,6,3,5},{3,4,5,2,8,6,1,7,9}}; CHECK(solve(a)); CHECK(a==expected);',

        'vector<vector<int>> a(9,vector<int>(9,0)); for(int c=1;c<9;c++)a[0][c]=c; a[1][0]=9; auto original=a; CHECK(!solve(a)); CHECK(a==original);',

        'vector<vector<int>> a(9,vector<int>(9,0)); CHECK(solve(a)); for(int i=0;i<9;i++){set<int> row,col,box;for(int j=0;j<9;j++){CHECK(a[i][j]>=1 && a[i][j]<=9);row.insert(a[i][j]);col.insert(a[j][i]);box.insert(a[i/3*3+j/3][i%3*3+j%3]);}CHECK(row.size()==9 && col.size()==9 && box.size()==9);}'
    ],

    "Generate Unique Permutations": [
        'vector<int> a={}; CHECK(solve(a)==vector<vector<int>>({{}}));',
        'vector<int> a={5}; CHECK(solve(a)==vector<vector<int>>({{5}}));',
        'vector<int> a={1,1,1}; CHECK(solve(a)==vector<vector<int>>({{1,1,1}}));',
        'vector<int> a={1,1,2}; CHECK(solve(a)==vector<vector<int>>({{1,1,2},{1,2,1},{2,1,1}}));',
        'vector<int> a={2,1,0}; CHECK(solve(a)==vector<vector<int>>({{0,1,2},{0,2,1},{1,0,2},{1,2,0},{2,0,1},{2,1,0}}));',
        'vector<int> a={-1,-1,2,2}; auto r=solve(a); CHECK(r.size()==6); CHECK(is_sorted(r.begin(),r.end())); CHECK(set<vector<int>>(r.begin(),r.end()).size()==6);',
        'vector<int> a={3,3,3,3,3,3}; CHECK(solve(a)==vector<vector<int>>({a}));'
    ],

    "Hamiltonian Path Existence": [
        'vector<vector<int>> e={}; CHECK(solve(0,e));',
        'vector<vector<int>> e={}; CHECK(solve(1,e));',
        'vector<vector<int>> e={}; CHECK(!solve(2,e));',
        'vector<vector<int>> e={{0,1},{1,2},{2,3}}; CHECK(solve(4,e));',
        'vector<vector<int>> e={{0,1},{0,2},{0,3}}; CHECK(!solve(4,e));',
        'vector<vector<int>> e={{0,1},{1,2},{2,3},{3,0}}; CHECK(solve(4,e));',
        'vector<vector<int>> e={{0,1},{2,3}}; CHECK(!solve(4,e));',
        'vector<vector<int>> e={{0,2},{2,1},{1,3},{3,4}}; CHECK(solve(5,e));'
    ]
}

assert len(samples) == 22
assert len(tests) == 11

assert set(tests) == {
    s["problem"] for s in samples
}

results = []
start = time.time()

print("=" * 65)
print("HELD-OUT BATCH 3 FUNCTIONAL VALIDATION")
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

output = DIR / "batch3_validation_report.json"

output.write_text(
    json.dumps(results, indent=2),
    encoding="utf-8"
)

print("\n" + "=" * 65)
print("BATCH 3 VALIDATION SUMMARY")
print("=" * 65)

print("Implementations:", len(results))
print("Compilation passed:", compiled_count, "/22")
print("Functional validation passed:", passed, "/22")
print("Scheduled test executions:", total_cases)
print("Verified passing test executions:", passed_cases)

print(
    f"Implementation pass rate: "
    f"{passed/len(results)*100:.2f}%"
)

print(f"Elapsed time: {time.time()-start:.2f}s")
print("Report saved:", output)
print("No model predictions performed.")

if passed == 22:
    print("BATCH 3 FUNCTIONAL VALIDATION: PASS")
else:
    print("BATCH 3 FUNCTIONAL VALIDATION: FAIL")
    raise SystemExit(1)



