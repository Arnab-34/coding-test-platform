// src/scripts/seed.ts
import connectDB from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import Problem from "@/lib/db/models/Problem";
import bcrypt from "bcryptjs";
import { UserRole } from "@/lib/types/user.types";
import { DifficultyLevel } from "@/lib/types/problem.types";

const sampleProblems = [
  {
    title: "Two Sum",
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    difficulty: DifficultyLevel.EASY,
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1].",
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1,2]",
      },
    ],
    testCases: [
      { input: "[2,7,11,15]\n9", expectedOutput: "[0,1]", isHidden: false },
      { input: "[3,2,4]\n6", expectedOutput: "[1,2]", isHidden: true },
      { input: "[3,3]\n6", expectedOutput: "[0,1]", isHidden: true },
    ],
    constraints: { timeLimit: 2000, memoryLimit: 256 },
    tags: ["array", "hash-table"],
    score: 10,
  },
  {
    title: "Reverse Linked List",
    description: `Given the head of a singly linked list, reverse the list, and return the reversed list.`,
    difficulty: DifficultyLevel.MEDIUM,
    examples: [
      {
        input: "head = [1,2,3,4,5]",
        output: "[5,4,3,2,1]",
      },
      {
        input: "head = [1,2]",
        output: "[2,1]",
      },
    ],
    testCases: [
      { input: "[1,2,3,4,5]", expectedOutput: "[5,4,3,2,1]", isHidden: false },
      { input: "[1,2]", expectedOutput: "[2,1]", isHidden: true },
      { input: "[]", expectedOutput: "[]", isHidden: true },
    ],
    constraints: { timeLimit: 2000, memoryLimit: 256 },
    tags: ["linked-list", "recursion"],
    score: 20,
  },
  {
    title: "Valid Parentheses",
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: DifficultyLevel.EASY,
    examples: [
      {
        input: 's = "()"',
        output: "true",
      },
      {
        input: 's = "()[]{}"',
        output: "true",
      },
      {
        input: 's = "(]"',
        output: "false",
      },
    ],
    testCases: [
      { input: "()", expectedOutput: "true", isHidden: false },
      { input: "()[]{}", expectedOutput: "true", isHidden: false },
      { input: "(]", expectedOutput: "false", isHidden: true },
      { input: "([)]", expectedOutput: "false", isHidden: true },
      { input: "{[]}", expectedOutput: "true", isHidden: true },
    ],
    constraints: { timeLimit: 2000, memoryLimit: 256 },
    tags: ["string", "stack"],
    score: 10,
  },
  {
    title: "Longest Substring Without Repeating Characters",
    description: `Given a string s, find the length of the longest substring without repeating characters.`,
    difficulty: DifficultyLevel.MEDIUM,
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation: 'The answer is "abc", with the length of 3.',
      },
      {
        input: 's = "bbbbb"',
        output: "1",
        explanation: 'The answer is "b", with the length of 1.',
      },
      {
        input: 's = "pwwkew"',
        output: "3",
        explanation: 'The answer is "wke", with the length of 3.',
      },
    ],
    testCases: [
      { input: "abcabcbb", expectedOutput: "3", isHidden: false },
      { input: "bbbbb", expectedOutput: "1", isHidden: false },
      { input: "pwwkew", expectedOutput: "3", isHidden: true },
      { input: "", expectedOutput: "0", isHidden: true },
    ],
    constraints: { timeLimit: 2000, memoryLimit: 256 },
    tags: ["string", "sliding-window", "hash-table"],
    score: 20,
  },
  {
    title: "Binary Tree Maximum Path Sum",
    description: `A path in a binary tree is a sequence of nodes where each pair of adjacent nodes in the sequence has an edge connecting them. A node can only appear in the sequence at most once. Note that the path does not need to pass through the root.

The path sum of a path is the sum of the node's values in the path.

Given the root of a binary tree, return the maximum path sum of any non-empty path.`,
    difficulty: DifficultyLevel.HARD,
    examples: [
      {
        input: "root = [1,2,3]",
        output: "6",
        explanation: "The optimal path is 2 -> 1 -> 3 with a path sum of 2 + 1 + 3 = 6.",
      },
      {
        input: "root = [-10,9,20,null,null,15,7]",
        output: "42",
        explanation: "The optimal path is 15 -> 20 -> 7 with a path sum of 15 + 20 + 7 = 42.",
      },
    ],
    testCases: [
      { input: "[1,2,3]", expectedOutput: "6", isHidden: false },
      { input: "[-10,9,20,null,null,15,7]", expectedOutput: "42", isHidden: false },
      { input: "[1]", expectedOutput: "1", isHidden: true },
      { input: "[-3]", expectedOutput: "-3", isHidden: true },
    ],
    constraints: { timeLimit: 2000, memoryLimit: 256 },
    tags: ["tree", "dfs", "binary-tree", "dynamic-programming"],
    score: 30,
  },
  {
    title: "Merge Two Sorted Lists",
    description: `You are given the heads of two sorted linked lists list1 and list2.

Merge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.

Return the head of the merged linked list.`,
    difficulty: DifficultyLevel.EASY,
    examples: [
      {
        input: "list1 = [1,2,4], list2 = [1,3,4]",
        output: "[1,1,2,3,4,4]",
      },
      {
        input: "list1 = [], list2 = []",
        output: "[]",
      },
    ],
    testCases: [
      { input: "[1,2,4]\n[1,3,4]", expectedOutput: "[1,1,2,3,4,4]", isHidden: false },
      { input: "[]\n[]", expectedOutput: "[]", isHidden: true },
      { input: "[]\n[0]", expectedOutput: "[0]", isHidden: true },
    ],
    constraints: { timeLimit: 2000, memoryLimit: 256 },
    tags: ["linked-list", "recursion"],
    score: 10,
  },
  {
    title: "Maximum Subarray",
    description: `Given an integer array nums, find the subarray with the largest sum, and return its sum.`,
    difficulty: DifficultyLevel.MEDIUM,
    examples: [
      {
        input: "nums = [-2,1,-3,4,-1,2,1,-5,4]",
        output: "6",
        explanation: "The subarray [4,-1,2,1] has the largest sum 6.",
      },
      {
        input: "nums = [1]",
        output: "1",
      },
    ],
    testCases: [
      { input: "[-2,1,-3,4,-1,2,1,-5,4]", expectedOutput: "6", isHidden: false },
      { input: "[1]", expectedOutput: "1", isHidden: false },
      { input: "[5,4,-1,7,8]", expectedOutput: "23", isHidden: true },
    ],
    constraints: { timeLimit: 2000, memoryLimit: 256 },
    tags: ["array", "dynamic-programming", "divide-and-conquer"],
    score: 20,
  },
  {
    title: "Climbing Stairs",
    description: `You are climbing a staircase. It takes n steps to reach the top.

Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?`,
    difficulty: DifficultyLevel.EASY,
    examples: [
      {
        input: "n = 2",
        output: "2",
        explanation: "There are two ways to climb to the top: 1. 1 step + 1 step, 2. 2 steps",
      },
      {
        input: "n = 3",
        output: "3",
        explanation: "There are three ways: 1. 1+1+1, 2. 1+2, 3. 2+1",
      },
    ],
    testCases: [
      { input: "2", expectedOutput: "2", isHidden: false },
      { input: "3", expectedOutput: "3", isHidden: false },
      { input: "5", expectedOutput: "8", isHidden: true },
    ],
    constraints: { timeLimit: 2000, memoryLimit: 256 },
    tags: ["math", "dynamic-programming", "memoization"],
    score: 10,
  },
];

