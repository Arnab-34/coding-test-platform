import connectDB from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import Problem from "@/lib/db/models/Problem";
import bcrypt from "bcryptjs";
import { UserRole } from "@/lib/types/user.types";
import { DifficultyLevel } from "@/lib/types/problem.types";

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

    // Create sample problem
    console.log("Creating sample problems...");
    const sampleProblem = await Problem.findOneAndUpdate(
      { title: "Two Sum" },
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
            explanation: "Because nums[1] + nums[2] == 6, we return [1, 2].",
          },
        ],
        testCases: [
          {
            input: "[2,7,11,15]\n9",
            expectedOutput: "[0,1]",
            isHidden: false,
          },
          {
            input: "[3,2,4]\n6",
            expectedOutput: "[1,2]",
            isHidden: true,
          },
          {
            input: "[3,3]\n6",
            expectedOutput: "[0,1]",
            isHidden: true,
          },
        ],
        constraints: {
          timeLimit: 2000,
          memoryLimit: 256,
        },
        tags: ["array", "hash-table"],
        score: 10,
        createdBy: admin._id,
      },
      { upsert: true, new: true }
    );
    console.log("✅ Sample problem created:", sampleProblem.title);

    console.log("🎉 Database seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
}

seed();
