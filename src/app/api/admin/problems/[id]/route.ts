// src/app/api/admin/problems/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Problem from '@/lib/db/models/Problem';
import { requireAdmin } from '@/lib/auth/middleware';
import { problemSchema } from '@/lib/utils/validation';
import { SUCCESS_MESSAGES, ERROR_MESSAGES } from '@/lib/utils/constants';

// GET - Fetch single problem
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin(request);
    if (auth.response) return auth.response;

    await connectDB();

    const problem = await Problem.findById(params.id).populate(
      'createdBy',
      'name email'
    );

    if (!problem) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.PROBLEM_NOT_FOUND },
        { status: 404 }
      );
    }

    return NextResponse.json({ problem });
  } catch (error: any) {
    console.error('Fetch problem error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch problem' },
      { status: 500 }
    );
  }
}

// PUT - Update problem
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin(request);
    if (auth.response) return auth.response;

    await connectDB();

    const body = await request.json();

    // Validate input
    const validation = problemSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.issues },
        { status: 400 }
      );
    }

    const problem = await Problem.findByIdAndUpdate(
      params.id,
      validation.data,
      { new: true, runValidators: true }
    );

    if (!problem) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.PROBLEM_NOT_FOUND },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: SUCCESS_MESSAGES.PROBLEM_UPDATED,
      problem,
    });
  } catch (error: any) {
    console.error('Update problem error:', error);
    return NextResponse.json(
      { error: 'Failed to update problem' },
      { status: 500 }
    );
  }
}

// DELETE - Delete problem
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin(request);
    if (auth.response) return auth.response;

    await connectDB();

    const problem = await Problem.findByIdAndDelete(params.id);

    if (!problem) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.PROBLEM_NOT_FOUND },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: SUCCESS_MESSAGES.PROBLEM_DELETED,
    });
  } catch (error: any) {
    console.error('Delete problem error:', error);
    return NextResponse.json(
      { error: 'Failed to delete problem' },
      { status: 500 }
    );
  }
}