require("dotenv").config();

const mongoose = require("mongoose");
const Problem = require("../models/Problem");

async function updateSearchInsert() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const problem = await Problem.findOneAndUpdate(
            { slug: "search-insert-position" },
            {
                $set: {
                    categories: ["Arrays", "Binary Search"],

                    tags: [
                        "arrays",
                        "binary-search",
                        "search"
                    ],

                    expectedTimeComplexity: "O(log n)",
                    expectedSpaceComplexity: "O(1)"
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!problem) {
            throw new Error("Problem not found");
        }

        console.log("Search Insert Position updated successfully");

        console.log({
            title: problem.title,
            categories: problem.categories,
            tags: problem.tags,
            expectedTimeComplexity: problem.expectedTimeComplexity,
            expectedSpaceComplexity: problem.expectedSpaceComplexity
        });

    } catch (error) {
        console.error("Update failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

updateSearchInsert();