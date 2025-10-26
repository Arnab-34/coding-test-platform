// src/app/api/code/submit/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Problem from '@/lib/db/models/Problem';
import Submission from '@/lib/db/models/Submission';
import TestAttempt from '@/lib/db/models/TestAttempt';
import { requireAuth } from '@/lib/auth/middleware';
import { judge0Client } from '@/lib/judge0/client';
import { JUDGE0_STATUS } from '@/lib/judge0/languageConfig';
import { submissionSchema } from '@/lib/utils/validation';
import { SubmissionStatus, TestStatus } from '@/lib/types/test.types';
import { ITestCaseResult } from '@/lib/types/submission.types';
import { SUCCESS_MESSAGES, ERROR_MESSAGES } from '@/lib/utils/constants';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth.response) return auth.response;

    await connectDB();

    const body = await request.json();

    // Validate input
    const validation = submissionSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { problemId, testAttemptId, roundNumber, code, language } = validation.data;

    // Verify test attempt
    const testAttempt = await TestAttempt.findById(testAttemptId);
    if (!testAttempt) {
      return NextResponse.json(
        { error: 'Test attempt not found' },
        { status: 404 }
      );
    }

    // Verify ownership
    if (testAttempt.userId.toString() !== auth.user!.userId) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.UNAUTHORIZED },
        { status: 403 }
      );
    }

    // Check if test is still active
    if (testAttempt.status !== TestStatus.IN_PROGRESS) {
      return NextResponse.json(
        { error: 'Test is not active' },
        { status: 400 }
      );
    }

    // Get problem with test cases
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.PROBLEM_NOT_FOUND },
        { status: 404 }
      );
    }

    // Submit code to Judge0 for all test cases
    const testCases = problem.testCases.map((tc) => ({
      input: tc.input,
      expectedOutput: tc.expectedOutput,
    }));

    const tokens = await judge0Client.submitBatch(
      code,
      language,
      testCases,
      problem.constraints.timeLimit / 1000, // Convert to seconds
      problem.constraints.memoryLimit * 1024 // Convert to KB
    );

    // Wait for all results (with polling)
    await new Promise((resolve) => setTimeout(resolve, 2000)); // Initial delay
    const results = await judge0Client.getBatchResults(tokens);

    // Process test case results
    const testCaseResults: ITestCaseResult[] = results.map((result, index) => {
      const testCase = testCases[index];
      const actualOutput = (result.stdout || '').trim();
      const expectedOutput = testCase.expectedOutput.trim();
      const passed =
        result.status.id === JUDGE0_STATUS.ACCEPTED &&
        actualOutput === expectedOutput;

      return {
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: actualOutput || result.stderr || '',
        passed,
        executionTime: parseFloat(result.time || '0') * 1000, // Convert to ms
        memory: result.memory || 0,
        error: result.stderr || result.message || undefined,
      };
    });

    // Calculate score
    const passedCount = testCaseResults.filter((r) => r.passed).length;
    const score = Math.round((passedCount / testCaseResults.length) * problem.score);

    // Determine submission status
    let status = SubmissionStatus.ACCEPTED;
    if (passedCount === 0) {
      const firstResult = results[0];
      if (firstResult.status.id === JUDGE0_STATUS.COMPILATION_ERROR) {
        status = SubmissionStatus.COMPILATION_ERROR;
      } else if (firstResult.status.id === JUDGE0_STATUS.TIME_LIMIT_EXCEEDED) {
        status = SubmissionStatus.TIME_LIMIT_EXCEEDED;
      } else if (
        firstResult.status.id >= JUDGE0_STATUS.RUNTIME_ERROR_SIGSEGV &&
        firstResult.status.id <= JUDGE0_STATUS.RUNTIME_ERROR_OTHER
      ) {
        status = SubmissionStatus.RUNTIME_ERROR;
      } else {
        status = SubmissionStatus.WRONG_ANSWER;
      }
    } else if (passedCount < testCaseResults.length) {
      status = SubmissionStatus.WRONG_ANSWER;
    }

    // Calculate average execution time and memory
    const avgExecutionTime =
      testCaseResults.reduce((sum, r) => sum + r.executionTime, 0) /
      testCaseResults.length;
    const avgMemory =
      testCaseResults.reduce((sum, r) => sum + r.memory, 0) / testCaseResults.length;

    // Create submission
    const submission = await Submission.create({
      userId: auth.user!.userId,
      problemId,
      testAttemptId,
      roundNumber,
      code,
      language,
      status,
      score,
      maxScore: problem.score,
      executionTime: avgExecutionTime,
      memory: avgMemory,
      testCaseResults,
      error: status !== SubmissionStatus.ACCEPTED ? testCaseResults[0].error : undefined,
    });

    // Update test attempt
    testAttempt.submissions.push(submission._id as any);

    // Update round score (keep best score for this problem)
    const roundIndex = roundNumber - 1;
    if (!testAttempt.roundScores[roundIndex]) {
      testAttempt.roundScores[roundIndex] = {
        roundNumber,
        score: 0,
        maxScore: 0,
      };
    }

    // Find existing submissions for this problem in this round
    const existingSubmissions = await Submission.find({
      testAttemptId,
      problemId,
      roundNumber,
    });

    // Get best score for this problem
    const bestScore = Math.max(
      score,
      ...existingSubmissions.map((s) => s.score)
    );

    // Update round score (simplified - you may need more complex logic)
    testAttempt.roundScores[roundIndex].score += score;

    // Update total score
    testAttempt.totalScore = testAttempt.roundScores.reduce(
      (sum, rs) => sum + rs.score,
      0
    );

    await testAttempt.save();

    return NextResponse.json({
      message: SUCCESS_MESSAGES.SUBMISSION_SUCCESS,
      submission: {
        _id: submission._id,
        status: submission.status,
        score: submission.score,
        maxScore: submission.maxScore,
        executionTime: submission.executionTime,
        memory: submission.memory,
        testCaseResults: submission.testCaseResults,
        passedTests: passedCount,
        totalTests: testCaseResults.length,
      },
    });
  } catch (error: any) {
    console.error('Submit code error:', error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.SUBMISSION_FAILED },
      { status: 500 }
    );
  }
}