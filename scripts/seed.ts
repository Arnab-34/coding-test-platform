// scripts/seed.ts
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// MongoDB Connection
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Import models (we'll define schemas inline to avoid import issues)
const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });

const ProblemSchema = new mongoose.Schema({
  title: String,
  slug: String,
  description: String,
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
  tags: [String],
  score: Number,
  timeLimit: Number,
  memoryLimit: Number,
  examples: [{
    input: String,
    output: String,
    explanation: String,
  }],
  testCases: [{
    input: String,
    expectedOutput: String,
    isHidden: Boolean,
    points: Number,
  }],
  constraints: [String],
  hints: [String],
  isActive: Boolean,
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const TestSchema = new mongoose.Schema({
  title: String,
  description: String,
  rounds: [{
    roundNumber: Number,
    problems: [{
      problemId: mongoose.Schema.Types.ObjectId,
      difficulty: String,
    }],
    duration: Number,
  }],
  totalDuration: Number,
  isActive: Boolean,
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

// Create models
const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Problem = mongoose.models.Problem || mongoose.model('Problem', ProblemSchema);
const Test = mongoose.models.Test || mongoose.model('Test', TestSchema);

// Seed data
const seedData = async () => {
  try {
    console.log('🌱 Starting seed process...\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Problem.deleteMany({});
    await Test.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // 1. Create Admin User
    console.log('👤 Creating admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@codetest.com',
      password: hashedPassword,
      role: 'admin',
    });
    console.log(`✅ Admin created: ${adminUser.email} / admin123\n`);

    // 2. Create Test Users
    console.log('👥 Creating test users...');
    const testUsers = await User.insertMany([
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: await bcrypt.hash('password123', 10),
        role: 'user',
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: await bcrypt.hash('password123', 10),
        role: 'user',
      },
      {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: await bcrypt.hash('password123', 10),
        role: 'user',
      },
    ]);
    console.log(`✅ Created ${testUsers.length} test users (password: password123)\n`);

    // 3. Create Problems
    console.log('📝 Creating problems...');

    // EASY PROBLEMS (3)
    const easyProblems = await Problem.insertMany([
      {
        title: 'Two Sum',
        slug: 'two-sum',
        description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
        difficulty: 'easy',
        tags: ['array', 'hash-table'],
        score: 10,
        timeLimit: 2000,
        memoryLimit: 256,
        examples: [
          {
            input: '2 7 11 15\n9',
            output: '0 1',
            explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
          },
          {
            input: '3 2 4\n6',
            output: '1 2',
            explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].',
          },
        ],
        testCases: [
          {
            input: '2 7 11 15\n9',
            expectedOutput: '0 1',
            isHidden: false,
            points: 5,
          },
          {
            input: '3 2 4\n6',
            expectedOutput: '1 2',
            isHidden: false,
            points: 5,
          },
          {
            input: '3 3\n6',
            expectedOutput: '0 1',
            isHidden: true,
            points: 10,
          },
        ],
        constraints: [
          '2 <= nums.length <= 10^4',
          '-10^9 <= nums[i] <= 10^9',
          '-10^9 <= target <= 10^9',
          'Only one valid answer exists.',
        ],
        hints: [
          'Try using a hash table to store the complement of each number.',
          'For each number x, check if target - x exists in the hash table.',
        ],
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        title: 'Valid Parentheses',
        slug: 'valid-parentheses',
        description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
        difficulty: 'easy',
        tags: ['string', 'stack'],
        score: 10,
        timeLimit: 2000,
        memoryLimit: 256,
        examples: [
          {
            input: '()',
            output: 'true',
            explanation: 'The string is valid.',
          },
          {
            input: '()[]{}',
            output: 'true',
            explanation: 'All brackets are properly closed.',
          },
          {
            input: '(]',
            output: 'false',
            explanation: 'Brackets are not properly closed.',
          },
        ],
        testCases: [
          {
            input: '()',
            expectedOutput: 'true',
            isHidden: false,
            points: 5,
          },
          {
            input: '()[]{}',
            expectedOutput: 'true',
            isHidden: false,
            points: 5,
          },
          {
            input: '(]',
            expectedOutput: 'false',
            isHidden: true,
            points: 10,
          },
        ],
        constraints: [
          '1 <= s.length <= 10^4',
          's consists of parentheses only \'()[]{}\'.',
        ],
        hints: [
          'Use a stack data structure.',
          'When you encounter an opening bracket, push it to the stack.',
          'When you encounter a closing bracket, check if it matches the top of the stack.',
        ],
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        title: 'Palindrome Number',
        slug: 'palindrome-number',
        description: `Given an integer x, return true if x is a palindrome, and false otherwise.

An integer is a palindrome when it reads the same backward as forward.

For example, 121 is a palindrome while 123 is not.`,
        difficulty: 'easy',
        tags: ['math'],
        score: 10,
        timeLimit: 2000,
        memoryLimit: 256,
        examples: [
          {
            input: '121',
            output: 'true',
            explanation: '121 reads as 121 from left to right and from right to left.',
          },
          {
            input: '-121',
            output: 'false',
            explanation: 'From left to right, it reads -121. From right to left, it becomes 121-.',
          },
          {
            input: '10',
            output: 'false',
            explanation: 'Reads 01 from right to left, which is not equal to 10.',
          },
        ],
        testCases: [
          {
            input: '121',
            expectedOutput: 'true',
            isHidden: false,
            points: 5,
          },
          {
            input: '-121',
            expectedOutput: 'false',
            isHidden: false,
            points: 5,
          },
          {
            input: '10',
            expectedOutput: 'false',
            isHidden: true,
            points: 10,
          },
        ],
        constraints: [
          '-2^31 <= x <= 2^31 - 1',
        ],
        hints: [
          'Negative numbers are not palindromes.',
          'Convert the number to a string and check if it reads the same forwards and backwards.',
          'Alternatively, reverse the number and check if it equals the original.',
        ],
        isActive: true,
        createdBy: adminUser._id,
      },
    ]);

    // MEDIUM PROBLEMS (3)
    const mediumProblems = await Problem.insertMany([
      {
        title: 'Longest Substring Without Repeating Characters',
        slug: 'longest-substring-without-repeating',
        description: `Given a string s, find the length of the longest substring without repeating characters.`,
        difficulty: 'medium',
        tags: ['string', 'sliding-window', 'hash-table'],
        score: 20,
        timeLimit: 2000,
        memoryLimit: 256,
        examples: [
          {
            input: 'abcabcbb',
            output: '3',
            explanation: 'The answer is "abc", with the length of 3.',
          },
          {
            input: 'bbbbb',
            output: '1',
            explanation: 'The answer is "b", with the length of 1.',
          },
          {
            input: 'pwwkew',
            output: '3',
            explanation: 'The answer is "wke", with the length of 3.',
          },
        ],
        testCases: [
          {
            input: 'abcabcbb',
            expectedOutput: '3',
            isHidden: false,
            points: 7,
          },
          {
            input: 'bbbbb',
            expectedOutput: '1',
            isHidden: false,
            points: 7,
          },
          {
            input: 'pwwkew',
            expectedOutput: '3',
            isHidden: true,
            points: 6,
          },
        ],
        constraints: [
          '0 <= s.length <= 5 * 10^4',
          's consists of English letters, digits, symbols and spaces.',
        ],
        hints: [
          'Use the sliding window technique.',
          'Keep track of characters in the current window using a hash set or hash map.',
          'When you find a repeating character, shrink the window from the left.',
        ],
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        title: 'Container With Most Water',
        slug: 'container-with-most-water',
        description: `You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Return the maximum amount of water a container can store.`,
        difficulty: 'medium',
        tags: ['array', 'two-pointers', 'greedy'],
        score: 20,
        timeLimit: 2000,
        memoryLimit: 256,
        examples: [
          {
            input: '1 8 6 2 5 4 8 3 7',
            output: '49',
            explanation: 'The vertical lines are represented by array [1,8,6,2,5,4,8,3,7]. The max area is 49.',
          },
          {
            input: '1 1',
            output: '1',
            explanation: 'Max area is 1.',
          },
        ],
        testCases: [
          {
            input: '1 8 6 2 5 4 8 3 7',
            expectedOutput: '49',
            isHidden: false,
            points: 10,
          },
          {
            input: '1 1',
            expectedOutput: '1',
            isHidden: true,
            points: 10,
          },
        ],
        constraints: [
          'n == height.length',
          '2 <= n <= 10^5',
          '0 <= height[i] <= 10^4',
        ],
        hints: [
          'Use two pointers approach.',
          'Start with the widest container and move the pointer with the smaller height.',
        ],
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        title: 'Group Anagrams',
        slug: 'group-anagrams',
        description: `Given an array of strings strs, group the anagrams together. You can return the answer in any order.

An Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.`,
        difficulty: 'medium',
        tags: ['array', 'hash-table', 'string', 'sorting'],
        score: 20,
        timeLimit: 2000,
        memoryLimit: 256,
        examples: [
          {
            input: 'eat tea tan ate nat bat',
            output: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
            explanation: 'All anagrams are grouped together.',
          },
          {
            input: '',
            output: '[[""]]',
            explanation: 'Empty string is its own anagram.',
          },
        ],
        testCases: [
          {
            input: 'eat tea tan ate nat bat',
            expectedOutput: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
            isHidden: false,
            points: 10,
          },
          {
            input: '',
            expectedOutput: '[[""]]',
            isHidden: true,
            points: 10,
          },
        ],
        constraints: [
          '1 <= strs.length <= 10^4',
          '0 <= strs[i].length <= 100',
          'strs[i] consists of lowercase English letters.',
        ],
        hints: [
          'Two strings are anagrams if and only if their sorted strings are equal.',
          'Use a hash map where the key is the sorted string.',
        ],
        isActive: true,
        createdBy: adminUser._id,
      },
    ]);

    // HARD PROBLEMS (3)
    const hardProblems = await Problem.insertMany([
      {
        title: 'Median of Two Sorted Arrays',
        slug: 'median-of-two-sorted-arrays',
        description: `Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.

The overall run time complexity should be O(log (m+n)).`,
        difficulty: 'hard',
        tags: ['array', 'binary-search', 'divide-and-conquer'],
        score: 30,
        timeLimit: 2000,
        memoryLimit: 256,
        examples: [
          {
            input: '1 3\n2',
            output: '2.0',
            explanation: 'Merged array = [1,2,3] and median is 2.',
          },
          {
            input: '1 2\n3 4',
            output: '2.5',
            explanation: 'Merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5.',
          },
        ],
        testCases: [
          {
            input: '1 3\n2',
            expectedOutput: '2.0',
            isHidden: false,
            points: 15,
          },
          {
            input: '1 2\n3 4',
            expectedOutput: '2.5',
            isHidden: true,
            points: 15,
          },
        ],
        constraints: [
          'nums1.length == m',
          'nums2.length == n',
          '0 <= m <= 1000',
          '0 <= n <= 1000',
          '1 <= m + n <= 2000',
          '-10^6 <= nums1[i], nums2[i] <= 10^6',
        ],
        hints: [
          'Use binary search on the smaller array.',
          'Find the correct partition of both arrays such that all elements on the left are smaller than all elements on the right.',
        ],
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        title: 'Trapping Rain Water',
        slug: 'trapping-rain-water',
        description: `Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.`,
        difficulty: 'hard',
        tags: ['array', 'two-pointers', 'dynamic-programming', 'stack', 'monotonic-stack'],
        score: 30,
        timeLimit: 2000,
        memoryLimit: 256,
        examples: [
          {
            input: '0 1 0 2 1 0 1 3 2 1 2 1',
            output: '6',
            explanation: 'The elevation map can trap 6 units of rain water.',
          },
          {
            input: '4 2 0 3 2 5',
            output: '9',
            explanation: 'The elevation map can trap 9 units of rain water.',
          },
        ],
        testCases: [
          {
            input: '0 1 0 2 1 0 1 3 2 1 2 1',
            expectedOutput: '6',
            isHidden: false,
            points: 15,
          },
          {
            input: '4 2 0 3 2 5',
            expectedOutput: '9',
            isHidden: true,
            points: 15,
          },
        ],
        constraints: [
          'n == height.length',
          '1 <= n <= 2 * 10^4',
          '0 <= height[i] <= 10^5',
        ],
        hints: [
          'For each position, the water level is determined by the minimum of maximum heights to its left and right.',
          'Use two pointers or dynamic programming to track maximum heights.',
        ],
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        title: 'Regular Expression Matching',
        slug: 'regular-expression-matching',
        description: `Given an input string s and a pattern p, implement regular expression matching with support for '.' and '*' where:

'.' Matches any single character.
'*' Matches zero or more of the preceding element.

The matching should cover the entire input string (not partial).`,
        difficulty: 'hard',
        tags: ['string', 'dynamic-programming', 'recursion'],
        score: 30,
        timeLimit: 2000,
        memoryLimit: 256,
        examples: [
          {
            input: 'aa\na',
            output: 'false',
            explanation: '"a" does not match the entire string "aa".',
          },
          {
            input: 'aa\na*',
            output: 'true',
            explanation: '\'*\' means zero or more of the preceding element, \'a\'. Therefore, it matches "aa".',
          },
          {
            input: 'ab\n.*',
            output: 'true',
            explanation: '".*" means "zero or more (*) of any character (.)".',
          },
        ],
        testCases: [
          {
            input: 'aa\na',
            expectedOutput: 'false',
            isHidden: false,
            points: 10,
          },
          {
            input: 'aa\na*',
            expectedOutput: 'true',
            isHidden: false,
            points: 10,
          },
          {
            input: 'ab\n.*',
            expectedOutput: 'true',
            isHidden: true,
            points: 10,
          },
        ],
        constraints: [
          '1 <= s.length <= 20',
          '1 <= p.length <= 20',
          's contains only lowercase English letters.',
          'p contains only lowercase English letters, \'.\', and \'*\'.',
        ],
        hints: [
          'Use dynamic programming.',
          'Consider the cases when the pattern has a \'*\' character.',
        ],
        isActive: true,
        createdBy: adminUser._id,
      },
    ]);

    console.log(`✅ Created ${easyProblems.length} easy problems`);
    console.log(`✅ Created ${mediumProblems.length} medium problems`);
    console.log(`✅ Created ${hardProblems.length} hard problems\n`);

    // 4. Create Tests (3 rounds, each with 1 easy, 1 medium, 1 hard)
    console.log('🧪 Creating tests...');

    const tests = await Test.insertMany([
      {
        title: 'Full Stack Developer Assessment',
        description: 'Comprehensive coding test to evaluate your problem-solving skills across different difficulty levels. Complete all 3 rounds within the time limit.',
        rounds: [
          {
            roundNumber: 1,
            problems: [
              { problemId: easyProblems[0]._id, difficulty: 'easy' },
              { problemId: mediumProblems[0]._id, difficulty: 'medium' },
              { problemId: hardProblems[0]._id, difficulty: 'hard' },
            ],
            duration: 30, // 30 minutes
          },
          {
            roundNumber: 2,
            problems: [
              { problemId: easyProblems[1]._id, difficulty: 'easy' },
              { problemId: mediumProblems[1]._id, difficulty: 'medium' },
              { problemId: hardProblems[1]._id, difficulty: 'hard' },
            ],
            duration: 30, // 30 minutes
          },
          {
            roundNumber: 3,
            problems: [
              { problemId: easyProblems[2]._id, difficulty: 'easy' },
              { problemId: mediumProblems[2]._id, difficulty: 'medium' },
              { problemId: hardProblems[2]._id, difficulty: 'hard' },
            ],
            duration: 30, // 30 minutes
          },
        ],
        totalDuration: 90, // 90 minutes total
        isActive: true,
        createdBy: adminUser._id,
      },
      {
        title: 'Junior Developer Challenge',
        description: 'Entry-level coding assessment focusing on fundamental programming concepts and data structures.',
        rounds: [
          {
            roundNumber: 1,
            problems: [
              { problemId: easyProblems[0]._id, difficulty: 'easy' },
              { problemId: mediumProblems[0]._id, difficulty: 'medium' },
              { problemId: hardProblems[0]._id, difficulty: 'hard' },
            ],
            duration: 25,
          },
          {
            roundNumber: 2,
            problems: [
              { problemId: easyProblems[1]._id, difficulty: 'easy' },
              { problemId: mediumProblems[1]._id, difficulty: 'medium' },
              { problemId: hardProblems[1]._id, difficulty: 'hard' },
            ],
            duration: 25,
          },
          {
            roundNumber: 3,
            problems: [
              { problemId: easyProblems[2]._id, difficulty: 'easy' },
              { problemId: mediumProblems[2]._id, difficulty: 'medium' },
              { problemId: hardProblems[2]._id, difficulty: 'hard' },
            ],
            duration: 25,
          },
        ],
        totalDuration: 75,
        isActive: true,
        createdBy: adminUser._id,
      },
    ]);

    console.log(`✅ Created ${tests.length} tests with 3 rounds each\n`);

    console.log('✅ SEED COMPLETE!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 SUMMARY:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`👤 Admin: admin@codetest.com / admin123`);
    console.log(`👥 Users: ${testUsers.length} (password: password123)`);
    console.log(`📝 Problems: ${easyProblems.length + mediumProblems.length + hardProblems.length} (3 easy, 3 medium, 3 hard)`);
    console.log(`🧪 Tests: ${tests.length} (each with 3 rounds)`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🎉 You can now login and start testing!\n');
    console.log('🌐 Open http://localhost:3000 in your browser');
    console.log('🔐 Login with: admin@codetest.com / admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ Seed error:', error);
    throw error;
  }
};

// Main execution
const main = async () => {
  await connectDB();
  await seedData();
  await mongoose.disconnect();
  console.log('✅ Database connection closed');
  process.exit(0);
};

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
