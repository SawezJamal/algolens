const { spawn } = require("child_process");
const path = require("path");

function predictEfficiency(features, modelVersion = "1.0") {

    return new Promise((resolve, reject) => {

        if (!["1.0", "2.0"].includes(modelVersion)) {
            return reject(
                new Error("Unsupported ML model version")
            );
        }

        const expectedCount =
            modelVersion === "2.0" ? 73 : 46;

        if (
            !features ||
            typeof features !== "object" ||
            Array.isArray(features) ||
            Object.keys(features).length !== expectedCount
        ) {
            return reject(
                new Error(
                    `Model ${modelVersion} requires ${expectedCount} named features`
                )
            );
        }

        const scriptPath = path.join(
            __dirname,
            modelVersion === "2.0"
                ? "predictV2.py"
                : "predict.py"
        );

        const pythonCommand =
            process.env.PYTHON_COMMAND ||
            (process.platform === "win32"
                ? "python"
                : "python3");

        const python = spawn(
            pythonCommand,
            [scriptPath]
        );

        let output = "";
        let errorOutput = "";

        const timeout = setTimeout(() => {

            python.kill();

            reject(
                new Error("ML prediction timed out")
            );

        }, 30000);

        python.stdout.on("data", data => {
            output += data.toString();
        });

        python.stderr.on("data", data => {
            errorOutput += data.toString();
        });

        python.on("error", error => {

            clearTimeout(timeout);

            reject(
                new Error(
                    `Failed to start Python: ${error.message}`
                )
            );
        });

        python.stdin.on("error", error => {

            clearTimeout(timeout);

            python.kill();

            reject(error);
        });

        python.on("close", exitCode => {

            clearTimeout(timeout);

            if (exitCode !== 0) {

                return reject(
                    new Error(
                        errorOutput.trim() ||
                        output.trim() ||
                        `Python exited with code ${exitCode}`
                    )
                );
            }

            try {

                const result = JSON.parse(
                    output.trim()
                );

                if (result.error) {
                    return reject(
                        new Error(result.error)
                    );
                }

                if (
                    typeof result.prediction !== "string" ||
                    !Number.isInteger(result.predictionClass) ||
                    result.predictionClass < 0 ||
                    result.predictionClass > 9 ||
                    !Number.isFinite(result.confidence) ||
                    result.confidence < 0 ||
                    result.confidence > 100
                ) {
                    throw new Error(
                        "Invalid ML response format"
                    );
                }

                resolve({
                    ...result,
                    modelVersion,
                    featureCount: expectedCount
                });

            } catch (error) {

                reject(
                    new Error(
                        `Invalid ML output: ${error.message}`
                    )
                );
            }
        });

        try {

            python.stdin.end(
                JSON.stringify(features)
            );

        } catch (error) {

            clearTimeout(timeout);

            python.kill();

            reject(error);
        }
    });
}

module.exports = {
    predictEfficiency
};
