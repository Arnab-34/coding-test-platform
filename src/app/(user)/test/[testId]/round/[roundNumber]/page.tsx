// src/app/(user)/test/[testId]/round/[roundNumber]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTest } from '@/hooks/useTest';
import { useTimer } from '@/hooks/useTimer';
import { useCodeExecution } from '@/hooks/useCodeExecution';
import { ProgrammingLanguage } from '@/lib/types/submission.types';
import { Play, Send, ChevronRight, AlertCircle } from 'lucide-react';
import { CodeEditor } from '@/components/user/CodeEditor';
import { LanguageSelector } from '@/components/user/LanguageSelector';
import { ProblemStatement } from '@/components/user/ProblemStatement';
import { Timer } from '@/components/user/Timer';
import { TestCase } from '@/components/user/TestCase';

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
      setCode('// Write your code here\n');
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

  if (!testDetails || !testAttempt) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Test not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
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
            {/* Use Timer Component */}
            <Timer
              startTime={testAttempt.startTime}
              durationMinutes={testDetails.totalDuration}
              onTimeExpired={() => submitTest(testAttempt._id, true)}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Side - Problem Statement */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 overflow-y-auto" style={{ maxHeight: '80vh' }}>
            {selectedProblem && (
              <ProblemStatement problem={selectedProblem as any} />
            )}

            {/* Problem Navigation */}
            <div className="mt-6 flex items-center justify-between pt-6 border-t border-gray-200">
              <div className="flex space-x-2">
                {problems.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedProblemIndex(index);
                      setCode('// Write your code here\n');
                    }}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      selectedProblemIndex === index
                        ? 'bg-blue-600 text-white shadow-lg'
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
                  className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all"
                >
                  Next Problem
                  <ChevronRight className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button
                  onClick={handleNextRound}
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all"
                >
                  {roundNumber < 3 ? 'Next Round' : 'Finish Test'}
                  <ChevronRight className="w-4 h-4 ml-2" />
                </button>
              )}
            </div>
          </div>

          {/* Right Side - Code Editor */}
          <div className="space-y-4">
            {/* Use LanguageSelector Component */}
            <LanguageSelector value={language} onChange={setLanguage} />

            {/* Use CodeEditor Component */}
            <CodeEditor
              value={code}
              onChange={setCode}
              language={language}
              height="400px"
            />

            {/* Custom Input */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Custom Input (for testing)
              </label>
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter custom input..."
              />
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={handleRunCode}
                disabled={isExecuting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 disabled:opacity-50 font-semibold transition-all shadow-lg"
              >
                <Play className="w-5 h-5" />
                {isExecuting ? 'Running...' : 'Run Code'}
              </button>
              <button
                onClick={handleSubmitCode}
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 font-semibold transition-all shadow-lg"
              >
                <Send className="w-5 h-5" />
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>

            {/* Output - Use TestCase Component */}
            {(executionResult || submissionResult) && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Output</h3>
                {executionResult && (
                  <div className={`p-4 rounded-xl ${executionResult.success ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}`}>
                    <pre className="text-sm whitespace-pre-wrap font-mono">
                      {executionResult.output || executionResult.error}
                    </pre>
                    <div className="mt-2 text-xs text-gray-600 flex gap-4">
                      <span>Time: {executionResult.time}s</span>
                      <span>Memory: {executionResult.memory} KB</span>
                    </div>
                  </div>
                )}
                {submissionResult && (
                  <div className="space-y-3">
                    <div className={`p-4 rounded-xl ${
                      submissionResult.status === 'accepted' ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'
                    }`}>
                      <div className="font-bold text-lg">
                        Status: {submissionResult.status.toUpperCase()}
                      </div>
                      <div className="text-sm mt-1">
                        Score: {submissionResult.score}/{submissionResult.maxScore}
                      </div>
                      <div className="text-sm">
                        Passed: {submissionResult.passedTests}/{submissionResult.totalTests} tests
                      </div>
                    </div>
                    {/* Use TestCase Component for each result */}
                    {submissionResult.testCaseResults.map((testCase, index) => (
                      <TestCase key={index} testCase={testCase} index={index} />
                    ))}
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