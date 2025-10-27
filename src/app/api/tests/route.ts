// src/app/api/tests/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Test from '@/lib/db/models/Test';
import { requireAuth } from '@/lib/auth/middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth.response) return auth.response;

    await connectDB();

    // Fetch all active tests
    const tests = await Test.find({ isActive: true })
      .sort({ createdAt: -1 })
      .select('title description rounds totalDuration isActive')
      .lean();

    // Calculate total problems for each test
    const testsWithDetails = tests.map((test) => ({
      ...test,
      totalProblems: test.rounds.reduce(
        (sum, round) => sum + round.problems.length,
        0
      ),
      roundsCount: test.rounds.length,
    }));

    return NextResponse.json({
      tests: testsWithDetails,
      count: testsWithDetails.length,
    });
  } catch (error) {
    console.error('Fetch tests error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tests' },
      { status: 500 }
    );
  }
}
