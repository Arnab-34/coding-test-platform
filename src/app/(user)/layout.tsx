// src/app/(user)/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Code2, 
  PlayCircle, 
  Clock, 
  Trophy, 
  TrendingUp,
  BookOpen,
  ChevronRight,
  Target,
  Zap
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

// Sample problems data (we'll replace this with API calls later)
const sampleProblems = [
  {
    _id: '1',
    title: 'Two Sum',
    difficulty: 'easy',
    score: 10,
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    tags: ['array', 'hash-table'],
    solvedCount: 1234
  },
  {
    _id: '2',
    title: 'Reverse Linked List',
    difficulty: 'medium',
    score: 20,
    description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
    tags: ['linked-list', 'recursion'],
    solvedCount: 892
  },
  {
    _id: '3',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'medium',
    score: 20,
    description: 'Given a string s, find the length of the longest substring without repeating characters.',
    tags: ['string', 'sliding-window'],
    solvedCount: 756
  },
  {
    _id: '4',
    title: 'Binary Tree Maximum Path Sum',
    difficulty: 'hard',
    score: 30,
    description: 'A path in a binary tree is a sequence of nodes where each pair of adjacent nodes in the sequence has an edge connecting them.',
    tags: ['tree', 'dfs', 'binary-tree'],
    solvedCount: 423
  }
];

export default function UserDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [problems, setProblems] = useState(sampleProblems);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                Welcome back, {user.name}! 👋
              </h1>
              <p className="text-blue-100 text-lg">
                Ready to sharpen your coding skills today?
              </p>
            </div>
            <div className="hidden md:block">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="flex items-center space-x-4">
                  <Trophy className="w-12 h-12 text-yellow-300" />
                  <div>
                    <p className="text-sm text-blue-100">Total Score</p>
                    <p className="text-3xl font-bold">0</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Problems Solved</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Code2 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Tests Taken</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <PlayCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Avg Score</p>
                <p className="text-3xl font-bold text-gray-900">0%</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Streak</p>
                <p className="text-3xl font-bold text-gray-900">0 days</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-lg">
                <Zap className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-8 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Start Coding Now!</h2>
              <p className="text-purple-100 mb-4">
                Choose a problem below and start solving
              </p>
              <div className="flex space-x-4">
                <div className="flex items-center space-x-2">
                  <BookOpen className="w-5 h-5" />
                  <span className="text-sm">4 Languages</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5" />
                  <span className="text-sm">Real-time Execution</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Trophy className="w-5 h-5" />
                  <span className="text-sm">Earn Points</span>
                </div>
              </div>
            </div>
            <TrendingUp className="w-24 h-24 opacity-20" />
          </div>
        </div>

        {/* Problems List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Practice Problems</h2>
                <p className="text-gray-600 mt-1">Choose a problem to start coding</p>
              </div>
              <div className="flex items-center space-x-2">
                <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option>All Difficulties</option>
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {problems.map((problem, index) => (
              <div
                key={problem._id}
                className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => router.push(`/problem/${problem._id}`)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <span className="text-gray-500 font-mono text-sm">
                        #{index + 1}
                      </span>
                      <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                        {problem.title}
                      </h3>
                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full ${getDifficultyColor(
                          problem.difficulty
                        )}`}
                      >
                        {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {problem.score} points
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-1">
                      {problem.description}
                    </p>
                    <div className="flex items-center space-x-4">
                      <div className="flex space-x-2">
                        {problem.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs text-gray-500">
                        • {problem.solvedCount} solved
                      </span>
                    </div>
                  </div>
                  <div className="ml-6">
                    <button className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      <Code2 className="w-5 h-5" />
                      <span>Solve</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* No Problems Placeholder */}
        {problems.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No problems available</h3>
            <p className="mt-1 text-sm text-gray-500">
              Check back later for new coding challenges.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}