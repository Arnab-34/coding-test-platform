// src/components/user/Timer.tsx
'use client';

import React from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import { useTimer } from '@/hooks/useTimer';
import { cn } from '@/lib/utils/formatters';

interface TimerProps {
  startTime: Date;
  durationMinutes: number;
  onTimeExpired: () => void;
}

export const Timer: React.FC<TimerProps> = ({ startTime, durationMinutes, onTimeExpired }) => {
  const { formattedTime, isExpired, progress } = useTimer({
    startTime,
    durationMinutes,
    onTimeExpired,
    autoStart: true,
  });

  const isWarning = progress > 75 && !isExpired;
  const isCritical = progress > 90 && !isExpired;

  return (
    <div className={cn(
      'flex items-center space-x-2 px-4 py-2 rounded-lg',
      isExpired && 'bg-red-100',
      isCritical && !isExpired && 'bg-red-50',
      isWarning && !isCritical && !isExpired && 'bg-yellow-50',
      !isWarning && !isExpired && 'bg-gray-50'
    )}>
      {isExpired ? (
        <AlertCircle className="w-5 h-5 text-red-600" />
      ) : (
        <Clock className={cn(
          'w-5 h-5',
          isCritical && 'text-red-600',
          isWarning && !isCritical && 'text-yellow-600',
          !isWarning && 'text-gray-600'
        )} />
      )}
      <span className={cn(
        'text-lg font-semibold',
        isExpired && 'text-red-600',
        isCritical && !isExpired && 'text-red-600',
        isWarning && !isCritical && !isExpired && 'text-yellow-600',
        !isWarning && !isExpired && 'text-gray-900'
      )}>
        {isExpired ? 'Time Over' : formattedTime}
      </span>
    </div>
  );
};