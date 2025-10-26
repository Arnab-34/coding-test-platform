// src/app/api/admin/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/db/models/User';
import TestAttempt from '@/lib/db/models/TestAttempt';
import { requireAdmin } from '@/lib/auth/middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (auth.response) return auth.response;

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    // Build query
    const query: any = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    // Fetch users with pagination
    const skip = (page - 1) * limit;
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    // Get test attempt statistics for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const attempts = await TestAttempt.find({ userId: user._id });
        const completed = attempts.filter((a) => a.status === 'completed').length;
        const inProgress = attempts.filter((a) => a.status === 'in_progress').length;
        const avgScore = attempts.length > 0
          ? attempts.reduce((sum, a) => sum + (a.totalScore / a.maxScore) * 100, 0) / attempts.length
          : 0;

        return {
          ...user.toObject(),
          stats: {
            totalTests: attempts.length,
            completedTests: completed,
            inProgressTests: inProgress,
            averageScore: avgScore.toFixed(2),
          },
        };
      })
    );

    return NextResponse.json({
      users: usersWithStats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Fetch users error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}