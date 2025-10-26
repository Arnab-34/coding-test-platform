// src/components/user/TestCase.tsx
'use client';

import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { ITestCaseResult } from '@/lib/types/submission.types';

interface TestCaseProps {
  testCase: ITestCaseResult;
  index: number;
}

export const TestCase: React.FC<TestCaseProps> = ({ testCase, index }) => {
  return (
    <div className={`border rounded-lg p-4 ${testCase.passed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          {testCase.passed ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : (
            <XCircle className="w-5 h-5 text-red-600" />
          )}
          <span className="font-medium text-gray-900">Test Case {index + 1}</span>
        </div>
        <span className={`text-sm font-semibold ${testCase.passed ? 'text-green-600' : 'text-red-600'}`}>
          {testCase.passed ? 'Passed' : 'Failed'}
        </span>
      </div>

      <div className="space-y-2 text-sm">
        <div>
          <span className="font-medium text-gray-700">Input:</span>
          <pre className="mt-1 bg-white p-2 rounded border border-gray-200 overflow-x-auto">
            {testCase.input}
          </pre>
        </div>

        <div>
          <span className="font-medium text-gray-700">Expected Output:</span>
          <pre className="mt-1 bg-white p-2 rounded border border-gray-200 overflow-x-auto">
            {testCase.expectedOutput}
          </pre>
        </div>

        <div>
          <span className="font-medium text-gray-700">Your Output:</span>
          <pre className={`mt-1 p-2 rounded border overflow-x-auto ${
            testCase.passed ? 'bg-white border-gray-200' : 'bg-red-50 border-red-200'
          }`}>
            {testCase.actualOutput || 'No output'}
          </pre>
        </div>

        {testCase.error && (
          <div>
            <span className="font-medium text-red-700">Error:</span>
            <pre className="mt-1 bg-red-50 p-2 rounded border border-red-200 text-red-700 overflow-x-auto">
              {testCase.error}
            </pre>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-gray-200">
          <span className="text-xs text-gray-600">
            Time: {testCase.executionTime.toFixed(2)}ms
          </span>
          <span className="text-xs text-gray-600">
            Memory: {(testCase.memory / 1024).toFixed(2)}MB
          </span>
        </div>
      </div>
    </div>
  );
};