// src/app/(user)/problem/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Play, Send, ArrowLeft, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { CodeEditor } from '@/components/user/CodeEditor';
import { LanguageSelector } from '@/components/user/LanguageSelector';
import { ProgrammingLanguage } from '@/lib/types/submission.types';
import { useCodeExecution } from '@/hooks/useCodeExecution';

interface Problem {
  _id: string;
  title: string;
  difficulty: string;
  score: number;
  description: string;
  examples: Array<{
    input: string;
    output: string;
    explanation?: string;
  }>;
  visibleTestCases: Array<{
    input: string;
    expectedOutput: string;
  }>;
  constraints: {
    timeLimit: number;
    memoryLimit: number;
  };
  tags: string[];
  totalTestCases: number;
}

const defaultCode: Record<string, string> = {
  javascript: `// Write your JavaScript solution here
function solve() {
    // Your code here
    
}

// Example usage
console.log(solve());`,
  python: `# Write your Python solution here
def solve():
    # Your code here
    pass

# Example usage
print(solve())`,
  java: `class Solution {
    public void solve() {
        // Write your Java solution here
        
    }
    
    public static void main(String[] args) {
        Solution solution = new Solution();
        solution.solve();
    }
}`,
  cpp: `#include <iostream>
using namespace std;

// Write your C++ solution here
void solve() {
    // Your code here
    
}

int main() {
    solve();
    return 0;
}`
};

