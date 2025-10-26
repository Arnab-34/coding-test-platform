// src/components/admin/DashboardStats.tsx
'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '../ui/card';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: string;
  description?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  color,
  description,
}) => {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
            {description && (
              <p className="mt-1 text-xs text-gray-500">{description}</p>
            )}
          </div>
          <div className={`${color} p-3 rounded-lg`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface DashboardStatsProps {
  stats: {
    totalUsers: number;
    totalProblems: number;
    totalTests: number;
    totalAttempts: number;
    completedAttempts: number;
    activeAttempts: number;
    completionRate: string;
    averageScore: string;
  };
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ stats }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Completion Rate</p>
              <p className="mt-2 text-3xl font-bold text-blue-600">
                {stats.completionRate}%
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {stats.completedAttempts} of {stats.totalAttempts} completed
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Score</p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {stats.averageScore}%
              </p>
              <p className="mt-1 text-xs text-gray-500">Across all tests</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Tests</p>
              <p className="mt-2 text-3xl font-bold text-orange-600">
                {stats.activeAttempts}
              </p>
              <p className="mt-1 text-xs text-gray-500">Currently in progress</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Attempts</p>
              <p className="mt-2 text-3xl font-bold text-purple-600">
                {stats.totalAttempts}
              </p>
              <p className="mt-1 text-xs text-gray-500">All time</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};