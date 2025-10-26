// src/lib/db/models/TestAttempt.ts
import mongoose, { Schema, Model } from 'mongoose';
import { ITestAttempt, TestStatus, IRoundScore } from '@/lib/types/test.types';

const RoundScoreSchema = new Schema<IRoundScore>(
  {
    roundNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 3,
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
    completedAt: {
      type: Date,
    },
  },
  { _id: false }
);

const TestAttemptSchema = new Schema<ITestAttempt>(
  {
    userId: {
      type: Schema.Types.ObjectId as unknown as StringConstructor,
      ref: 'User',
      required: true,
    },
    testId: {
      type: Schema.Types.ObjectId as unknown as StringConstructor,
      ref: 'Test',
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(TestStatus),
      default: TestStatus.NOT_STARTED,
    },
    currentRound: {
      type: Number,
      default: 1,
      min: 1,
      max: 3,
    },
    startTime: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endTime: {
      type: Date,
    },
    totalScore: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxScore: {
      type: Number,
      required: true,
    },
    roundScores: {
      type: [RoundScoreSchema],
      default: [],
    },
    submissions: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Submission',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure one active attempt per user per test
TestAttemptSchema.index({ userId: 1, testId: 1, status: 1 });
TestAttemptSchema.index({ userId: 1, createdAt: -1 });
TestAttemptSchema.index({ testId: 1, status: 1 });

// Virtual for checking if test is expired
TestAttemptSchema.virtual('isExpired').get(function () {
  if (!this.endTime) return false;
  return new Date() > this.endTime;
});

const TestAttempt: Model<ITestAttempt> =
  mongoose.models.TestAttempt ||
  mongoose.model<ITestAttempt>('TestAttempt', TestAttemptSchema);

export default TestAttempt;