// optimizedSolutions.js

const optimizedSolutions = {
    "two-sum": {
        title: "Optimal Two Sum Solution",

        language: "cpp",

        timeComplexity: "O(n) average",

        spaceComplexity: "O(n)",

        code: `vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;

    for (int i = 0; i < nums.size(); i++) {
        int complement = target - nums[i];

        if (seen.count(complement)) {
            return {seen[complement], i};
        }

        seen[nums[i]] = i;
    }

    return {};
}`,

        explanation:
            "Store each previously seen number in a hash map. For every number, calculate its complement and check whether that complement has already been seen."
    },

    "contains-duplicate": {
        title: "Optimal Duplicate Detection Solution",

        language: "cpp",

        timeComplexity: "O(n) average",

        spaceComplexity: "O(n)",

        code: `bool containsDuplicate(vector<int>& nums) {
    unordered_set<int> seen;

    for (int num : nums) {
        if (seen.count(num)) {
            return true;
        }

        seen.insert(num);
    }

    return false;
}`,

        explanation:
            "Use a hash set to remember previously seen values. If a value already exists in the set, a duplicate has been found."
    }
};


// ----------------------------------------------------------
// Get optimized solution for a problem
// ----------------------------------------------------------

function getOptimizedSolution(slug) {
    if (!slug) {
        return null;
    }

    return optimizedSolutions[slug] || null;
}


module.exports = {
    optimizedSolutions,
    getOptimizedSolution,
};