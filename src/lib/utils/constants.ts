// src/lib/utils/constants.ts
import { DifficultyLevel } from '@/lib/types/problem.types';
import { SubmissionStatus } from '@/lib/types/test.types';

export const APP_NAME = 'CodeTest Platform';
export const APP_DESCRIPTION = 'Online Coding Test Platform';

// Test Configuration
export const TEST_CONFIG = {
  ROUNDS: 3,
  PROBLEMS_PER_ROUND: 3,
  DEFAULT_ROUND_DURATION: 30, // minutes
  MIN_ROUND_DURATION: 5,
  MAX_ROUND_DURATION: 180,
  DEFAULT_TOTAL_DURATION: 90, // minutes
};

// Problem Configuration
export const PROBLEM_CONFIG = {
  DEFAULT_TIME_LIMIT: 2000, // milliseconds
  DEFAULT_MEMORY_LIMIT: 256, // MB
  MIN_SCORE: 1,
  MAX_SCORE: 100,
};

// Difficulty Colors
export const DIFFICULTY_COLORS: Record<DifficultyLevel, string> = {
  [DifficultyLevel.EASY]: 'text-green-600 bg-green-50',
  [DifficultyLevel.MEDIUM]: 'text-yellow-600 bg-yellow-50',
  [DifficultyLevel.HARD]: 'text-red-600 bg-red-50',
};

// Difficulty Scores
export const DIFFICULTY_SCORES: Record<DifficultyLevel, number> = {
  [DifficultyLevel.EASY]: 10,
  [DifficultyLevel.MEDIUM]: 20,
  [DifficultyLevel.HARD]: 30,
};

// Submission Status Colors
export const STATUS_COLORS: Record<SubmissionStatus, string> = {
  [SubmissionStatus.PENDING]: 'text-gray-600 bg-gray-50',
  [SubmissionStatus.ACCEPTED]: 'text-green-600 bg-green-50',
  [SubmissionStatus.WRONG_ANSWER]: 'text-red-600 bg-red-50',
  [SubmissionStatus.TIME_LIMIT_EXCEEDED]: 'text-orange-600 bg-orange-50',
  [SubmissionStatus.RUNTIME_ERROR]: 'text-purple-600 bg-purple-50',
  [SubmissionStatus.COMPILATION_ERROR]: 'text-pink-600 bg-pink-50',
};

// Submission Status Labels
export const STATUS_LABELS: Record<SubmissionStatus, string> = {
  [SubmissionStatus.PENDING]: 'Pending',
  [SubmissionStatus.ACCEPTED]: 'Accepted',
  [SubmissionStatus.WRONG_ANSWER]: 'Wrong Answer',
  [SubmissionStatus.TIME_LIMIT_EXCEEDED]: 'Time Limit Exceeded',
  [SubmissionStatus.RUNTIME_ERROR]: 'Runtime Error',
  [SubmissionStatus.COMPILATION_ERROR]: 'Compilation Error',
};

// Code Editor Configuration
export const EDITOR_CONFIG = {
  THEME: 'vs-dark',
  FONT_SIZE: 14,
  TAB_SIZE: 4,
  MINIMAP_ENABLED: true,
  LINE_NUMBERS: 'on' as const,
  AUTO_CLOSING_BRACKETS: 'always' as const,
  WORD_WRAP: 'on' as const,
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
};

// API Routes
export const API_ROUTES = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
  },
  ADMIN: {
    PROBLEMS: '/api/admin/problems',
    USERS: '/api/admin/users',
    DASHBOARD: '/api/admin/dashboard',
  },
  TEST: {
    START: '/api/test/start',
    SUBMIT: '/api/test/submit',
    STATUS: '/api/test/status',
  },
  CODE: {
    EXECUTE: '/api/code/execute',
    SUBMIT: '/api/code/submit',
  },
  PROBLEMS: '/api/problems',
};

// Time formats
export const TIME_FORMAT = {
  DATE: 'MMM dd, yyyy',
  DATETIME: 'MMM dd, yyyy HH:mm',
  TIME: 'HH:mm:ss',
};

// Error Messages
export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'You are not authorized to perform this action',
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_EXISTS: 'User with this email already exists',
  SERVER_ERROR: 'An unexpected error occurred. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  TEST_EXPIRED: 'Test time has expired',
  TEST_NOT_FOUND: 'Test not found',
  PROBLEM_NOT_FOUND: 'Problem not found',
  SUBMISSION_FAILED: 'Failed to submit code',
  CODE_EXECUTION_FAILED: 'Failed to execute code',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  REGISTER_SUCCESS: 'Registration successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PROBLEM_CREATED: 'Problem created successfully',
  PROBLEM_UPDATED: 'Problem updated successfully',
  PROBLEM_DELETED: 'Problem deleted successfully',
  TEST_STARTED: 'Test started successfully',
  SUBMISSION_SUCCESS: 'Code submitted successfully',
};