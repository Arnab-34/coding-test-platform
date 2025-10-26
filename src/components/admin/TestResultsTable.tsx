// src/components/admin/TestResultsTable.tsx
'use client';

import React from 'react';
import { formatDate, formatScore } from '@/lib/utils/formatters';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';

interface TestAttemptData {
  _id: string;
  userId: {
    name: string;
    email: string;
  };
  testId: {
    title: string;
  };
  status: string;
  totalScore: number;
  maxScore: number;
  createdAt: Date;
}

interface TestResultsTableProps {
  attempts: TestAttemptData[];
}

export const TestResultsTable: React.FC<TestResultsTableProps> = ({ attempts }) => {
  return (
    <div className="rounded-lg border border-gray-200 bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Test</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {attempts.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-gray-500">
                No test attempts found
              </TableCell>
            </TableRow>
          ) : (
            attempts.map((attempt) => (
              <TableRow key={attempt._id}>
                <TableCell>
                  <div className="text-sm font-medium text-gray-900">
                    {attempt.userId?.name || 'Unknown'}
                  </div>
                  <div className="text-sm text-gray-500">
                    {attempt.userId?.email || ''}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-900">
                    {attempt.testId?.title || 'Unknown Test'}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      attempt.status === 'completed'
                        ? 'success'
                        : attempt.status === 'in_progress'
                        ? 'warning'
                        : 'secondary'
                    }
                  >
                    {attempt.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <span className="font-medium">
                      {attempt.totalScore}/{attempt.maxScore}
                    </span>
                    <span className="text-gray-500 ml-2">
                      ({formatScore(attempt.totalScore, attempt.maxScore)})
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-500">
                    {formatDate(attempt.createdAt)}
                  </span>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};