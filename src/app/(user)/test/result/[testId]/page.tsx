// src/app/(user)/test/result/[testId]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTest } from '@/hooks/useTest';
import { CheckCircle, XCircle, Clock, Award, Home } from 'lucide-react';
import { formatScore, formatDateTime, formatDuration } from '@/lib/utils/formatters';

export default function TestResultPage() {
  const params = useParams();
  const router = useRouter();
  const testId = params.testId as string;
  const { testAttempt, testDetails, fetchTestStatus } = useTest();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (testId) {
      fetchTestStatus(testId).finally(() => setIsLoading(false));
    }
  }, [testId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!testAttempt) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Test attempt not found</p>
          <Link
            href="/dashboard"
            className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const scorePercentage = (testAttempt.totalScore / testAttempt.maxScore) * 100;
  const isPassed = scorePercentage >= 50;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Result Header */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8 text-center mb-8">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
            isPassed ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {isPassed ? (
              <CheckCircle className="w-12 h-12 text-green-600" />
            ) : (
              <XCircle className="w-12 h-12 text-red-600" />
            )}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {testAttempt.status === 'timeout' ? 'Time Over!' : 'Test Completed!'}
          </h1>
          <p className="text-lg text-gray-600">
            {testDetails?.title}
          </p>
        </div>

        {/* Score Card */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8 mb-8">
          <div className="flex items-center justify-center mb-6">
            <Award className="w-8 h-8 text-yellow-500 mr-3" />
            <h2 className="text-2xl font-bold text-gray-900">Your Score</h2>
          </div>
          <div className="text-center">
            <div className="text-6xl font-bold text-blue-600 mb-2">
              {formatScore(testAttempt.totalScore, testAttempt.maxScore)}
            </div>
            <p className="text-xl text-gray-600">
              {testAttempt.totalScore} / {testAttempt.maxScore} points
            </p>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className={`h-4 rounded-full ${
                  isPassed ? 'bg-green-500' : 'bg-red-500'
                }`}
                style={{ width: `${scorePercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Round Breakdown */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Round Breakdown</h2>
          <div className="space-y-4">
            {testAttempt.roundScores?.map((round) => (
              <div
                key={round.roundNumber}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold mr-4">
                    {round.roundNumber}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Round {round.roundNumber}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {round.completedAt ? formatDateTime(round.completedAt) : 'Not completed'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">
                    {round.score}/{round.maxScore}
                  </div>
                  <div className="text-sm text-gray-600">
                    {formatScore(round.score, round.maxScore)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Test Info */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Test Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center">
              <Clock className="w-6 h-6 text-gray-400 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Started At</p>
                <p className="font-semibold text-gray-900">
                  {formatDateTime(testAttempt.startTime)}
                </p>
              </div>
            </div>
            <div className="flex items-center">
              <Clock className="w-6 h-6 text-gray-400 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Ended At</p>
                <p className="font-semibold text-gray-900">
                  {testAttempt.endTime ? formatDateTime(testAttempt.endTime) : 'N/A'}
                </p>
              </div>
            </div>
            <div className="flex items-center">
              <Clock className="w-6 h-6 text-gray-400 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Duration</p>
                <p className="font-semibold text-gray-900">
                  {testDetails?.totalDuration} minutes
                </p>
              </div>
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-6 h-6 text-gray-400 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="font-semibold text-gray-900 capitalize">
                  {testAttempt.status.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-center space-x-4">
          <Link
            href="/dashboard"
            className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
          >
            <Home className="w-5 h-5 mr-2" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}