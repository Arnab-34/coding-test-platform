// src/lib/utils/validation.ts
import { z } from 'zod';
import { DifficultyLevel } from '@/lib/types/problem.types';
import { ProgrammingLanguage } from '@/lib/types/submission.types';

// Auth Validation Schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

// Problem Validation Schemas
export const exampleSchema = z.object({
  input: z.string().min(1, 'Input is required'),
  output: z.string().min(1, 'Output is required'),
  explanation: z.string().optional(),
});

export const testCaseSchema = z.object({
  input: z.string().min(1, 'Input is required'),
  expectedOutput: z.string().min(1, 'Expected output is required'),
  isHidden: z.boolean().default(true),
});

export const constraintsSchema = z.object({
  timeLimit: z.number().min(100).max(10000).default(2000),
  memoryLimit: z.number().min(64).max(1024).default(256),
});

export const problemSchema = z.object({
  title: z
    .string()
    .min(5, 'Title must be at least 5 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  difficulty: z.nativeEnum(DifficultyLevel),
  examples: z
    .array(exampleSchema)
    .min(1, 'At least one example is required')
    .max(5, 'Maximum 5 examples allowed'),
  testCases: z
    .array(testCaseSchema)
    .min(1, 'At least one test case is required')
    .max(20, 'Maximum 20 test cases allowed'),
  constraints: constraintsSchema,
  tags: z.array(z.string()).default([]),
  score: z.number().min(1).max(100).default(10),
});

// Test Validation Schemas
export const roundProblemSchema = z.object({
  problemId: z.string(),
  difficulty: z.nativeEnum(DifficultyLevel),
});

export const roundSchema = z.object({
  roundNumber: z.number().min(1).max(3),
  problems: z
    .array(roundProblemSchema)
    .length(3, 'Each round must have exactly 3 problems'),
  duration: z.number().min(5).max(180),
});

export const testSchema = z.object({
  title: z
    .string()
    .min(5, 'Title must be at least 5 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  rounds: z
    .array(roundSchema)
    .length(3, 'Test must have exactly 3 rounds'),
  totalDuration: z.number().min(15),
  isActive: z.boolean().default(true),
});

// Submission Validation Schemas
export const codeExecutionSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  language: z.nativeEnum(ProgrammingLanguage),
  input: z.string().optional().default(''),
});

export const submissionSchema = z.object({
  problemId: z.string(),
  testAttemptId: z.string(),
  roundNumber: z.number().min(1).max(3),
  code: z.string().min(1, 'Code is required'),
  language: z.nativeEnum(ProgrammingLanguage),
});

// Validation Helper Functions
export function validateEmail(email: string): boolean {
  return z.string().email().safeParse(email).success;
}

export function validatePassword(password: string): boolean {
  return password.length >= 6;
}

export function validateObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

// Safe parse with error formatting
export function safeParseWithErrors<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string> } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: Record<string, string> = {};
  result.error.issues.forEach((error) => {
    const path = error.path.join('.');
    errors[path] = error.message;
  });

  return { success: false, errors };
}

// Type exports for form validation
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProblemInput = z.infer<typeof problemSchema>;
export type TestInput = z.infer<typeof testSchema>;
export type CodeExecutionInput = z.infer<typeof codeExecutionSchema>;
export type SubmissionInput = z.infer<typeof submissionSchema>;