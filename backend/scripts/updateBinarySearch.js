
require("dotenv").config();

const mongoose = require("mongoose");
const Problem = require("../models/Problem");

async function updateBinarySearch() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        const problem = await Problem.findOneAndUpdate(
            { slug: "binary-search" },
            {
                $set: {
                    description:
                        "Given an array of integers nums sorted in ascending order and an integer target, return the index of target if it exists. Otherwise, return -1. Implement an algorithm with O(log n) time complexity.",

                    categories: [
                        "Arrays",
                        "Binary Search"
                    ],

                    tags: [
                        "array",
                        "binary-search",
                        "search"
                    ]
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!problem) {
            throw new Error("Binary Search problem not found");
        }

        console.log("Binary Search updated successfully");

        console.log({
            id: problem._id,
            title: problem.title,
            slug: problem.slug,
            description: problem.description,
            categories: problem.categories,
            tags: problem.tags,
            starterCode: problem.starterCode,
            execution: problem.execution,
            testCaseCount: problem.testCases.length
        });

    } catch (error) {
        console.error("Update failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB disconnected");
    }
}

updateBinarySearch();
