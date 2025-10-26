// src/hooks/useCodeExecution.ts
'use client';

import { useState, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ProgrammingLanguage } from '@/lib/types/submission.types';
import { API_ROUTES, ERROR_MESSAGES } from '@/lib/utils/constants';

interface ExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  time: string;
  memory: number;
  statusId: number;
  status: string;
}

interface SubmissionResult {
  _id: string;
  status: string;
  score: number;
  maxScore: number;
  executionTime: number;
  memory: number;
  passedTests: number;
  totalTests: number;
  testCaseResults: Array<{
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
    executionTime: number;
    memory: number;
    error?: string;
  }>;
}

interface UseCodeExecutionReturn {
  executeCode: (
    code: string,
    language: ProgrammingLanguage,
    input?: string
  ) => Promise<ExecutionResult | null>;
  submitCode: (
    code: string,
    language: ProgrammingLanguage,
    problemId: string,
    testAttemptId: string,
    roundNumber: number
  ) => Promise<SubmissionResult | null>;
  isExecuting: boolean;
  isSubmitting: boolean;
  executionResult: ExecutionResult | null;
  submissionResult: SubmissionResult | null;
  clearResults: () => void;
}

export function useCodeExecution(): UseCodeExecutionReturn {
  const [isExecuting, setIsExecuting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);

  // Execute code with custom input (for testing)
  const executeCode = useCallback(
    async (
      code: string,
      language: ProgrammingLanguage,
      input: string = ''
    ): Promise<ExecutionResult | null> => {
      try {
        setIsExecuting(true);
        setExecutionResult(null);

        const response = await axios.post(API_ROUTES.CODE.EXECUTE, {
          code,
          language,
          input,
        });

        const result: ExecutionResult = response.data;
        setExecutionResult(result);

        if (result.success) {
          toast.success('Code executed successfully');
        } else {
          toast.error('Execution failed');
        }

        return result;
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.error || ERROR_MESSAGES.CODE_EXECUTION_FAILED;
        toast.error(errorMessage);
        return null;
      } finally {
        setIsExecuting(false);
      }
    },
    []
  );

  // Submit code for evaluation
  const submitCode = useCallback(
    async (
      code: string,
      language: ProgrammingLanguage,
      problemId: string,
      testAttemptId: string,
      roundNumber: number
    ): Promise<SubmissionResult | null> => {
      try {
        setIsSubmitting(true);
        setSubmissionResult(null);

        const response = await axios.post(API_ROUTES.CODE.SUBMIT, {
          code,
          language,
          problemId,
          testAttemptId,
          roundNumber,
        });

        const result: SubmissionResult = response.data.submission;
        setSubmissionResult(result);

        // Show success/failure message based on status
        if (result.status === 'accepted') {
          toast.success(
            `All tests passed! Score: ${result.score}/${result.maxScore}`
          );
        } else if (result.status === 'wrong_answer') {
          toast.error(
            `Wrong answer. Passed: ${result.passedTests}/${result.totalTests} tests`
          );
        } else if (result.status === 'compilation_error') {
          toast.error('Compilation error');
        } else if (result.status === 'time_limit_exceeded') {
          toast.error('Time limit exceeded');
        } else if (result.status === 'runtime_error') {
          toast.error('Runtime error');
        } else {
          toast.success(response.data.message);
        }

        return result;
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.error || ERROR_MESSAGES.SUBMISSION_FAILED;
        toast.error(errorMessage);
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  // Clear results
  const clearResults = useCallback(() => {
    setExecutionResult(null);
    setSubmissionResult(null);
  }, []);

  return {
    executeCode,
    submitCode,
    isExecuting,
    isSubmitting,
    executionResult,
    submissionResult,
    clearResults,
  };
}