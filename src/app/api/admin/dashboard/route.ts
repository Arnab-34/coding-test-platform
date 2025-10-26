// src/app/api/admin/dashboard/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/db/models/User';
import Problem from '@/lib/db/models/Problem';
import Test from '@/lib/db/models/Test';
import TestAttempt from '@/lib/db/models/TestAttempt';
import Submission from '@/lib/db/models/Submission';
import { requireAdmin } from '@/lib/auth/middleware';
import { TestStatus } from '@/lib/types/test.types';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (auth.response) return auth.response;

    await connectDB();

    // Get statistics
    const [
      totalUsers,
      totalProblems,
      totalTests,
      totalAttempts,
      completedAttempts,
      activeAttempts,
      recentAttempts,
      problemStats,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Problem.countDocuments(),
      Test.countDocuments(),
      TestAttempt.countDocuments(),
      TestAttempt.countDocuments({ status: TestStatus.COMPLETED }),
      TestAttempt.countDocuments({ status: TestStatus.IN_PROGRESS }),
      TestAttempt.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('userId', 'name email')
        .populate('testId', 'title'),
      Problem.aggregate([
        {
          $group: {
            _id: '$difficulty',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Calculate completion rate
    const completionRate = totalAttempts > 0
      ? ((completedAttempts / totalAttempts) * 100).toFixed(2)
      : 0;

    // Get submission statistics
    const submissionStats = await Submission.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Format problem stats
    const problemStatsByDifficulty = {
      easy: problemStats.find((s) => s._id === 'easy')?.count || 0,
      medium: problemStats.find((s) => s._id === 'medium')?.count || 0,
      hard: problemStats.find((s) => s._id === 'hard')?.count || 0,
    };

    // Format submission stats
    const submissionStatsByStatus = submissionStats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {} as Record<string, number>);

    // Get average scores
    const avgScoreData = await TestAttempt.aggregate([
      { $match: { status: TestStatus.COMPLETED } },
      {
        $group: {
          _id: null,
          avgScore: {
            $avg: {
              $multiply: [{ $divide: ['$totalScore', '$maxScore'] }, 100],
            },
          },
        },
      },
    ]);

    const averageScore = avgScoreData[0]?.avgScore?.toFixed(2) || 0;

    // Recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentActivity = await TestAttempt.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalProblems,
        totalTests,
        totalAttempts,
        completedAttempts,
        activeAttempts,
        completionRate,
        averageScore,
      },
      problemStats: problemStatsByDifficulty,
      submissionStats: submissionStatsByStatus,
      recentAttempts,
      recentActivity,
    });
  } catch (error: any) {
    console.error('Dashboard error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}