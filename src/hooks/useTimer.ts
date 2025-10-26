// src/hooks/useTimer.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { calculateTimeRemaining } from '@/lib/utils/formatters';

interface UseTimerProps {
  startTime: Date;
  durationMinutes: number;
  onTimeExpired?: () => void;
  autoStart?: boolean;
}

interface UseTimerReturn {
  timeRemaining: number; // in seconds
  isExpired: boolean;
  formattedTime: string; // MM:SS or HH:MM:SS
  progress: number; // percentage (0-100)
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  isRunning: boolean;
}

export function useTimer({
  startTime,
  durationMinutes,
  onTimeExpired,
  autoStart = true,
}: UseTimerProps): UseTimerReturn {
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isRunning, setIsRunning] = useState(autoStart);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasExpiredRef = useRef(false);

  // Calculate initial time remaining
  const calculateRemaining = useCallback(() => {
    return calculateTimeRemaining(startTime, durationMinutes);
  }, [startTime, durationMinutes]);

  // Format time as MM:SS or HH:MM:SS
  const formatTime = (seconds: number): string => {
    if (seconds < 0) return '00:00';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate progress percentage
  const calculateProgress = useCallback(() => {
    const totalSeconds = durationMinutes * 60;
    const elapsed = totalSeconds - timeRemaining;
    return Math.min(100, Math.max(0, (elapsed / totalSeconds) * 100));
  }, [durationMinutes, timeRemaining]);

  // Update timer
  const updateTimer = useCallback(() => {
    const remaining = calculateRemaining();
    setTimeRemaining(remaining);

    // Check if expired
    if (remaining === 0 && !hasExpiredRef.current) {
      hasExpiredRef.current = true;
      setIsRunning(false);
      
      if (onTimeExpired) {
        onTimeExpired();
      }
    }
  }, [calculateRemaining, onTimeExpired]);

  // Start timer
  const start = useCallback(() => {
    setIsRunning(true);
    hasExpiredRef.current = false;
  }, []);

  // Pause timer
  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  // Resume timer
  const resume = useCallback(() => {
    setIsRunning(true);
  }, []);

  // Reset timer
  const reset = useCallback(() => {
    setIsRunning(false);
    hasExpiredRef.current = false;
    updateTimer();
  }, [updateTimer]);

  // Setup interval
  useEffect(() => {
    if (isRunning) {
      // Initial update
      updateTimer();

      // Set up interval
      intervalRef.current = setInterval(() => {
        updateTimer();
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, updateTimer]);

  // Update time on mount and when props change
  useEffect(() => {
    updateTimer();
  }, [startTime, durationMinutes]);

  return {
    timeRemaining,
    isExpired: timeRemaining === 0,
    formattedTime: formatTime(timeRemaining),
    progress: calculateProgress(),
    start,
    pause,
    resume,
    reset,
    isRunning,
  };
}