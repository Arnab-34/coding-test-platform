// src/lib/db/models/Test.ts
import mongoose, { Schema, Model } from 'mongoose';
import { ITest, IRound, IRoundProblem } from '@/lib/types/test.types';
import { DifficultyLevel } from '@/lib/types/problem.types';

const RoundProblemSchema = new Schema<IRoundProblem>(
  {
    problemId: {
      type: Schema.Types.ObjectId as unknown as StringConstructor,
      ref: 'Problem',
      required: true,
    },
    difficulty: {
      type: String,
      enum: Object.values(DifficultyLevel),
      required: true,
    },
  },
  { _id: false }
);

const RoundSchema = new Schema<IRound>(
  {
    roundNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 3,
    },
    problems: {
      type: [RoundProblemSchema],
      required: true,
      validate: {
        validator: (v: IRoundProblem[]) => v.length === 3,
        message: 'Each round must have exactly 3 problems',
      },
    },
    duration: {
      type: Number,
      required: true,
      min: [5, 'Duration must be at least 5 minutes'],
      max: [180, 'Duration cannot exceed 180 minutes'],
    },
  },
  { _id: false }
);

const TestSchema = new Schema<ITest>(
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
      minlength: [10, 'Description must be at least 10 characters'],
    },
    rounds: {
      type: [RoundSchema],
      required: true,
      validate: {
        validator: (v: IRound[]) => v.length === 3,
        message: 'Test must have exactly 3 rounds',
      },
    },
    totalDuration: {
      type: Number,
      required: true,
      min: [15, 'Total duration must be at least 15 minutes'],
    },
    isActive: {
      type: Boolean,
      default: true,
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

// Validate that total duration matches sum of round durations
TestSchema.pre('save', function (next) {
  const sumDuration = this.rounds.reduce((sum, round) => sum + round.duration, 0);
  if (this.totalDuration !== sumDuration) {
    this.totalDuration = sumDuration;
  }
  next();
});

// Indexes
TestSchema.index({ isActive: 1, createdAt: -1 });

const Test: Model<ITest> =
  mongoose.models.Test || mongoose.model<ITest>('Test', TestSchema);

export default Test;