async function seed() {
  try {
    console.log("🌱 Starting database seed...");

    await connectDB();

    // Create admin user
    console.log("Creating admin user...");
    const adminPassword = await bcrypt.hash(
      process.env.ADMIN_PASSWORD || "admin123456",
      10
    );

    const admin = await User.findOneAndUpdate(
      { email: process.env.ADMIN_EMAIL || "admin@codingplatform.com" },
      {
        name: "Admin",
        email: process.env.ADMIN_EMAIL || "admin@codingplatform.com",
        password: adminPassword,
        role: UserRole.ADMIN,
      },
      { upsert: true, new: true }
    );
    console.log("✅ Admin user created:", admin.email);

    // Create regular user
    console.log("Creating test user...");
    const userPassword = await bcrypt.hash("password123", 10);
    
    const testUser = await User.findOneAndUpdate(
      { email: "user@example.com" },
      {
        name: "Test User",
        email: "user@example.com",
        password: userPassword,
        role: UserRole.USER,
      },
      { upsert: true, new: true }
    );
    console.log("✅ Test user created:", testUser.email);

    // Create sample problems
    console.log("Creating sample problems...");
    for (const problemData of sampleProblems) {
      const problem = await Problem.findOneAndUpdate(
        { title: problemData.title },
        {
          ...problemData,
          createdBy: admin._id,
        },
        { upsert: true, new: true }
      );
      console.log(`✅ Problem created: ${problem.title}`);
    }

    console.log("\n🎉 Database seeded successfully!");
    console.log("\n📝 Login credentials:");
    console.log("Admin: admin@codingplatform.com / admin123456");
    console.log("User: user@example.com / password123");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seed();