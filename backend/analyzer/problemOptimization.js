// ==========================================================
// Problem-Specific Optimization Engine
// ==========================================================

function getProblemOptimization(problem) {

    if (!problem) {
        return null;
    }

    const slug =
        (problem.slug || "").toLowerCase();

    const categories =
        (problem.categories || [])
            .map(x => x.toLowerCase());

    const tags =
        (problem.tags || [])
            .map(x => x.toLowerCase());

    const text = [
        slug,
        problem.title || "",
        problem.description || "",
        ...categories,
        ...tags,
    ]
        .join(" ")
        .toLowerCase();


    // ======================================================
    // TWO SUM
    // ======================================================

    if (
        slug === "two-sum" ||
        text.includes("two sum")
    ) {

        return {

            problemType: "Two Sum",

            inefficientPatterns: [
                "nested loop",
                "linear search",
                "repeated linear search",
                "pair comparison",
            ],

            optimalPattern:
                "Hash Map",

            optimalTime:
                "O(n) average",

            optimalSpace:
                "O(n)",

            recommendation:
                "Use a Hash Map to store previously visited values and look up the required complement in average constant time.",

            optimizedCode: `#include <unordered_map>
#include <vector>
using namespace std;

vector<int> twoSum(
    vector<int>& nums,
    int target
) {
    unordered_map<int, int> seen;

    for (int i = 0; i < nums.size(); i++) {

        int complement =
            target - nums[i];

        if (seen.find(complement)
            != seen.end()) {

            return {
                seen[complement],
                i
            };
        }

        seen[nums[i]] = i;
    }

    return {};
}`,

        };
    }


    // ======================================================
    // CONTAINS DUPLICATE
    // ======================================================

    if (
        slug.includes("contains-duplicate") ||
        text.includes("contains duplicate")
    ) {

        return {

            problemType:
                "Duplicate Detection",

            inefficientPatterns: [
                "nested loop",
                "pair comparison",
                "repeated traversal",
            ],

            optimalPattern:
                "Hash Set",

            optimalTime:
                "O(n) average",

            optimalSpace:
                "O(n)",

            recommendation:
                "Use a Hash Set to track values already encountered during a single traversal.",

            optimizedCode: `#include <unordered_set>
#include <vector>
using namespace std;

bool containsDuplicate(
    vector<int>& nums
) {
    unordered_set<int> seen;

    for (int value : nums) {

        if (seen.find(value)
            != seen.end()) {

            return true;
        }

        seen.insert(value);
    }

    return false;
}`,

        };
    }


    // ======================================================
    // BINARY SEARCH
    // ======================================================
if (slug === "search-insert-position") {
    return {
        problemType: "Search Insert Position",

        inefficientPatterns: [
            "linear search",
            "repeated linear search"
        ],

        optimalPattern: "Binary Search",

        optimalTime: "O(log n)",

        optimalSpace: "O(1)",

        recommendation:
            "Use Binary Search to find the target or its correct insertion position.",

        optimizedCode: `#include <bits/stdc++.h>
using namespace std;

int searchInsert(vector<int>& nums, int target) {
    if (nums.empty()) {
        return -1;
    }

    int left = 0;
    int right = static_cast<int>(nums.size()) - 1;

    while (left <= right) {
        int mid = left + (right - left) / 2;

        if (nums[mid] == target) {
            return mid;
        }

        if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return left;
}`
    };
}
    if (
        slug.includes("binary-search") ||
        text.includes("binary search")
    ) {

        return {

            problemType:
                "Binary Search",

            inefficientPatterns: [
                "linear search",
                "repeated linear search",
            ],

            optimalPattern:
                "Binary Search",

            optimalTime:
                "O(log n)",

            optimalSpace:
                "O(1)",

            recommendation:
                "Use Binary Search to repeatedly divide the sorted search interval in half.",

            optimizedCode: `#include <vector>
using namespace std;

int binarySearch(
    vector<int>& nums,
    int target
) {
    int left = 0;
    int right = nums.size() - 1;

    while (left <= right) {

        int mid =
            left + (right - left) / 2;

        if (nums[mid] == target) {
            return mid;
        }

        if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return -1;
}`,

        };
    }


    // ======================================================
    // FALLBACK
    // ======================================================

    return null;
}


module.exports = {
    getProblemOptimization,
};