// src/lib/db/models/Problem.ts
import mongoose, { Schema, Model } from 'mongoose';
import { IProblem, DifficultyLevel, ITestCase, IExample, IConstraints } from '@/lib/types/problem.types';

const ExampleSchema = new Schema<IExample>(
  {
    input: {
      type: String,
      required: true,
    },
    output: {
      type: String,
      required: true,
    },
    explanation: {
      type: String,
    },
  },
  { _id: false }
);

const TestCaseSchema = new Schema<ITestCase>(
  {
    input: {
      type: String,
      required: true,
    },
    expectedOutput: {
      type: String,
      required: true,
    },
    isHidden: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const ConstraintsSchema = new Schema<IConstraints>(
  {
    timeLimit: {
      type: Number,
      required: true,
      default: 2000, // 2 seconds
    },
    memoryLimit: {
      type: Number,
      required: true,
      default: 256, // 256 MB
    },
  },
  { _id: false }
);

const ProblemSchema = new Schema<IProblem>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [20, 'Description must be at least 20 characters'],
    },
    difficulty: {
      type: String,
      enum: Object.values(DifficultyLevel),
      required: [true, 'Difficulty is required'],
    },
    examples: {
      type: [ExampleSchema],
      required: true,
      validate: {
        validator: (v: IExample[]) => v.length > 0,
        message: 'At least one example is required',
      },
    },
    testCases: {
      type: [TestCaseSchema],
      required: true,
      validate: {
        validator: (v: ITestCase[]) => v.length > 0,
        message: 'At least one test case is required',
      },
    },
    constraints: {
      type: ConstraintsSchema,
      required: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    score: {
      type: Number,
      required: true,
      min: [1, 'Score must be at least 1'],
      max: [100, 'Score cannot exceed 100'],
    },
    createdBy: {
      type: Schema.Types.ObjectId as unknown as StringConstructor,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
ProblemSchema.index({ difficulty: 1 });
ProblemSchema.index({ tags: 1 });
ProblemSchema.index({ createdAt: -1 });

const Problem: Model<IProblem> =
  mongoose.models.Problem || mongoose.model<IProblem>('Problem', ProblemSchema);

export default Problem;