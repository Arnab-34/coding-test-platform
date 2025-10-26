// src/app/(user)/test/[testId]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { useTest } from '@/hooks/useTest';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import {
  Clock,
  PlayCircle,
  FileQuestion,
  AlertCircle,
  CheckCircle2,
  Trophy,
  ArrowRight,
} from 'lucide-react';
import { formatDuration } from '@/lib/utils/formatters';

interface TestDetails {
  _id: string;
  title: string;
  description: string;
  rounds: Array<{
    roundNumber: number;
    problems: Array<{
      problemId: string;
      difficulty: string;
    }>;
    duration: number;
  }>;
  totalDuration: number;
  isActive: boolean;
}

export default function TestOverviewPage() {
  const params = useParams();
  const router = useRouter();
  const testId = params.testId as string;
  const { startTest } = useTest();

  const [test, setTest] = useState<TestDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTestDetails();
  }, [testId]);

  const fetchTestDetails = async () => {
    try {
      setIsLoading(true);
      setError(null);
      // You'll need to create this endpoint or modify existing one
      const response = await axios.get(`/api/test/details/${testId}`);
      setTest(response.data.test);
    } catch (err: any) {
      console.error('Failed to fetch test details:', err);
      setError('Failed to load test details. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartTest = async () => {
    try {
      setIsStarting(true);
      await startTest(testId);
      // Redirect is handled by the hook
    } catch (error) {
      console.error('Failed to start test:', error);
      setIsStarting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading test details..." />
      </div>
    );
  }

  if (error || !test) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Test Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            {error || 'The test you are looking for does not exist.'}
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!test.isActive) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Test Not Available
          </h2>
          <p className="text-gray-600 mb-6">
            This test is currently not active. Please contact your administrator.
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const totalProblems = test.rounds.reduce(
    (sum, round) => sum + round.problems.length,
    0
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-full mb-4">
            <Trophy className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            {test.title}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {test.description}
          </p>
        </div>

        {/* Test Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Duration Card */}
          <div className="bg-white rounded-lg shadow-md p-6 text-center border-2 border-blue-100">
            <Clock className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <h3 className="text-sm font-medium text-gray-600 mb-1">
              Total Duration
            </h3>
            <p className="text-3xl font-bold text-gray-900">
              {test.totalDuration}
            </p>
            <p className="text-sm text-gray-500 mt-1">minutes</p>
          </div>

          {/* Rounds Card */}
          <div className="bg-white rounded-lg shadow-md p-6 text-center border-2 border-green-100">
            <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-3" />
            <h3 className="text-sm font-medium text-gray-600 mb-1">Rounds</h3>
            <p className="text-3xl font-bold text-gray-900">{test.rounds.length}</p>
            <p className="text-sm text-gray-500 mt-1">stages</p>
          </div>

          {/* Problems Card */}
          <div className="bg-white rounded-lg shadow-md p-6 text-center border-2 border-purple-100">
            <FileQuestion className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="text-sm font-medium text-gray-600 mb-1">Problems</h3>
            <p className="text-3xl font-bold text-gray-900">{totalProblems}</p>
            <p className="text-sm text-gray-500 mt-1">questions</p>
          </div>
        </div>

        {/* Round Details */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Test Structure
          </h2>
          <div className="space-y-4">
            {test.rounds.map((round, index) => (
              <div
                key={round.roundNumber}
                className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold">
                        {round.roundNumber}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Round {round.roundNumber}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {round.duration} minutes
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">
                      {round.problems.length} Problems
                    </p>
                  </div>
                </div>

                {/* Problem Difficulty Breakdown */}
                <div className="flex items-center space-x-4 pt-4 border-t border-gray-100">
                  {['easy', 'medium', 'hard'].map((difficulty) => {
                    const count = round.problems.filter(
                      (p) => p.difficulty === difficulty
                    ).length;
                    const colors = {
                      easy: 'text-green-600 bg-green-50',
                      medium: 'text-yellow-600 bg-yellow-50',
                      hard: 'text-red-600 bg-red-50',
                    };
                    return (
                      <div
                        key={difficulty}
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          colors[difficulty as keyof typeof colors]
                        }`}
                      >
                        {count} {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Important Instructions
          </h2>
          <div className="space-y-4 text-gray-700">
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p>
                The test consists of <strong>{test.rounds.length} rounds</strong>{' '}
                with a total duration of <strong>{test.totalDuration} minutes</strong>.
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p>
                Each round contains problems of varying difficulty levels: Easy,
                Medium, and Hard.
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p>
                You can code in <strong>4 languages</strong>: JavaScript, Python,
                Java, or C++.
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p>
                Your code will be automatically tested against multiple test cases.
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-600 font-medium">
                The test will be <strong>automatically submitted</strong> when time
                expires.
              </p>
            </div>
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-yellow-700 font-medium">
                Once started, the timer cannot be paused. Make sure you have a stable
                internet connection.
              </p>
            </div>
          </div>
        </div>

        {/* Start Test Button */}
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Ready to Begin?
          </h2>
          <p className="text-gray-600 mb-6">
            Click the button below to start your test. Good luck!
          </p>
          <button
            onClick={handleStartTest}
            disabled={isStarting}
            className="inline-flex items-center px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isStarting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Starting Test...
              </>
            ) : (
              <>
                <PlayCircle className="w-6 h-6 mr-3" />
                Start Test
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </button>
          <p className="text-sm text-gray-500 mt-4">
            By starting the test, you agree to follow all instructions and rules.
          </p>
        </div>

        {/* Back to Dashboard */}
        <div className="text-center mt-6">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-gray-600 hover:text-gray-900 font-medium"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}