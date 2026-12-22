const fs = require("fs");
const path = require("path");

const v1 = require("../featureExtractor");
const v5 = require("../featureExtractorV5");

const samples = [];

function addPair(problem, description, categories, label, brute, optimal) {

    const context = {
        title: problem,
        description,
        categories,
        tags: []
    };

    for (const [type, code, expected] of [
        ["Brute", brute, label],
        ["Optimal", optimal, 0]
    ]) {

        samples.push({
            problem,
            type,
            label: expected,
            context,
            code,
            featureVectorV1: v1.extractFeatures(code, context),
            featureVectorV5: v5.extractFeatures(code, context)
        });
    }
}

// ==========================================================
// 1. CONTAINS DUPLICATE
// ==========================================================

addPair(
    "Contains Duplicate",
    "Given an integer array nums, return true if any value appears at least twice.",
    ["Array", "Hashing"],
    1,

    `
bool solve(vector<int>& nums) {
    int n = nums.size();

    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] == nums[j]) {
                return true;
            }
        }
    }

    return false;
}
`,

    `
bool solve(vector<int>& nums) {
    unordered_set<int> seen;

    for (int x : nums) {
        if (seen.count(x)) {
            return true;
        }

        seen.insert(x);
    }

    return false;
}
`
);

// ==========================================================
// 2. TWO SUM
// ==========================================================

addPair(
    "Two Sum",
    "Given an integer array and a target, return indices of two elements whose sum equals the target.",
    ["Array", "Hashing"],
    1,

    `
vector<int> twoSum(vector<int>& nums, int target) {

    for (int i = 0; i < nums.size(); i++) {
        for (int j = i + 1; j < nums.size(); j++) {

            if (nums[i] + nums[j] == target) {
                return {i, j};
            }
        }
    }

    return {};
}
`,

    `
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
}
`
);

// ==========================================================
// 3. BINARY SEARCH
// ==========================================================

addPair(
    "Binary Search",
    "Given a sorted array of integers and a target, return the index of the target or -1.",
    ["Array", "Binary Search"],
    2,

    `
int solve(vector<int>& nums, int target) {

    for (int i = 0; i < nums.size(); i++) {
        if (nums[i] == target) {
            return i;
        }
    }

    return -1;
}
`,

    `
int solve(vector<int>& nums, int target) {

    int low = 0;
    int high = (int)nums.size() - 1;

    while (low <= high) {

        int mid = low + (high - low) / 2;

        if (nums[mid] == target) {
            return mid;
        }

        if (nums[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }

    return -1;
}
`
);

// ==========================================================
// 4. SEARCH INSERT POSITION
// ==========================================================

addPair(
    "Search Insert Position",
    "Given a sorted array and a target, return its index or the position where it should be inserted. Return -1 for an empty array.",
    ["Array", "Binary Search"],
    2,

    `
int searchInsert(vector<int>& nums, int target) {

    if (nums.empty()) return -1;

    for (int i = 0; i < nums.size(); i++) {

        if (nums[i] >= target) {
            return i;
        }
    }

    return nums.size();
}
`,

    `
int searchInsert(vector<int>& nums, int target) {

    if (nums.empty()) return -1;

    int low = 0;
    int high = (int)nums.size() - 1;

    while (low <= high) {

        int mid = low + (high - low) / 2;

        if (nums[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }

    return low;
}
`
);

// ==========================================================
// 5. SEARCH IN BINARY SEARCH TREE
// ==========================================================

addPair(
    "Search in Binary Search Tree",
    "Given the root of a binary search tree and a target, determine whether the target exists.",
    ["Tree", "Binary Search Tree"],
    8,

    `
bool searchBST(TreeNode* root, int target) {

    if (root == nullptr) {
        return false;
    }

    if (root->val == target) {
        return true;
    }

    return searchBST(root->left, target) ||
           searchBST(root->right, target);
}
`,

    `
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
}
`
);

// ==========================================================
// VALIDATION AND OUTPUT
// ==========================================================

for (const sample of samples) {

    if (
        !Array.isArray(sample.featureVectorV1) ||
        sample.featureVectorV1.length !== 46 ||
        !Array.isArray(sample.featureVectorV5) ||
        sample.featureVectorV5.length !== 73
    ) {
        throw new Error(
            "Feature mismatch: " +
            sample.problem + " " + sample.type
        );
    }
}

const output = {
    totalSamples: samples.length,
    featureNamesV1: v1.FEATURE_NAMES,
    featureNamesV5: v5.FEATURE_NAMES,
    samples
};

const outputPath = path.join(
    __dirname,
    "demo_benchmark.json"
);

fs.writeFileSync(
    outputPath,
    JSON.stringify(output, null, 2)
);

console.table(samples.map(s => ({
    Problem: s.problem,
    Type: s.type,
    Expected: s.label,
    V1: s.featureVectorV1.length,
    V5: s.featureVectorV5.length
})));

console.log("Demo samples:", samples.length);
console.log("Saved:", outputPath);
console.log("DEMO BENCHMARK GENERATION: PASS");
