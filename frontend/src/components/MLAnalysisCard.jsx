import {
    Box,
    Paper,
    Typography,
    Chip,
    Divider,
    LinearProgress,
    Alert,
} from "@mui/material";

import ReactMarkdown from "react-markdown";

const VALIDATION_STATES = {
    corroborated: {
        label: "Corroborated",
        severity: "success",
    },
    partial_agreement: {
        label: "Partial agreement",
        severity: "warning",
    },
    conflict: {
        label: "Conflicting results",
        severity: "warning",
    },
    category_disagreement: {
        label: "Category disagreement",
        severity: "warning",
    },
    requires_review: {
        label: "Requires review",
        severity: "warning",
    },
    unverified: {
        label: "Unverified",
        severity: "info",
    },
    unavailable: {
        label: "Unavailable",
        severity: "info",
    },
};

function MLAnalysisCard({
    mlAnalysis,
    aiRecommendation,
}) {

    if (!mlAnalysis && !aiRecommendation) {
        return null;
    }

    const needsOptimization = mlAnalysis
        ? Number.isInteger(mlAnalysis.predictionClass)
            ? mlAnalysis.predictionClass !== 0
            : mlAnalysis.prediction !== "Efficient"
        : false;

    const predictionColor = needsOptimization
        ? "warning"
        : "success";

    const confidence =
        typeof mlAnalysis?.confidence === "number" &&
        Number.isFinite(mlAnalysis.confidence)
            ? mlAnalysis.confidence
            : null;

    const validation = mlAnalysis?.hybridValidation;

    const validationState =
        VALIDATION_STATES[validation?.status];

    return (
        <>
            {mlAnalysis && (
                <Paper
                    sx={{
                        mt: 3,
                        p: 3,
                        borderRadius: 3,
                        border: "1px solid",
                        borderColor: `${predictionColor}.main`,
                        backgroundColor: "background.paper",
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: 1,
                            mb: 2,
                        }}
                    >
                        <Typography
                            variant="h6"
                            sx={{ fontWeight: 700 }}
                        >
                            {"\u{1F916}"} ML Efficiency Analysis
                        </Typography>

                        {mlAnalysis.modelVersion && (
                            <Chip
                                label={`Model V${mlAnalysis.modelVersion}`}
                                size="small"
                                variant="outlined"
                            />
                        )}
                    </Box>

                    {mlAnalysis.featureCount && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block", mb: 2 }}
                        >
                            {mlAnalysis.featureCount} extracted features
                        </Typography>
                    )}

                    <Divider sx={{ mb: 2 }} />

                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        Prediction
                    </Typography>

                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 700,
                            color: `${predictionColor}.main`,
                            mb: 2,
                        }}
                    >
                        {mlAnalysis.prediction}
                    </Typography>

                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            mb: 1,
                        }}
                    >
                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            Model confidence
                        </Typography>

                        <Typography
                            variant="h5"
                            sx={{ fontWeight: 700 }}
                        >
                            {confidence !== null
                                ? `${confidence}%`
                                : "Unavailable"}
                        </Typography>
                    </Box>

                    {confidence !== null && (
                        <LinearProgress
                            variant="determinate"
                            value={Math.min(
                                100,
                                Math.max(0, confidence)
                            )}
                            color={predictionColor}
                            sx={{
                                height: 8,
                                borderRadius: 5,
                                mb: 2,
                            }}
                        />
                    )}

                    {validation && validationState && (
                        <>
                            <Divider sx={{ my: 2 }} />

                            <Alert
                                severity={validationState.severity}
                                variant="outlined"
                                sx={{ borderRadius: 2 }}
                            >
                                <Typography
                                    variant="body2"
                                    sx={{
                                        fontWeight: 700,
                                        mb: 0.5,
                                    }}
                                >
                                    {validationState.label}
                                </Typography>

                                <Typography variant="body2">
                                    {validation.message}
                                </Typography>
                            </Alert>
                        </>
                    )}

                    {mlAnalysis.fallbackUsed && (
                        <Alert
                            severity="info"
                            sx={{ mt: 2 }}
                        >
                            V2 was unavailable. The original V1
                            model was used instead.
                        </Alert>
                    )}

                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                            display: "block",
                            mt: 2,
                            lineHeight: 1.6,
                        }}
                    >
                        Model confidence is an uncalibrated score,
                        not a guarantee of prediction correctness.
                        Agreement with static analysis provides
                        supporting evidence, not proof of optimality.
                    </Typography>
                </Paper>
            )}

            {!mlAnalysis && (
                <Alert severity="info" sx={{ mt: 3 }}>
                    ML prediction is unavailable.
                </Alert>
            )}

            {aiRecommendation && (
                <Paper
                    sx={{
                        mt: 3,
                        p: 3,
                        borderRadius: 3,
                        border: "1px solid",
                        borderColor: "info.main",
                        backgroundColor: "background.paper",
                    }}
                >
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 700,
                            mb: 2,
                        }}
                    >
                        {"\u{1F4A1}"} AI Optimization Recommendation
                    </Typography>

                    <Box
                        sx={{
                            lineHeight: 1.7,

                            "& p": {
                                marginTop: 0,
                                marginBottom: 2,
                            },

                            "& ul": {
                                paddingLeft: 3,
                                marginTop: 1,
                                marginBottom: 2,
                            },

                            "& li": {
                                marginBottom: 0.5,
                            },

                            "& strong": {
                                fontWeight: 700,
                            },

                            "& code": {
                                backgroundColor: "action.hover",
                                px: 0.6,
                                py: 0.2,
                                borderRadius: 1,
                                fontFamily: "monospace",
                            },
                        }}
                    >
                        <ReactMarkdown>
                            {aiRecommendation}
                        </ReactMarkdown>
                    </Box>
                </Paper>
            )}
        </>
    );
}

export default MLAnalysisCard;
