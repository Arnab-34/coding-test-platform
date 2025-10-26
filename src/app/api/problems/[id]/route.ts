// src/app/api/problems/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Problem from '@/lib/db/models/Problem';
import { requireAuth } from '@/lib/auth/middleware';
import { ERROR_MESSAGES } from '@/lib/utils/constants';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAuth(request);
    if (auth.response) return auth.response;

    await connectDB();

    const problem = await Problem.findById(params.id);

    if (!problem) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.PROBLEM_NOT_FOUND },
        { status: 404 }
      );
    }

    // Format problem for user (hide hidden test cases)
    const problemObj = problem.toObject();
    const formattedProblem = {
      _id: problemObj._id,
      title: problemObj.title,
      description: problemObj.description,
      difficulty: problemObj.difficulty,
      examples: problemObj.examples,
      constraints: problemObj.constraints,
      tags: problemObj.tags,
      score: problemObj.score,
      visibleTestCases: problem.testCases.filter((tc) => !tc.isHidden),
    };

    return NextResponse.json({ problem: formattedProblem });
  } catch (error: any) {
    console.error('Fetch problem error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch problem' },
      { status: 500 }
    );
  }
}