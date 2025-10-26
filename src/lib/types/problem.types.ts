// src/lib/types/problem.types.ts
import { Document } from 'mongoose';

export enum DifficultyLevel {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

export interface ITestCase {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
}

export interface IConstraints {
  timeLimit: number; // in milliseconds
  memoryLimit: number; // in MB
}

export interface IExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface IProblem extends Document {
  _id: string;
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  examples: IExample[];
  testCases: ITestCase[];
  constraints: IConstraints;
  tags: string[];
  score: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProblemInput {
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  examples: IExample[];
  testCases: ITestCase[];
  constraints: IConstraints;
  tags: string[];
  score: number;
}

export interface IProblemResponse {
  _id: string;
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  examples: IExample[];
  visibleTestCases: ITestCase[];
  constraints: IConstraints;
  tags: string[];
  score: number;
}