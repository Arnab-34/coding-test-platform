// src/app/api/test/start/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Test from '@/lib/db/models/Test';
import TestAttempt from '@/lib/db/models/TestAttempt';
import Problem from '@/lib/db/models/Problem';
import { requireAuth } from '@/lib/auth/middleware';
import { TestStatus } from '@/lib/types/test.types';
import { SUCCESS_MESSAGES, ERROR_MESSAGES } from '@/lib/utils/constants';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth.response) return auth.response;

    await connectDB();

    const body = await request.json();
    const { testId } = body;

    if (!testId) {
      return NextResponse.json(
        { error: 'Test ID is required' },
        { status: 400 }
      );
    }

    // Find the test
    const test = await Test.findById(testId);
    if (!test) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.TEST_NOT_FOUND },
        { status: 404 }
      );
    }

    if (!test.isActive) {
      return NextResponse.json(
        { error: 'This test is not active' },
        { status: 400 }
      );
    }

    // Check if user already has an active attempt
    const existingAttempt = await TestAttempt.findOne({
      userId: auth.user!.userId,
      testId,
      status: { $in: [TestStatus.NOT_STARTED, TestStatus.IN_PROGRESS] },
    });

    if (existingAttempt) {
      return NextResponse.json(
        { error: 'You already have an active attempt for this test' },
        { status: 400 }
      );
    }

    // Calculate max score
    const problemIds = test.rounds.flatMap((round) =>
      round.problems.map((p) => p.problemId)
    );
    const problems = await Problem.find({ _id: { $in: problemIds } });
    const maxScore = problems.reduce((sum, p) => sum + p.score, 0);

    // Initialize round scores
    const roundScores = test.rounds.map((round, index) => {
      const roundProblems = problems.filter((p) =>
        round.problems.some((rp) => rp.problemId.toString() === p._id.toString())
      );
      const roundMaxScore = roundProblems.reduce((sum, p) => sum + p.score, 0);

      return {
        roundNumber: index + 1,
        score: 0,
        maxScore: roundMaxScore,
      };
    });

    // Create test attempt
    const testAttempt = await TestAttempt.create({
      userId: auth.user!.userId,
      testId,
      status: TestStatus.IN_PROGRESS,
      currentRound: 1,
      startTime: new Date(),
      totalScore: 0,
      maxScore,
      roundScores,
      submissions: [],
    });

    return NextResponse.json(
      {
        message: SUCCESS_MESSAGES.TEST_STARTED,
        testAttempt: {
          _id: testAttempt._id,
          testId: testAttempt.testId,
          status: testAttempt.status,
          currentRound: testAttempt.currentRound,
          startTime: testAttempt.startTime,
          totalScore: testAttempt.totalScore,
          maxScore: testAttempt.maxScore,
          roundScores: testAttempt.roundScores,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Start test error:', error);
    return NextResponse.json(
      { error: 'Failed to start test' },
      { status: 500 }
    );
  }
}