// src/app/api/problems/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Problem from '@/lib/db/models/Problem';
import { requireAuth } from '@/lib/auth/middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if (auth.response) return auth.response;

    await connectDB();

    const { searchParams } = new URL(request.url);
    const difficulty = searchParams.get('difficulty');
    const tag = searchParams.get('tag');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build query
    const query: any = {};
    if (difficulty) query.difficulty = difficulty;
    if (tag) query.tags = tag;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Fetch problems with pagination
    const skip = (page - 1) * limit;
    const problems = await Problem.find(query)
      .select('-testCases') // Don't send hidden test cases to users
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Problem.countDocuments(query);

    // Format problems (hide hidden test cases)
    const formattedProblems = problems.map((problem) => {
      const problemObj = problem.toObject();
      return {
        ...problemObj,
        testCases: undefined, // Remove test cases completely
        visibleTestCases: problem.testCases.filter((tc) => !tc.isHidden),
      };
    });

    return NextResponse.json({
      problems: formattedProblems,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Fetch problems error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch problems' },
      { status: 500 }
    );
  }
}