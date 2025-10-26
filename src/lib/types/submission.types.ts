// src/lib/types/submission.types.ts
import { Document } from 'mongoose';
import { SubmissionStatus } from './test.types';

export enum ProgrammingLanguage {
  JAVASCRIPT = 'javascript',
  PYTHON = 'python',
  JAVA = 'java',
  CPP = 'cpp',
}

export interface ITestCaseResult {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  executionTime: number; // in milliseconds
  memory: number; // in KB
  error?: string;
}

export interface ISubmission extends Document {
  _id: string;
  userId: string;
  problemId: string;
  testAttemptId: string;
  roundNumber: number;
  code: string;
  language: ProgrammingLanguage;
  status: SubmissionStatus;
  score: number;
  maxScore: number;
  executionTime: number;
  memory: number;
  testCaseResults: ITestCaseResult[];
  error?: string;
  submittedAt: Date;
  createdAt: Date;
}

export interface ISubmissionInput {
  userId: string;
  problemId: string;
  testAttemptId: string;
  roundNumber: number;
  code: string;
  language: ProgrammingLanguage;
}

export interface ISubmissionResponse {
  _id: string;
  problemId: string;
  status: SubmissionStatus;
  score: number;
  maxScore: number;
  executionTime: number;
  memory: number;
  testCaseResults: ITestCaseResult[];
  error?: string;
  submittedAt: Date;
}

export interface ICodeExecutionRequest {
  code: string;
  language: ProgrammingLanguage;
  input: string;
}

export interface ICodeExecutionResult {
  stdout: string;
  stderr: string;
  statusId: number;
  time: string;
  memory: number;
  compile_output?: string;
  message?: string;
}