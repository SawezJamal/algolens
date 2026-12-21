function detectTwoSum(code) {

    const hasTarget =
        /\btarget\b/i.test(code);

    const hasArray =
        /\b(?:nums|arr|array|vector)\b/i.test(code);

    if (!hasTarget || !hasArray) {
        return null;
    }

    // --------------------------------------------------------
    // Hash Map / Hash Set solution
    // --------------------------------------------------------

    const hasHash =
        /\b(?:unordered_map|unordered_set|map|set)\b/.test(code);

    const hasComplement =
        /\bcomplement\b/i.test(code) ||
        /target\s*-\s*[A-Za-z_][A-Za-z0-9_]*/.test(code);

    const hasHashLookup =
        /\.find\s*\(/.test(code) ||
        /\bunordered_map\b/.test(code);

    if (
        hasHash &&
        hasComplement &&
        hasHashLookup
    ) {
        return {
            type: "optimal",

            pattern: "Two Sum - Hash Map",

            timeComplexity:
                "O(n) average",

            spaceComplexity:
                "O(n)",

            recommendation:
                "Already using an efficient hash-based approach.",

            explanation:
                "The algorithm traverses the array once and uses a hash map to find the required complement in average constant time.",

            optimizedComplexity:
                "Already optimal",

            optimizedCode:
                null,
        };
    }

    // --------------------------------------------------------
    // Brute force nested-loop solution
    // --------------------------------------------------------

    const loops =
        code.match(/\b(?:for|while)\s*\(/g) || [];

    const hasNestedLoops =
        loops.length >= 2;

    const hasPairSum =
        /\[[^\]]+\]\s*\+\s*[A-Za-z_][A-Za-z0-9_]*\s*\[[^\]]+\]/.test(code);

    if (
        hasNestedLoops &&
        hasPairSum
    ) {
        return {
            type: "inefficient",

            pattern: "Two Sum Brute Force",

            timeComplexity:
                "O(n²)",

            spaceComplexity:
                "O(1)",

            recommendation:
                "Use a Hash Map to store previously visited values and their indices.",

            explanation:
                "The solution compares pairs of elements using nested loops, resulting in quadratic time.",

            optimizedComplexity:
                "O(n) average time · O(n) space",

            optimizedCode:
`#include <bits/stdc++.h>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> mp;

    for (int i = 0; i < nums.size(); i++) {
        int complement = target - nums[i];

        if (mp.find(complement) != mp.end()) {
            return {mp[complement], i};
        }

        mp[nums[i]] = i;
    }

    return {};
}`,
        };
    }

    return null;
}

module.exports = {
    name: "Two Sum",

    detect: detectTwoSum,

    result(details) {
        return details;
    },
};