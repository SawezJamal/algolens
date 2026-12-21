const analyzeCode = require("../analyzer/codeAnalyzer");

const {
    extractNamedFeatures,
} = require("../ml/featureExtractor");

const {
    predictEfficiency,
} = require("../ml/mlPredictor");

const Analysis = require("../models/Analysis");

const Problem = require("../models/Problem");

const {
    generateRecommendation,
} = require("../ml/geminiRecommender");

const {
    getOptimalSolution,
} = require("../optimizer/optimalSolutions");


// ==========================================================
// ANALYZE CODE
// ==========================================================

async function analyze(req, res) {

    console.log("🔥 ANALYZE CONTROLLER HIT");

    try {

        const {
            code,
            problemId,
        } = req.body;


        // ==================================================
        // VALIDATE CODE
        // ==================================================

        if (!code || !code.trim()) {

            return res.status(400).json({
                error: "Code is required",
            });

        }


        // ==================================================
        // LOAD PROBLEM CONTEXT
        // ==================================================

        let problem = null;

        if (problemId) {

            try {

                problem = await Problem.findOne({
                    slug: problemId,
                });

                if (problem) {

                    console.log(
                        "Problem loaded:",
                        problem.title
                    );

                } else {

                    console.log(
                        "No problem found for:",
                        problemId
                    );

                }

            } catch (error) {

                console.error(
                    "Failed to load problem:",
                    error
                );

            }

        }


        // ==================================================
        // BUILD PROBLEM CONTEXT
        // ==================================================

        let problemContext = "";

        if (problem) {

            problemContext = [

                problem.title,

                problem.description,

                ...(problem.categories || []),

                ...(problem.tags || []),

                problem.expectedTimeComplexity,

                problem.expectedSpaceComplexity,

            ]
                .filter(Boolean)
                .join(" ");

        }


        // ==================================================
        // STATIC CODE ANALYSIS
        // ==================================================

        const result = analyzeCode(code, problem);


        // ==================================================
        // GET HARD-CODED OPTIMAL SOLUTION
        // ==================================================

        let optimizedSolution = null;

        if (problem && problem.slug) {

            optimizedSolution =
                getOptimalSolution(
                    problem.slug,
                    "cpp"
                );

            if (optimizedSolution) {

                console.log(
                    "✅ Hardcoded optimal solution found:",
                    problem.slug
                );

            } else {

                console.log(
                    "ℹ️ No hardcoded optimal solution for:",
                    problem.slug
                );

            }

        }


        // ==================================================
        // APPLY OPTIMAL SOLUTION
        // ==================================================

        /*
         * The hardcoded solution is the source of truth
         * for the "See Optimized Solution" feature.
         */

        if (optimizedSolution) {

            result.optimizedCode =
                optimizedSolution.code;

            result.optimizedComplexity =
                `${optimizedSolution.timeComplexity} time · ${optimizedSolution.spaceComplexity} space`;

            result.optimizedApproach =
                optimizedSolution.approach;

            result.optimizedExplanation =
                optimizedSolution.explanation;

        }


        console.log(
            "Static analysis completed:",
            result.pattern
        );


        // ==================================================
        // FEATURE EXTRACTION
        // ==================================================

        const features = extractNamedFeatures(
    code,
    problemContext
);
console.log("Problem Context:", problemContext);

console.log(
    "ML Feature Values:",
    JSON.stringify(features, null, 2)
);

        console.log(
    "Features extracted:",
    Object.keys(features).length
);


        // ==================================================
        // ML PREDICTION
        // ==================================================

        let mlPrediction = null;

        try {

            mlPrediction =
                await predictEfficiency(features);

            console.log(
                "ML prediction:",
                mlPrediction
            );

        } catch (mlError) {

            console.error(
                "ML prediction error:",
                mlError
            );

        }


        // ==================================================
        // ATTACH ML DATA
        // ==================================================

        result.mlAnalysis =
            mlPrediction;

        result.features =
            features;


        // ==================================================
        // AI RECOMMENDATION
        // ==================================================

        let aiRecommendation = null;

        try {

            console.log(
                "Calling Gemini..."
            );


            aiRecommendation =
                await generateRecommendation({

                    code,

                    findings:
                        result.findings || [],

                    mlAnalysis:
                        mlPrediction,

                });


            console.log(
                "Gemini recommendation received:",
                aiRecommendation
            );


        } catch (aiError) {

            console.error(
                "========== AI RECOMMENDATION ERROR =========="
            );

            console.error(
                aiError
            );

            console.error(
                "============================================="
            );

        }


        // ==================================================
        // ATTACH AI RESULT
        // ==================================================

        result.aiRecommendation =
            aiRecommendation;


        // ==================================================
        // SAVE ANALYSIS
        // ==================================================

        const savedAnalysis =
            await Analysis.create({

                code,

                detected:
                    Boolean(result.detected),

                findings:
                    result.findings || [],

                pattern:
                    result.pattern ||
                    "Not determined",

                timeComplexity:
                    result.timeComplexity ||
                    "Not determined",

                spaceComplexity:
                    result.spaceComplexity ||
                    "Not determined",

                recommendation:
                    result.recommendation ||
                    "No optimization suggested",

                explanation:
                    result.explanation ||
                    "",

                optimizedComplexity:
                    result.optimizedComplexity ||
                    "Not determined",

                optimizedCode:
                    result.optimizedCode ||
                    null,

                mlAnalysis:
                    mlPrediction,

                features,

                aiRecommendation,

            });


        console.log(
            "Analysis saved:",
            savedAnalysis._id
        );


        // ==================================================
        // RETURN RESULT
        // ==================================================

        return res.json({

            ...result,

            optimizedSolution,

        });


    } catch (error) {

        console.error(
            "========== ANALYSIS ERROR =========="
        );

        console.error(
            error
        );

        console.error(
            "Message:",
            error.message
        );

        console.error(
            "Stack:",
            error.stack
        );

        console.error(
            "===================================="
        );


        return res.status(500).json({

            error:
                "Failed to analyze code",

            message:
                error.message,

        });

    }

}


// ==========================================================
// GET ANALYSIS HISTORY
// ==========================================================

async function getAnalyses(req, res) {

    try {

        const analyses =
            await Analysis.find()
                .sort({
                    createdAt: -1,
                });


        return res.json(
            analyses
        );


    } catch (error) {

        console.error(
            "History error:",
            error
        );


        return res.status(500).json({

            error:
                "Failed to fetch analysis history",

        });

    }

}


// ==========================================================
// GET ANALYSIS BY ID
// ==========================================================

async function getAnalysisById(req, res) {

    try {

        const {
            id,
        } = req.params;


        const analysis =
            await Analysis.findById(id);


        if (!analysis) {

            return res.status(404).json({

                error:
                    "Analysis not found",

            });

        }


        return res.json(
            analysis
        );


    } catch (error) {

        console.error(
            "Get analysis error:",
            error
        );


        return res.status(500).json({

            error:
                "Failed to fetch analysis",

        });

    }

}


// ==========================================================
// EXPORTS
// ==========================================================

module.exports = {

    analyze,

    getAnalyses,

    getAnalysisById,

};