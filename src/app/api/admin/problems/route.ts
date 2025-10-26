// src/app/api/admin/problems/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Problem from '@/lib/db/models/Problem';
import { requireAdmin } from '@/lib/auth/middleware';
import { problemSchema } from '@/lib/utils/validation';
import { SUCCESS_MESSAGES } from '@/lib/utils/constants';

// GET - Fetch all problems (with filters)
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (auth.response) return auth.response;

    await connectDB();

    const { searchParams } = new URL(request.url);
    const difficulty = searchParams.get('difficulty');
    const tag = searchParams.get('tag');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build query
    const query: any = {};
    if (difficulty) query.difficulty = difficulty;
    if (tag) query.tags = tag;

    // Fetch problems with pagination
    const skip = (page - 1) * limit;
    const problems = await Problem.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email');

    const total = await Problem.countDocuments(query);

    return NextResponse.json({
      problems,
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

// POST - Create new problem
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (auth.response) return auth.response;

    await connectDB();

    const body = await request.json();

    // Validate input
    const validation = problemSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.errors },
        { status: 400 }
      );
    }

    // Create problem
    const problem = await Problem.create({
      ...validation.data,
      createdBy: auth.user!.userId,
    });

    return NextResponse.json(
      {
        message: SUCCESS_MESSAGES.PROBLEM_CREATED,
        problem,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create problem error:', error);
    return NextResponse.json(
      { error: 'Failed to create problem' },
      { status: 500 }
    );
  }
}