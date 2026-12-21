import { useEffect, useRef } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import Editor from "@monaco-editor/react";

function CodeEditor({
    code,
    onCodeChange,
    onAnalyze,
    onRun,
    input,
    onInputChange,
    output,
    executionStatus,
    isRunning,
    analysis,
    selectedFinding,
    testResults,
}) {
    const editorRef = useRef(null);
    const decorationsRef = useRef([]);

    // =====================================================
    // MONACO EDITOR MOUNT
    // =====================================================

    const handleEditorMount = (editor) => {
        editorRef.current = editor;
    };

    // =====================================================
    // HIGHLIGHT DETECTED CODE LINES
    // =====================================================

    useEffect(() => {
        const editor = editorRef.current;

        if (!editor) {
            return;
        }

        // No analysis -> remove all decorations
        if (!analysis?.findings?.length) {
            decorationsRef.current =
                editor.deltaDecorations(
                    decorationsRef.current,
                    []
                );

            return;
        }

        const decorations = [];

        analysis.findings.forEach((finding) => {
            const startLine = Number(
                finding.startLine
            );

            const endLine = Number(
                finding.endLine || finding.startLine
            );

            // Ignore invalid line information
            if (
                !Number.isInteger(startLine) ||
                startLine < 1 ||
                !Number.isInteger(endLine) ||
                endLine < startLine
            ) {
                return;
            }

            decorations.push({
                range: {
                    startLineNumber: startLine,
                    startColumn: 1,
                    endLineNumber: endLine,
                    endColumn: 1,
                },

                options: {
                    isWholeLine: true,
                    className:
                        "algoLens-warning-line",
                    glyphMarginClassName:
                        "algoLens-warning-glyph",
                },
            });
        });

        // Replace old decorations
        decorationsRef.current =
            editor.deltaDecorations(
                decorationsRef.current,
                decorations
            );

        // Cleanup when analysis changes/unmounts
        return () => {
            if (editorRef.current) {
                decorationsRef.current =
                    editorRef.current.deltaDecorations(
                        decorationsRef.current,
                        []
                    );
            }
        };
    }, [analysis]);

    // =====================================================
    // JUMP TO SELECTED FINDING
    // =====================================================

    useEffect(() => {
        if (
            !editorRef.current ||
            !selectedFinding?.startLine
        ) {
            return;
        }

        const editor = editorRef.current;

        const startLine =
            Number(selectedFinding.startLine);

        const endLine =
            Number(
                selectedFinding.endLine ||
                    selectedFinding.startLine
            );

        if (
            !Number.isInteger(startLine) ||
            startLine < 1
        ) {
            return;
        }

        // Select detected code
        editor.setSelection({
            startLineNumber: startLine,
            startColumn: 1,
            endLineNumber: endLine,
            endColumn: 1,
        });

        // Scroll selected code into center
        editor.revealLinesInCenter(
            startLine,
            endLine
        );

        // Focus Monaco
        editor.focus();
    }, [selectedFinding]);

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <Box>
            {/* =================================================
                CODE EDITOR
            ================================================= */}

            <Typography
                variant="subtitle1"
                sx={{
                    fontWeight: 600,
                    mb: 1,
                }}
            >
                Code
            </Typography>

            <Box
                sx={{
                    border: "1px solid",
                    borderColor:
                        "rgba(148, 163, 184, 0.2)",
                    borderRadius: 2,
                    overflow: "hidden",
                }}
            >
                <Editor
                    height="400px"
                    defaultLanguage="cpp"
                    theme="vs-dark"
                    value={code}
                    onChange={(value) =>
                        onCodeChange(value || "")
                    }
                    onMount={handleEditorMount}
                    options={{
                        minimap: {
                            enabled: false,
                        },

                        fontSize: 14,

                        padding: {
                            top: 16,
                        },

                        automaticLayout: true,

                        glyphMargin: true,

                        scrollBeyondLastLine: false,
                    }}
                />
            </Box>

            {/* =================================================
                RUN / ANALYZE BUTTONS
            ================================================= */}

            <Stack
                direction="row"
                spacing={2}
                sx={{
                    mt: 2,
                }}
            >
                <Button
                    variant="contained"
                    color="primary"
                    onClick={onRun}
                    disabled={isRunning}
                >
                    {isRunning
                        ? "Running..."
                        : "Run Code"}
                </Button>

                <Button
                    variant="outlined"
                    color="primary"
                    onClick={onAnalyze}
                    disabled={isRunning}
                >
                    Analyze Code
                </Button>
            </Stack>

            {/* =================================================
                CUSTOM INPUT
            ================================================= */}

            <Box
                sx={{
                    mt: 3,
                }}
            >
                <Typography
                    variant="subtitle2"
                    sx={{
                        mb: 1,
                        fontWeight: 600,
                    }}
                >
                    Custom Input
                </Typography>

                <Box
                    component="textarea"
                    value={input}
                    onChange={(e) =>
                        onInputChange(
                            e.target.value
                        )
                    }
                    placeholder="Enter input for your program..."
                    sx={{
                        width: "100%",
                        minHeight: 120,
                        resize: "vertical",
                        boxSizing: "border-box",
                        p: 2,
                        borderRadius: 2,
                        border:
                            "1px solid rgba(148, 163, 184, 0.2)",
                        backgroundColor:
                            "#0b1120",
                        color: "white",
                        fontFamily: "monospace",
                        fontSize: 14,
                        outline: "none",
                    }}
                />
            </Box>

            {/* =================================================
                OUTPUT
            ================================================= */}

            <Box
                sx={{
                    mt: 3,
                }}
            >
                <Typography
                    variant="subtitle2"
                    sx={{
                        mb: 1,
                        fontWeight: 600,
                    }}
                >
                    Output
                </Typography>

                {/* Execution status */}

                {executionStatus && (
                    <Box
                        sx={{
                            mb: 1,
                            fontSize: 13,
                            fontWeight: 600,

                            color:
                                executionStatus ===
                                "success"
                                    ? testResults?.allPassed
                                        ? "success.main"
                                        : "warning.main"
                                    : executionStatus ===
                                      "timeout"
                                    ? "warning.main"
                                    : "error.main",
                        }}
                    >
                        {executionStatus ===
                            "success" &&
                            (testResults?.allPassed
                                ? "✓ All Test Cases Passed"
                                : "⚠ Execution Completed — Some Test Cases Failed")}

                        {executionStatus ===
                            "compilation" &&
                            "✕ Compilation Error"}

                        {executionStatus ===
                            "runtime" &&
                            "✕ Runtime Error"}

                        {executionStatus ===
                            "timeout" &&
                            "⚠ Time Limit Exceeded"}

                        {executionStatus ===
                            "connection" &&
                            "✕ Connection Error"}

                        {executionStatus ===
                            "failed" &&
                            "✕ Execution Failed"}
                    </Box>
                )}

                {/* Output box */}

                <Box
                    sx={{
                        minHeight: 120,
                        p: 2,
                        borderRadius: 2,
                        backgroundColor:
                            "#0b1120",
                        border:
                            "1px solid rgba(148, 163, 184, 0.2)",
                        fontFamily:
                            "monospace",
                        fontSize: 14,
                        whiteSpace:
                            "pre-wrap",
                        overflowX:
                            "auto",
                    }}
                >
                    {output ||
                        "Output will appear here..."}
                </Box>

                {/* =================================================
                    TEST RESULTS
                ================================================= */}

                {testResults && (
                    <Box
                        sx={{
                            mt: 3,
                            p: 2,
                            borderRadius: 2,
                            border: "1px solid",

                            borderColor:
                                testResults.allPassed
                                    ? "success.main"
                                    : "error.main",

                            backgroundColor:
                                "background.paper",
                        }}
                    >
                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 700,
                                mb: 1,
                            }}
                        >
                            {testResults.allPassed
                                ? "✓ All Test Cases Passed"
                                : "✕ Some Test Cases Failed"}
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                mb: 2,
                            }}
                        >
                            Passed{" "}
                            {testResults.passed} /{" "}
                            {testResults.total}{" "}
                            test cases
                        </Typography>

                        <Stack spacing={1}>
                            {Array.isArray(
                                testResults.results
                            ) &&
                                testResults.results.map(
                                    (result) => (
                                        <Box
                                            key={
                                                result.testCase
                                            }
                                            sx={{
                                                display:
                                                    "flex",
                                                justifyContent:
                                                    "space-between",
                                                alignItems:
                                                    "center",
                                                px: 1.5,
                                                py: 1,
                                                borderRadius: 1,
                                                backgroundColor:
                                                    "rgba(148, 163, 184, 0.08)",
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                            >
                                                Test Case{" "}
                                                {
                                                    result.testCase
                                                }
                                            </Typography>

                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    fontWeight: 600,

                                                    color:
                                                        result.passed
                                                            ? "success.main"
                                                            : "error.main",
                                                }}
                                            >
                                                {result.passed
                                                    ? "✓ Passed"
                                                    : "✕ Failed"}
                                            </Typography>
                                        </Box>
                                    )
                                )}
                        </Stack>
                    </Box>
                )}
            </Box>
        </Box>
    );
}

export default CodeEditor;