// src/app/api/test/status/[testId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import TestAttempt from '@/lib/db/models/TestAttempt';
import Test from '@/lib/db/models/Test';
import Submission from '@/lib/db/models/Submission';
import { requireAuth } from '@/lib/auth/middleware';
import { calculateTimeRemaining } from '@/lib/utils/formatters';

export async function GET(
  request: NextRequest,
  { params }: { params: { testId: string } }
) {
  try {
    const auth = await requireAuth(request);
    if (auth.response) return auth.response;

    await connectDB();

    // Find test attempt
    const testAttempt = await TestAttempt.findOne({
      userId: auth.user!.userId,
      testId: params.testId,
    })
      .sort({ createdAt: -1 })
      .populate('testId');

    if (!testAttempt) {
      return NextResponse.json(
        { error: 'Test attempt not found' },
        { status: 404 }
      );
    }

    // Get test details
    const test = await Test.findById(params.testId).populate({
      path: 'rounds.problems.problemId',
      model: 'Problem',
    });

    if (!test) {
      return NextResponse.json({ error: 'Test not found' }, { status: 404 });
    }

    // Calculate time remaining
    const timeRemaining = calculateTimeRemaining(
      testAttempt.startTime,
      test.totalDuration
    );

    // Get submissions for this attempt
    const submissions = await Submission.find({
      testAttemptId: testAttempt._id,
    })
      .sort({ createdAt: -1 })
      .populate('problemId', 'title difficulty');

    return NextResponse.json({
      testAttempt: {
        _id: testAttempt._id,
        userId: testAttempt.userId,
        testId: testAttempt.testId,
        status: testAttempt.status,
        currentRound: testAttempt.currentRound,
        startTime: testAttempt.startTime,
        endTime: testAttempt.endTime,
        totalScore: testAttempt.totalScore,
        maxScore: testAttempt.maxScore,
        roundScores: testAttempt.roundScores,
        timeRemaining,
      },
      test: {
        _id: test._id,
        title: test.title,
        description: test.description,
        rounds: test.rounds,
        totalDuration: test.totalDuration,
      },
      submissions,
    });
  } catch (error: any) {
    console.error('Get test status error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch test status' },
      { status: 500 }
    );
  }
}