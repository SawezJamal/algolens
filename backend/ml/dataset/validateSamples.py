import json
import subprocess
import tempfile
import shutil
import time
from pathlib import Path

DATASET_DIR = Path(__file__).resolve().parent
DATASET_PATH = DATASET_DIR / "code_samples.json"
REPORT_PATH = DATASET_DIR / "compilation_report.json"

COMPILER = shutil.which("g++")

if COMPILER is None:
    raise RuntimeError("g++ compiler not found.")

with DATASET_PATH.open("r", encoding="utf-8-sig") as file:
    samples = json.load(file)

results = []
start_time = time.time()

print("=" * 60)
print("ALGOLENS V2 - C++ COMPILATION VALIDATION")
print("=" * 60)

print("Total samples:", len(samples))
print("Compiler:", COMPILER)
print("Standard: C++14")
print()

with tempfile.TemporaryDirectory(
    prefix="algolens_validation_"
) as temp_dir:

    temp_path = Path(temp_dir)

    for index, sample in enumerate(samples, 1):

        source_path = temp_path / "sample.cpp"

        source_path.write_text(
            sample["code"],
            encoding="utf-8"
        )

        command = [
            COMPILER,
            "-std=c++14",
            "-fsyntax-only",
            str(source_path)
        ]

        error = ""

        try:
            process = subprocess.run(
                command,
                capture_output=True,
                text=True,
                errors="replace",
                timeout=30
            )

            passed = process.returncode == 0

            if not passed:
                error = process.stderr

        except subprocess.TimeoutExpired:
            passed = False
            error = "Compilation timed out."

        except OSError as exc:
            passed = False
            error = str(exc)

        status = "PASS" if passed else "FAIL"

        results.append({
            "id": sample["id"],
            "problem": sample["problem"],
            "approach": sample["approach"],
            "label": sample["label"],
            "status": status,
            "error": error
        })

        print(
            f"[{index:03}/{len(samples):03}] "
            f"{status:4} | "
            f"{sample['id']:15} | "
            f"{sample['problem']}",
            flush=True
        )

passed_count = sum(
    result["status"] == "PASS"
    for result in results
)

failed_count = len(results) - passed_count

elapsed = round(time.time() - start_time, 2)

report = {
    "totalSamples": len(samples),
    "passed": passed_count,
    "failed": failed_count,
    "passPercentage": round(
        passed_count / max(len(samples), 1) * 100,
        2
    ),
    "elapsedSeconds": elapsed,
    "results": results
}

with REPORT_PATH.open("w", encoding="utf-8") as file:
    json.dump(report, file, indent=2)

print()
print("=" * 60)
print("VALIDATION SUMMARY")
print("=" * 60)

print("Total samples:", len(samples))
print("Passed:", passed_count)
print("Failed:", failed_count)
print("Pass percentage:", report["passPercentage"], "%")
print("Elapsed time:", elapsed, "seconds")

if failed_count:
    print()
    print("FAILED SAMPLES")
    print("-" * 60)

    for result in results:
        if result["status"] == "FAIL":
            print("ID:", result["id"])
            print("Problem:", result["problem"])
            print(result["error"])
            print("-" * 60)

print()
print("Report saved:", REPORT_PATH)
