// src/app/(user)/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Code2,
  PlayCircle,
  Clock,
  Trophy,
  TrendingUp,
  BookOpen,
  ChevronRight,
  Target,
  Zap,
  Search,
  Filter,
  ClipboardList,
  FileQuestion
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface Problem {
  _id: string;
  title: string;
  difficulty: string;
  score: number;
  description: string;
  tags: string[];
  solvedCount: number;
}

interface Test {
  _id: string;
  title: string;
  description: string;
  totalDuration: number;
  totalProblems: number;
  roundsCount: number;
  isActive: boolean;
}

interface UserStats {
  problemsSolved: number;
  totalSubmissions: number;
  totalTests: number;
  completedTests: number;
  avgScore: number;
  totalScore: number;
  streak: number;
}

export default function UserDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [problems, setProblems] = useState<Problem[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoadingProblems, setIsLoadingProblems] = useState(true);
  const [isLoadingTests, setIsLoadingTests] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchProblems();
      fetchTests();
      fetchUserStats();
    }
  }, [user, difficultyFilter, currentPage]);

  const fetchProblems = async () => {
    try {
      setIsLoadingProblems(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
      });

      if (difficultyFilter) {
        params.append('difficulty', difficultyFilter);
      }

      if (searchQuery) {
        params.append('search', searchQuery);
      }

      const response = await axios.get(`/api/problems?${params.toString()}`);
      
      if (response.data.success) {
        setProblems(response.data.problems);
        setTotalPages(response.data.pagination.pages);
      }
    } catch (error: any) {
      console.error('Failed to fetch problems:', error);
      toast.error('Failed to load problems');
    } finally {
      setIsLoadingProblems(false);
    }
  };

  const fetchTests = async () => {
    try {
      setIsLoadingTests(true);
      const response = await axios.get('/api/tests');
      setTests(response.data.tests || []);
    } catch (error: any) {
      console.error('Failed to fetch tests:', error);
      toast.error('Failed to load tests');
    } finally {
      setIsLoadingTests(false);
    }
  };

  const fetchUserStats = async () => {
    try {
      setIsLoadingStats(true);
      const response = await axios.get('/api/user/stats');

      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error: any) {
      console.error('Failed to fetch user stats:', error);
      // Don't show error toast for stats as it's not critical
    } finally {
      setIsLoadingStats(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchProblems();
  };

  const handleProblemClick = (problemId: string) => {
    router.push(`/problem/${problemId}`);
  };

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
                    <p className="text-3xl font-bold">
                      {isLoadingStats ? '...' : stats?.totalScore || 0}
                    </p>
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
                <p className="text-3xl font-bold text-gray-900">
                  {isLoadingStats ? '...' : stats?.problemsSolved || 0}
                </p>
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
                <p className="text-3xl font-bold text-gray-900">
                  {isLoadingStats ? '...' : stats?.totalTests || 0}
                </p>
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
                <p className="text-3xl font-bold text-gray-900">
                  {isLoadingStats ? '...' : `${stats?.avgScore || 0}%`}
                </p>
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
                <p className="text-3xl font-bold text-gray-900">
                  {isLoadingStats ? '...' : `${stats?.streak || 0} days`}
                </p>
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

        {/* Available Tests */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                  <ClipboardList className="w-7 h-7 mr-3 text-green-600" />
                  Available Tests
                </h2>
                <p className="text-gray-600 mt-1">Take a timed coding test to evaluate your skills</p>
              </div>
            </div>
          </div>

          {isLoadingTests ? (
            <div className="flex items-center justify-center p-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            </div>
          ) : tests.length === 0 ? (
            <div className="text-center py-12">
              <ClipboardList className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No tests available</h3>
              <p className="mt-1 text-sm text-gray-500">
                Check back later for new coding tests.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {tests.map((test) => (
                <div
                  key={test._id}
                  className="p-6 hover:bg-green-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {test.title}
                      </h3>
                      <p className="text-gray-600 mb-4">
                        {test.description}
                      </p>
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4 text-blue-600" />
                          <span className="font-medium">{test.totalDuration} minutes</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <FileQuestion className="w-4 h-4 text-purple-600" />
                          <span className="font-medium">{test.totalProblems} problems</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Target className="w-4 h-4 text-orange-600" />
                          <span className="font-medium">{test.roundsCount} rounds</span>
                        </div>
                      </div>
                    </div>
                    <div className="ml-6">
                      <button
                        onClick={() => router.push(`/test/${test._id}`)}
                        className="flex items-center space-x-2 px-8 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md hover:shadow-lg font-semibold"
                      >
                        <PlayCircle className="w-5 h-5" />
                        <span>Take Test</span>
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Problems List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Practice Problems</h2>
                <p className="text-gray-600 mt-1">Choose a problem to start coding</p>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative flex-1 md:flex-initial">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search problems..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-64"
                  />
                </div>
                <select
                  value={difficultyFilter}
                  onChange={(e) => {
                    setDifficultyFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Difficulties</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
                <button
                  onClick={handleSearch}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Filter className="w-4 h-4" />
                  <span>Filter</span>
                </button>
              </div>
            </div>
          </div>

          {isLoadingProblems ? (
            <div className="flex items-center justify-center p-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : problems.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No problems found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Try adjusting your search or filters.
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-100">
                {problems.map((problem, index) => (
                  <div
                    key={problem._id}
                    className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => handleProblemClick(problem._id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-2">
                          <span className="text-gray-500 font-mono text-sm">
                            #{(currentPage - 1) * 10 + index + 1}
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
                            {problem.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md"
                              >
                                {tag}
                              </span>
                            ))}
                            {problem.tags.length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">
                                +{problem.tags.length - 3}
                              </span>
                            )}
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

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-8 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}