// src/app/(user)/test/[testId]/round/[roundNumber]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTest } from '@/hooks/useTest';
import { useTimer } from '@/hooks/useTimer';
import { useCodeExecution } from '@/hooks/useCodeExecution';
import { ProgrammingLanguage } from '@/lib/types/submission.types';
import { Clock, Play, Send, ChevronRight } from 'lucide-react';
import dynamic from 'next/dynamic';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

export default function TestRoundPage() {
  const params = useParams();
  const router = useRouter();
  const testId = params.testId as string;
  const roundNumber = parseInt(params.roundNumber as string);

  const { testAttempt, testDetails, fetchTestStatus, submitTest, autoSubmitOnExpiry } = useTest();
  const { executeCode, submitCode, isExecuting, isSubmitting, executionResult, submissionResult } = useCodeExecution();

  const [language, setLanguage] = useState<ProgrammingLanguage>(ProgrammingLanguage.JAVASCRIPT);
  const [code, setCode] = useState('// Write your code here\n');
  const [customInput, setCustomInput] = useState('');
  const [selectedProblemIndex, setSelectedProblemIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Timer
  const timer = useTimer({
    startTime: testAttempt?.startTime || new Date(),
    durationMinutes: testDetails?.totalDuration || 90,
    onTimeExpired: () => {
      submitTest(testAttempt?._id || '', true);
    },
    autoStart: true,
  });

  useEffect(() => {
    if (testId) {
      fetchTestStatus(testId).finally(() => setIsLoading(false));
    }
  }, [testId]);

  useEffect(() => {
    if (testAttempt?._id) {
      autoSubmitOnExpiry(testAttempt._id);
    }
  }, [testAttempt?._id]);

  const currentRound = testDetails?.rounds?.find((r) => r.roundNumber === roundNumber);
  const problems = currentRound?.problems || [];
  const selectedProblem = problems[selectedProblemIndex];

  const handleRunCode = async () => {
    await executeCode(code, language, customInput);
  };

  const handleSubmitCode = async () => {
    if (!selectedProblem || !testAttempt) return;
    await submitCode(code, language, selectedProblem.problemId as any, testAttempt._id, roundNumber);
  };

  const handleNextProblem = () => {
    if (selectedProblemIndex < problems.length - 1) {
      setSelectedProblemIndex(selectedProblemIndex + 1);
    }
  };

  const handleNextRound = () => {
    if (roundNumber < 3) {
      router.push(`/test/${testId}/round/${roundNumber + 1}`);
    } else {
      submitTest(testAttempt?._id || '');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-gray-900">
                Round {roundNumber} - Problem {selectedProblemIndex + 1}
              </h1>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-semibold rounded-lg">
                {selectedProblem?.difficulty}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-lg font-semibold">
                <Clock className={`w-5 h-5 ${timer.isExpired ? 'text-red-600' : 'text-gray-600'}`} />
                <span className={timer.isExpired ? 'text-red-600' : 'text-gray-900'}>
                  {timer.formattedTime}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Problem Statement */}
          <div className="bg-white rounded-lg shadow border border-gray-200 p-6 overflow-y-auto" style={{ maxHeight: '80vh' }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Problem Statement</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">
                {/* Problem description would come from API */}
                Write a function to solve the given problem...
              </p>
            </div>

            {/* Problem Navigation */}
            <div className="mt-6 flex items-center justify-between pt-6 border-t border-gray-200">
              <div className="flex space-x-2">
                {problems.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedProblemIndex(index)}
                    className={`px-4 py-2 rounded-lg font-medium ${
                      selectedProblemIndex === index
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              {selectedProblemIndex < problems.length - 1 ? (
                <button
                  onClick={handleNextProblem}
                  className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Next Problem
                  <ChevronRight className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button
                  onClick={handleNextRound}
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  {roundNumber < 3 ? 'Next Round' : 'Finish Test'}
                  <ChevronRight className="w-4 h-4 ml-2" />
                </button>
              )}
            </div>
          </div>

          {/* Code Editor */}
          <div className="space-y-4">
            {/* Language Selector */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as ProgrammingLanguage)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>
            </div>

            {/* Editor */}
            <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
              <MonacoEditor
                height="400px"
                language={language === 'cpp' ? 'cpp' : language}
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                }}
              />
            </div>

            {/* Custom Input */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Input (for testing)
              </label>
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Enter custom input..."
              />
            </div>

            {/* Actions */}
            <div className="flex space-x-4">
              <button
                onClick={handleRunCode}
                disabled={isExecuting}
                className="flex-1 flex items-center justify-center px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
              >
                <Play className="w-5 h-5 mr-2" />
                {isExecuting ? 'Running...' : 'Run Code'}
              </button>
              <button
                onClick={handleSubmitCode}
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                <Send className="w-5 h-5 mr-2" />
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>

            {/* Output */}
            {(executionResult || submissionResult) && (
              <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Output</h3>
                {executionResult && (
                  <div className={`p-4 rounded-lg ${executionResult.success ? 'bg-green-50' : 'bg-red-50'}`}>
                    <pre className="text-sm whitespace-pre-wrap">
                      {executionResult.output || executionResult.error}
                    </pre>
                    <div className="mt-2 text-xs text-gray-600">
                      Time: {executionResult.time}s | Memory: {executionResult.memory} KB
                    </div>
                  </div>
                )}
                {submissionResult && (
                  <div className="space-y-3">
                    <div className={`p-4 rounded-lg ${
                      submissionResult.status === 'accepted' ? 'bg-green-50' : 'bg-red-50'
                    }`}>
                      <div className="font-semibold">
                        Status: {submissionResult.status}
                      </div>
                      <div className="text-sm mt-1">
                        Score: {submissionResult.score}/{submissionResult.maxScore}
                      </div>
                      <div className="text-sm">
                        Passed: {submissionResult.passedTests}/{submissionResult.totalTests} tests
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}