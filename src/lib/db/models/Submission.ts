// src/lib/db/models/Submission.ts
import mongoose, { Schema, Model } from 'mongoose';
import { ISubmission, ITestCaseResult, ProgrammingLanguage } from '@/lib/types/submission.types';
import { SubmissionStatus } from '@/lib/types/test.types';

const TestCaseResultSchema = new Schema<ITestCaseResult>(
  {
    input: {
      type: String,
      required: true,
    },
    expectedOutput: {
      type: String,
      required: true,
    },
    actualOutput: {
      type: String,
      required: true,
    },
    passed: {
      type: Boolean,
      required: true,
    },
    executionTime: {
      type: Number,
      required: true,
    },
    memory: {
      type: Number,
      required: true,
    },
    error: {
      type: String,
    },
  },
  { _id: false }
);

const SubmissionSchema = new Schema<ISubmission>(
  {
    userId: {
      type: Schema.Types.ObjectId as unknown as StringConstructor,
      ref: 'User',
      required: true,
    },
    problemId: {
      type: Schema.Types.ObjectId as unknown as StringConstructor,
      ref: 'Problem',
      required: true,
    },
    testAttemptId: {
      type: Schema.Types.ObjectId as unknown as StringConstructor,
      ref: 'TestAttempt',
      required: true,
    },
    roundNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 3,
    },
    code: {
      type: String,
      required: [true, 'Code is required'],
    },
    language: {
      type: String,
      enum: Object.values(ProgrammingLanguage),
      required: [true, 'Language is required'],
    },
    status: {
      type: String,
      enum: Object.values(SubmissionStatus),
      default: SubmissionStatus.PENDING,
    },
    score: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxScore: {
      type: Number,
      required: true,
    },
    executionTime: {
      type: Number,
      default: 0,
    },
    memory: {
      type: Number,
      default: 0,
    },
    testCaseResults: {
      type: [TestCaseResultSchema],
      default: [],
    },
    error: {
      type: String,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
SubmissionSchema.index({ userId: 1, createdAt: -1 });
SubmissionSchema.index({ testAttemptId: 1, roundNumber: 1 });
SubmissionSchema.index({ problemId: 1, status: 1 });

const Submission: Model<ISubmission> =
  mongoose.models.Submission || mongoose.model<ISubmission>('Submission', SubmissionSchema);

export default Submission;