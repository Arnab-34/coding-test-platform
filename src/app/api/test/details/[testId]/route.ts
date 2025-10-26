// src/app/api/test/details/[testId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Test from '@/lib/db/models/Test';
import { requireAuth } from '@/lib/auth/middleware';
import { ERROR_MESSAGES } from '@/lib/utils/constants';

export async function GET(
  request: NextRequest,
  { params }: { params: { testId: string } }
) {
  try {
    const auth = await requireAuth(request);
    if (auth.response) return auth.response;

    await connectDB();

    const test = await Test.findById(params.testId).populate({
      path: 'rounds.problems.problemId',
      select: 'title difficulty score',
    });

    if (!test) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.TEST_NOT_FOUND },
        { status: 404 }
      );
    }

    return NextResponse.json({
      test: {
        _id: test._id,
        title: test.title,
        description: test.description,
        rounds: test.rounds,
        totalDuration: test.totalDuration,
        isActive: test.isActive,
      },
    });
  } catch (error: any) {
    console.error('Get test details error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch test details' },
      { status: 500 }
    );
  }
}