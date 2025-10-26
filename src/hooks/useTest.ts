// src/hooks/useTest.ts
'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ITestAttemptResponse } from '@/lib/types/test.types';
import { API_ROUTES, ERROR_MESSAGES } from '@/lib/utils/constants';

interface TestDetails {
  _id: string;
  title: string;
  description: string;
  rounds: Array<{
    roundNumber: number;
    problems: Array<{
      problemId: string;
      difficulty: string;
    }>;
    duration: number;
  }>;
  totalDuration: number;
}

interface UseTestReturn {
  testAttempt: ITestAttemptResponse | null;
  testDetails: TestDetails | null;
  isLoading: boolean;
  startTest: (testId: string) => Promise<void>;
  submitTest: (testAttemptId: string, forceSubmit?: boolean) => Promise<void>;
  fetchTestStatus: (testId: string) => Promise<void>;
  checkExpiry: (testAttemptId: string) => Promise<boolean>;
  autoSubmitOnExpiry: (testAttemptId: string) => void;
  stopAutoSubmit: () => void;
}

export function useTest(): UseTestReturn {
  const [testAttempt, setTestAttempt] = useState<ITestAttemptResponse | null>(null);
  const [testDetails, setTestDetails] = useState<TestDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const expiryCheckInterval = useRef<NodeJS.Timeout | null>(null);

  // Start a test
  const startTest = useCallback(
    async (testId: string) => {
      try {
        setIsLoading(true);
        const response = await axios.post(API_ROUTES.TEST.START, { testId });

        setTestAttempt(response.data.testAttempt);
        toast.success(response.data.message);

        // Redirect to test page
        router.push(`/test/${testId}/round/1`);
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || ERROR_MESSAGES.SERVER_ERROR;
        toast.error(errorMessage);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  // Submit test
  const submitTest = useCallback(
    async (testAttemptId: string, forceSubmit: boolean = false) => {
      try {
        setIsLoading(true);
        const response = await axios.post(API_ROUTES.TEST.SUBMIT, {
          testAttemptId,
          forceSubmit,
        });

        setTestAttempt(response.data.testAttempt);

        if (response.data.isTimeout) {
          toast.error('Time over! Test has been automatically submitted.');
        } else {
          toast.success(response.data.message);
        }

        // Redirect to results page
        const testId = testAttempt?.testId || response.data.testAttempt.testId;
        router.push(`/test/result/${testId}`);
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || ERROR_MESSAGES.SERVER_ERROR;
        toast.error(errorMessage);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [router, testAttempt]
  );

  // Fetch test status
  const fetchTestStatus = useCallback(async (testId: string) => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_ROUTES.TEST.STATUS}/${testId}`);

      setTestAttempt(response.data.testAttempt);
      setTestDetails(response.data.test);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || ERROR_MESSAGES.TEST_NOT_FOUND;
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Check if test has expired
  const checkExpiry = useCallback(async (testAttemptId: string): Promise<boolean> => {
    try {
      const response = await axios.get(
        `${API_ROUTES.TEST.SUBMIT}?testAttemptId=${testAttemptId}`
      );
      return response.data.isExpired;
    } catch (error) {
      console.error('Failed to check test expiry:', error);
      return false;
    }
  }, []);

  // Auto-submit on expiry (polling)
  const autoSubmitOnExpiry = useCallback(
    (testAttemptId: string) => {
      // Clear existing interval
      if (expiryCheckInterval.current) {
        clearInterval(expiryCheckInterval.current);
      }

      // Check every 10 seconds
      expiryCheckInterval.current = setInterval(async () => {
        const isExpired = await checkExpiry(testAttemptId);

        if (isExpired) {
          // Stop checking
          if (expiryCheckInterval.current) {
            clearInterval(expiryCheckInterval.current);
            expiryCheckInterval.current = null;
          }

          // Auto-submit
          try {
            await submitTest(testAttemptId, true);
          } catch (error) {
            console.error('Auto-submit failed:', error);
          }
        }
      }, 10000); // Check every 10 seconds
    },
    [checkExpiry, submitTest]
  );

  // Stop auto-submit checking
  const stopAutoSubmit = useCallback(() => {
    if (expiryCheckInterval.current) {
      clearInterval(expiryCheckInterval.current);
      expiryCheckInterval.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAutoSubmit();
    };
  }, [stopAutoSubmit]);

  return {
    testAttempt,
    testDetails,
    isLoading,
    startTest,
    submitTest,
    fetchTestStatus,
    checkExpiry,
    autoSubmitOnExpiry,
    stopAutoSubmit,
  };
}