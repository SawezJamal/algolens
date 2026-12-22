const analyzeCode = require("../analyzer/codeAnalyzer");

const {
    extractNamedFeatures: extractNamedFeaturesV1,
} = require("../ml/featureExtractor");

const {
    extractNamedFeatures: extractNamedFeaturesV5,
} = require("../ml/featureExtractorV5");

const {
    predictEfficiency,
} = require("../ml/mlPredictor");

const {
    validateHybrid
} = require("../ml/hybridValidator");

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

    console.log("ðŸ”¥ ANALYZE CONTROLLER HIT");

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
                    "âœ… Hardcoded optimal solution found:",
                    problem.slug
                );

            } else {

                console.log(
                    "â„¹ï¸ No hardcoded optimal solution for:",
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
                `${optimizedSolution.timeComplexity} time Â· ${optimizedSolution.spaceComplexity} space`;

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

        let features = {};
        let mlPrediction = null;

        const requestedModel =
            process.env.ML_MODEL_VERSION || "2.0";

        const mlContext = problem
            ? {
                title: problem.title || "",
                description: problem.description || "",
                categories: problem.categories || [],
                tags: problem.tags || []
            }
            : "";

        try {

            if (requestedModel === "1.0") {

                features = extractNamedFeaturesV1(
                    code,
                    problemContext
                );

                mlPrediction = await predictEfficiency(
                    features,
                    "1.0"
                );

            } else {

                features = extractNamedFeaturesV5(
                    code,
                    mlContext
                );

                mlPrediction = await predictEfficiency(
                    features,
                    "2.0"
                );
            }

        } catch (mlError) {

            console.error(
                "Primary ML prediction failed:",
                mlError.message
            );

            if (requestedModel !== "1.0") {

                try {

                    console.log("Falling back to ML V1...");

                    features = extractNamedFeaturesV1(
                        code,
                        problemContext
                    );

                    mlPrediction = await predictEfficiency(
                        features,
                        "1.0"
                    );

                    mlPrediction.fallbackUsed = true;

                } catch (fallbackError) {

                    console.error(
                        "V1 fallback failed:",
                        fallbackError.message
                    );

                    mlPrediction = null;
                }
            }
        }

        console.log(
            "ML model:",
            mlPrediction?.modelVersion || "Unavailable"
        );

        console.log(
            "Features extracted:",
            Object.keys(features).length
        );

        console.log("ML prediction:", mlPrediction);

        // ==================================================

        // ATTACH ML DATA
        // ==================================================

        const hybridValidation = validateHybrid(
            result,
            mlPrediction
        );

        if (mlPrediction) {

            mlPrediction = {
                ...mlPrediction,
                hybridValidation
            };
        }

        console.log(
            "Hybrid validation:",
            hybridValidation.status
        );

        result.hybridValidation = hybridValidation;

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

                    problemContext: problem
                        ? {
                            title: problem.title,
                            slug: problem.slug,
                            description: problem.description,
                            categories: problem.categories || [],
                            tags: problem.tags || [],
                            expectedTimeComplexity:
                                problem.expectedTimeComplexity,
                            expectedSpaceComplexity:
                                problem.expectedSpaceComplexity
                        }
                        : null,

                    staticAnalysis: {
                        detected: result.detected,
                        pattern: result.pattern,
                        timeComplexity: result.timeComplexity,
                        spaceComplexity: result.spaceComplexity,
                        recommendation: result.recommendation,
                        explanation: result.explanation,
                        hybridValidation
                    },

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
