// src/app/api/test/submit/route.ts (REWRITTEN)
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import TestAttempt from '@/lib/db/models/TestAttempt';
import Test from '@/lib/db/models/Test';
import { requireAuth } from '@/lib/auth/middleware';
import { TestStatus } from '@/lib/types/test.types';
import { calculateTimeRemaining } from '@/lib/utils/formatters';
import { ERROR_MESSAGES } from '@/lib/utils/constants';

// POST - Submit test (manual or auto on timeout)
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth.response) return auth.response;

    await connectDB();

    const body = await request.json();
    const { testAttemptId, forceSubmit } = body;

    // Validate input
    if (!testAttemptId) {
      return NextResponse.json(
        { error: 'Test attempt ID is required' },
        { status: 400 }
      );
    }

    // Find the test attempt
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

    // Check if already completed
    if (
      testAttempt.status === TestStatus.COMPLETED ||
      testAttempt.status === TestStatus.TIMEOUT
    ) {
      return NextResponse.json(
        { error: 'Test already submitted' },
        { status: 400 }
      );
    }

    // Get test details
    const test = await Test.findById(testAttempt.testId);
    if (!test) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.TEST_NOT_FOUND },
        { status: 404 }
      );
    }

    // Check if time has expired
    const timeRemaining = calculateTimeRemaining(
      testAttempt.startTime,
      test.totalDuration
    );
    const isExpired = timeRemaining === 0;

    // Update test attempt
    testAttempt.status = isExpired || forceSubmit ? TestStatus.TIMEOUT : TestStatus.COMPLETED;
    testAttempt.endTime = new Date();
    
    // Mark current round as completed
    const currentRoundIndex = testAttempt.currentRound - 1;
    if (testAttempt.roundScores[currentRoundIndex]) {
      testAttempt.roundScores[currentRoundIndex].completedAt = new Date();
    }

    await testAttempt.save();

    return NextResponse.json({
      message: isExpired || forceSubmit
        ? 'Time over! Test has been automatically submitted.'
        : 'Test submitted successfully',
      testAttempt: {
        _id: testAttempt._id,
        status: testAttempt.status,
        endTime: testAttempt.endTime,
        totalScore: testAttempt.totalScore,
        maxScore: testAttempt.maxScore,
        roundScores: testAttempt.roundScores,
      },
      isTimeout: isExpired || forceSubmit,
    });
  } catch (error: any) {
    console.error('Submit test error:', error);
    return NextResponse.json(
      { error: 'Failed to submit test' },
      { status: 500 }
    );
  }
}

// GET - Check if test time expired (for auto-submit polling)
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth.response) return auth.response;

    await connectDB();

    const { searchParams } = new URL(request.url);
    const testAttemptId = searchParams.get('testAttemptId');

    if (!testAttemptId) {
      return NextResponse.json(
        { error: 'Test attempt ID is required' },
        { status: 400 }
      );
    }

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

    // Get test details
    const test = await Test.findById(testAttempt.testId);
    if (!test) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.TEST_NOT_FOUND },
        { status: 404 }
      );
    }

    // Calculate time remaining
    const timeRemaining = calculateTimeRemaining(
      testAttempt.startTime,
      test.totalDuration
    );
    const isExpired = timeRemaining === 0;

    // If expired and not already submitted, auto-submit
    if (isExpired && testAttempt.status === TestStatus.IN_PROGRESS) {
      testAttempt.status = TestStatus.TIMEOUT;
      testAttempt.endTime = new Date();
      await testAttempt.save();
    }

    return NextResponse.json({
      isExpired,
      timeRemaining,
      status: testAttempt.status,
      shouldAutoSubmit: isExpired && testAttempt.status === TestStatus.IN_PROGRESS,
    });
  } catch (error: any) {
    console.error('Check test expiry error:', error);
    return NextResponse.json(
      { error: 'Failed to check test status' },
      { status: 500 }
    );
  }
}