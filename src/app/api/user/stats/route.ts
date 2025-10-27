// src/app/api/user/stats/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Submission from '@/lib/db/models/Submission';
import TestAttempt from '@/lib/db/models/TestAttempt';
import { verifySession } from '@/lib/auth/session';
import { SubmissionStatus, TestStatus } from '@/lib/types/test.types';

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

    const userId = session.userId;

    // Get accepted submissions (unique problems solved)
    const acceptedSubmissions = await Submission.find({
      userId,
      status: SubmissionStatus.ACCEPTED,
    })
      .distinct('problemId')
      .lean();

    const problemsSolved = acceptedSubmissions.length;

    // Get all submissions for this user
    const allSubmissions = await Submission.find({ userId }).lean();
    const totalSubmissions = allSubmissions.length;

    // Get test attempts
    const testAttempts = await TestAttempt.find({ userId }).lean();
    const totalTests = testAttempts.length;
    const completedTests = testAttempts.filter(
      (t) => t.status === TestStatus.COMPLETED
    ).length;

    // Calculate average score
    const completedTestsWithScore = testAttempts.filter(
      (t) => t.status === TestStatus.COMPLETED && t.maxScore > 0
    );
    
    const avgScore =
      completedTestsWithScore.length > 0
        ? completedTestsWithScore.reduce(
            (sum, t) => sum + (t.totalScore / t.maxScore) * 100,
            0
          ) / completedTestsWithScore.length
        : 0;

    // Calculate total score
    const totalScore = allSubmissions.reduce((sum, s) => sum + s.score, 0);

    // Calculate streak (mock for now - you can implement actual streak logic)
    const streak = 0;

    // Get recent activity (last 10 submissions)
    const recentActivity = await Submission.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('problemId', 'title difficulty')
      .lean();

    const recentActivityFormatted = recentActivity.map((sub: any) => ({
      _id: sub._id.toString(),
      problemTitle: sub.problemId?.title || 'Unknown',
      difficulty: sub.problemId?.difficulty || 'unknown',
      status: sub.status,
      score: sub.score,
      maxScore: sub.maxScore,
      language: sub.language,
      submittedAt: sub.submittedAt,
    }));

    return NextResponse.json({
      success: true,
      stats: {
        problemsSolved,
        totalSubmissions,
        totalTests,
        completedTests,
        avgScore: Math.round(avgScore * 10) / 10,
        totalScore,
        streak,
      },
      recentActivity: recentActivityFormatted,
    });
  } catch (error: any) {
    console.error('Error fetching user stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user statistics' },
      { status: 500 }
    );
  }
}