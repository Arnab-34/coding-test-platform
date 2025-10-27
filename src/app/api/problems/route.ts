// src/app/api/problems/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Problem from '@/lib/db/models/Problem';
import { verifySession } from '@/lib/auth/session';

export async function GET(request: NextRequest) {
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

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const difficulty = searchParams.get('difficulty');
    const tags = searchParams.get('tags');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build query
    const query: any = {};
    
    if (difficulty) {
      query.difficulty = difficulty;
    }
    
    if (tags) {
      query.tags = { $in: tags.split(',') };
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Fetch problems
    const problems = await Problem.find(query)
      .select('title description difficulty score tags createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Get total count for pagination
    const total = await Problem.countDocuments(query);

    // Transform problems to include solved count (mock for now)
    const transformedProblems = problems.map((problem) => ({
      _id: problem._id.toString(),
      title: problem.title,
      description: problem.description,
      difficulty: problem.difficulty,
      score: problem.score,
      tags: problem.tags || [],
      createdAt: problem.createdAt,
      solvedCount: Math.floor(Math.random() * 1000) + 100, // Mock data
    }));

    return NextResponse.json({
      success: true,
      problems: transformedProblems,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Error fetching problems:', error);
    return NextResponse.json(
      { error: 'Failed to fetch problems' },
      { status: 500 }
    );
  }
}