export default function ProblemPage() {
  const params = useParams();
  const router = useRouter();
  const problemId = params.id as string;

  const [problem, setProblem] = useState<Problem | null>(null);
  const [isLoadingProblem, setIsLoadingProblem] = useState(true);
  const [language, setLanguage] = useState<ProgrammingLanguage>(ProgrammingLanguage.JAVASCRIPT);
  const [code, setCode] = useState(defaultCode.javascript);
  const [customInput, setCustomInput] = useState('');

  const { 
    executeCode, 
    isExecuting, 
    executionResult,
    clearResults 
  } = useCodeExecution();

  useEffect(() => {
    fetchProblem();
  }, [problemId]);

  useEffect(() => {
    // Update code when language changes
    setCode(defaultCode[language]);
    clearResults();
  }, [language]);

  const fetchProblem = async () => {
    try {
      setIsLoadingProblem(true);
      const response = await axios.get(`/api/problems/${problemId}`);
      
      if (response.data.success) {
        setProblem(response.data.problem);
      }
    } catch (error: any) {
      console.error('Failed to fetch problem:', error);
      toast.error('Failed to load problem');
      router.push('/dashboard');
    } finally {
      setIsLoadingProblem(false);
    }
  };

  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    try {
      await executeCode(code, language, customInput);
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleSubmit = async () => {
    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    toast.error('Submission feature will be available when you start a test');
  };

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

  if (isLoadingProblem) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading problem...</p>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Problem Not Found</h2>
          <p className="text-gray-600 mb-4">The problem you're looking for doesn't exist.</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Problems
            </button>
            <div className="flex items-center space-x-4">
              <span
                className={`px-3 py-1 text-sm font-semibold rounded-full ${getDifficultyColor(
                  problem.difficulty
                )}`}
              >
                {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
              </span>
              <span className="text-sm text-gray-600">{problem.score} points</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel - Problem Statement */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 150px)' }}>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">{problem.title}</h1>

            <div className="prose max-w-none mb-6">
              <p className="text-gray-700 whitespace-pre-wrap">{problem.description}</p>
            </div>

            {/* Examples */}
            {problem.examples && problem.examples.length > 0 && (
              <div className="space-y-4 mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Examples</h3>
                {problem.examples.map((example, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-sm font-medium text-gray-700 mb-2">Example {index + 1}</p>
                    <div className="space-y-2">
                      <div>
                        <span className="text-xs font-medium text-gray-600">Input:</span>
                        <pre className="mt-1 text-sm bg-white p-2 rounded border border-gray-200 overflow-x-auto">
                          {example.input}
                        </pre>
                      </div>
                      <div>
                        <span className="text-xs font-medium text-gray-600">Output:</span>
                        <pre className="mt-1 text-sm bg-white p-2 rounded border border-gray-200 overflow-x-auto">
                          {example.output}
                        </pre>
                      </div>
                      {example.explanation && (
                        <div>
                          <span className="text-xs font-medium text-gray-600">Explanation:</span>
                          <p className="mt-1 text-sm text-gray-700">{example.explanation}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Visible Test Cases */}
            {problem.visibleTestCases && problem.visibleTestCases.length > 0 && (
              <div className="space-y-4 mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Sample Test Cases</h3>
                {problem.visibleTestCases.map((testCase, index) => (
                  <div key={index} className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <p className="text-sm font-medium text-blue-900 mb-2">Test Case {index + 1}</p>
                    <div className="space-y-2">
                      <div>
                        <span className="text-xs font-medium text-blue-700">Input:</span>
                        <pre className="mt-1 text-sm bg-white p-2 rounded border border-blue-200 overflow-x-auto">
                          {testCase.input}
                        </pre>
                      </div>
                      <div>
                        <span className="text-xs font-medium text-blue-700">Expected Output:</span>
                        <pre className="mt-1 text-sm bg-white p-2 rounded border border-blue-200 overflow-x-auto">
                          {testCase.expectedOutput}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
                <p className="text-xs text-gray-500 italic">
                  Note: There are {problem.totalTestCases} total test cases (including hidden ones)
                </p>
              </div>
            )}

            {/* Constraints */}
            {problem.constraints && (
              <div className="space-y-2 mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Constraints</h3>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <ul className="space-y-1 text-sm text-gray-700">
                    <li>⏱️ Time Limit: {problem.constraints.timeLimit}ms</li>
                    <li>💾 Memory Limit: {problem.constraints.memoryLimit}MB</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Tags */}
            {problem.tags && problem.tags.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {problem.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-lg"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Code Editor */}
          <div className="space-y-4">
            {/* Language Selector */}
            <LanguageSelector value={language} onChange={setLanguage} />

            {/* Code Editor */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <CodeEditor
                value={code}
                onChange={setCode}
                language={language}
                height="400px"
              />
            </div>

            {/* Custom Input */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Custom Input (Optional)
              </label>
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                placeholder="Enter test input here..."
              />
              <p className="text-xs text-gray-500 mt-2">
                Use this to test your code with custom inputs before submitting
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={handleRunCode}
                disabled={isExecuting}
                className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition-all shadow-sm"
              >
                {isExecuting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Running...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    <span>Run Code</span>
                  </>
                )}
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold transition-all shadow-sm"
              >
                <Send className="w-5 h-5" />
                <span>Submit</span>
              </button>
            </div>

            {/* Output */}
            {executionResult && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Output</h3>
                <div className={`p-4 rounded-lg border-2 ${
                  executionResult.success 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  {executionResult.success ? (
                    <>
                      <div className="flex items-center space-x-2 text-green-600 mb-3">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-semibold">Execution Successful</span>
                      </div>
                      <pre className="text-sm font-mono whitespace-pre-wrap bg-white p-3 rounded border border-green-200 overflow-x-auto">
                        {executionResult.output || 'No output'}
                      </pre>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center space-x-2 text-red-600 mb-3">
                        <XCircle className="w-5 h-5" />
                        <span className="font-semibold">Execution Failed</span>
                      </div>
                      <pre className="text-sm font-mono whitespace-pre-wrap text-red-700 bg-white p-3 rounded border border-red-200 overflow-x-auto">
                        {executionResult.error || 'Unknown error occurred'}
                      </pre>
                    </>
                  )}
                  {executionResult.time && executionResult.memory && (
                    <div className="mt-3 pt-3 border-t border-gray-200 flex items-center gap-4 text-xs text-gray-600">
                      <span>⏱️ Time: {executionResult.time}</span>
                      <span>💾 Memory: {executionResult.memory} KB</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Info Box */}
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
              <p className="text-sm text-blue-900">
                <strong>💡 Tip:</strong> Use "Run Code" to test with custom inputs. 
                "Submit" will evaluate your solution against all test cases (available during tests).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}