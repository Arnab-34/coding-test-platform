// src/lib/types/test.types.ts
import { Document } from 'mongoose';
import { DifficultyLevel } from './problem.types';

export enum TestStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  TIMEOUT = 'timeout',
}

export enum SubmissionStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  WRONG_ANSWER = 'wrong_answer',
  TIME_LIMIT_EXCEEDED = 'time_limit_exceeded',
  RUNTIME_ERROR = 'runtime_error',
  COMPILATION_ERROR = 'compilation_error',
}

export interface IRoundProblem {
  problemId: string;
  difficulty: DifficultyLevel;
}

export interface IRound {
  roundNumber: number;
  problems: IRoundProblem[];
  duration: number; // in minutes
}

export interface ITest extends Document {
  _id: string;
  title: string;
  description: string;
  rounds: IRound[];
  totalDuration: number; // in minutes
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITestInput {
  title: string;
  description: string;
  rounds: IRound[];
  totalDuration: number;
  isActive: boolean;
}

export interface ITestAttempt extends Document {
  _id: string;
  userId: string;
  testId: string;
  status: TestStatus;
  currentRound: number;
  startTime: Date;
  endTime?: Date;
  totalScore: number;
  maxScore: number;
  roundScores: IRoundScore[];
  submissions: string[]; // Submission IDs
  createdAt: Date;
  updatedAt: Date;
}

export interface IRoundScore {
  roundNumber: number;
  score: number;
  maxScore: number;
  completedAt?: Date;
}

export interface ITestAttemptResponse {
  _id: string;
  userId: string;
  testId: string;
  status: TestStatus;
  currentRound: number;
  startTime: Date;
  endTime?: Date;
  totalScore: number;
  maxScore: number;
  roundScores: IRoundScore[];
  timeRemaining?: number; // in seconds
}