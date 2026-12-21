const optimalSolutions = {
        // ======================================================
    // CONTAINS DUPLICATE
    // ======================================================

    "contains-duplicate": {
        approach: "Hash Set",

        timeComplexity: "O(n) average",

        spaceComplexity: "O(n)",

        explanation:
            "Use an unordered_set to store previously visited elements. During a single traversal, check whether the current element already exists in the set. This avoids redundant pairwise comparisons and reduces the average time complexity from O(n²) to O(n).",

        code: `#include <bits/stdc++.h>
using namespace std;

bool solve(vector<int>& nums) {
    unordered_set<int> seen;

    for (int num : nums) {
        if (seen.find(num) != seen.end()) {
            return true;
        }

        seen.insert(num);
    }

    return false;
}`,
    },
    "two-sum": {
        approach: "Hash Map",
        timeComplexity: "O(n) average",
        spaceComplexity: "O(n)",

        explanation:
            "Store previously visited numbers in a hash map and check whether the complement of the current number has already been seen.",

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
    },
    "search-insert-position": {
    approach: "Modified Binary Search",

    timeComplexity: "O(log n)",

    spaceComplexity: "O(1)",

    explanation:
        "Since the array is sorted, binary search can locate the target or determine its correct insertion position by repeatedly halving the search interval.",

    code: `#include <bits/stdc++.h>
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
}`,
},
"bst-contains-value": {
    approach: "Iterative BST Search",

    timeComplexity: "O(h)",

    spaceComplexity: "O(1)",

    explanation:
        "Exploit the ordering property of a Binary Search Tree to eliminate one subtree at each step. The time complexity is O(h), where h is the tree height. For a balanced BST, it is O(log n), while for a skewed BST, it is O(n). The iterative approach requires O(1) auxiliary space.",

    code: `#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;

    TreeNode(int x)
        : val(x), left(nullptr), right(nullptr) {}
};

bool searchBST(TreeNode* root, int target) {
    while (root != nullptr) {
        if (root->val == target) {
            return true;
        }

        if (target < root->val) {
            root = root->left;
        } else {
            root = root->right;
        }
    }

    return false;
}`
},

    // ======================================================
    // BINARY SEARCH
    // ======================================================

    "binary-search": {
    approach: "Binary Search",

    timeComplexity: "O(log n)",

    spaceComplexity: "O(1)",

    explanation:
        "Because the array is sorted, binary search repeatedly divides the search interval in half, reducing the time complexity from O(n) to O(log n).",

    code: `#include <bits/stdc++.h>
using namespace std;

int solve(vector<int>& nums, int target) {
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

    return -1;
}`,
},
};

function getOptimalSolution(slug) {
    return optimalSolutions[slug] || null;
}

module.exports = {
    getOptimalSolution,
};