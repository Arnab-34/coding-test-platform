// src/components/user/ProblemStatement.tsx
'use client';

import React from 'react';
import { IProblemResponse } from '@/lib/types/problem.types';
import { Badge } from '../ui/badge';
import { DIFFICULTY_COLORS } from '@/lib/utils/constants';

interface ProblemStatementProps {
  problem: IProblemResponse;
}

export const ProblemStatement: React.FC<ProblemStatementProps> = ({ problem }) => {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">{problem.title}</h2>
        <Badge
          variant={
            problem.difficulty === 'easy'
              ? 'success'
              : problem.difficulty === 'medium'
              ? 'warning'
              : 'error'
          }
        >
          {problem.difficulty}
        </Badge>
      </div>

      {/* Description */}
      <div className="prose max-w-none">
        <div className="text-gray-700 whitespace-pre-wrap">{problem.description}</div>
      </div>

      {/* Examples */}
      {problem.examples && problem.examples.length > 0 && (
        <div className="space-y-4">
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

      {/* Constraints */}
      {problem.constraints && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gray-900">Constraints</h3>
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <ul className="space-y-1 text-sm text-gray-700">
              <li>Time Limit: {problem.constraints.timeLimit}ms</li>
              <li>Memory Limit: {problem.constraints.memoryLimit}MB</li>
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
              <Badge key={index} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};