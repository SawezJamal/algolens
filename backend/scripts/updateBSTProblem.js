require("dotenv").config();

const mongoose = require("mongoose");
const Problem = require("../models/Problem");

async function updateBSTProblem() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const problem = await Problem.findOneAndUpdate(
            { slug: "bst-contains-value" },
            {
                $set: {
                    expectedTimeComplexity: "O(h)",
                    expectedSpaceComplexity: "O(1)",

                    algorithmProfile: {
                        optimalApproach: "Iterative BST Search",
                        optimalTimeComplexity: "O(h)",
                        optimalSpaceComplexity: "O(1)",

                        inefficientApproaches: [
                            "Full Tree Traversal"
                        ],

                        alternativeApproaches: [
                            "Recursive BST Search"
                        ],

                        concepts: [
                            "Binary Search Tree",
                            "Binary Search",
                            "Tree Traversal"
                        ]
                    }
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!problem) {
            console.log("BST problem not found.");
            return;
        }

        console.log("BST problem updated successfully.");

        console.log({
            title: problem.title,
            slug: problem.slug,
            expectedTimeComplexity:
                problem.expectedTimeComplexity,
            expectedSpaceComplexity:
                problem.expectedSpaceComplexity,
            algorithmProfile: problem.algorithmProfile
        });

    } catch (error) {
        console.error("Update failed:", error);
    } finally {
        await mongoose.disconnect();
    }
}

updateBSTProblem();