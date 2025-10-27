// src/app/api/problems/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Problem from '@/lib/db/models/Problem';
import { verifySession } from '@/lib/auth/session';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify user is authenticated
    const session = await verifySession();
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const problemId = params.id;

    // Fetch problem
    const problem = await Problem.findById(problemId)
      .select('-createdBy -updatedAt -__v')
      .lean();

    if (!problem) {
      return NextResponse.json(
        { error: 'Problem not found' },
        { status: 404 }
      );
    }

    // Separate visible and hidden test cases
    const visibleTestCases = problem.testCases?.filter((tc: any) => !tc.isHidden) || [];

    // Transform problem response
    const problemResponse = {
      _id: problem._id.toString(),
      title: problem.title,
      description: problem.description,
      difficulty: problem.difficulty,
      examples: problem.examples || [],
      visibleTestCases,
      constraints: problem.constraints,
      tags: problem.tags || [],
      score: problem.score,
      createdAt: problem.createdAt,
      totalTestCases: problem.testCases?.length || 0,
    };

    return NextResponse.json({
      success: true,
      problem: problemResponse,
    });
  } catch (error: any) {
    console.error('Error fetching problem:', error);
    return NextResponse.json(
      { error: 'Failed to fetch problem' },
      { status: 500 }
    );
  }
}