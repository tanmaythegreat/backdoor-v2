'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface UseCountdownOptions {
  expiresAt?: string;
  ttlSeconds?: number;
  onExpire?: () => void;
}

interface UseCountdownResult {
  remainingSeconds: number;
  formattedTime: string;
  isExpired: boolean;
  urgency: 'normal' | 'warning' | 'danger';
}

export function useCountdown({
  expiresAt,
  ttlSeconds,
  onExpire,
}: UseCountdownOptions): UseCountdownResult {
  const calculateRemaining = useCallback((): number => {
    if (expiresAt) {
      const expiry = new Date(expiresAt).getTime();
      const now = Date.now();
      return Math.max(0, Math.floor((expiry - now) / 1000));
    }
    if (ttlSeconds !== undefined) {
      return Math.max(0, ttlSeconds);
    }
    return 0;
  }, [expiresAt, ttlSeconds]);

  const [remainingSeconds, setRemainingSeconds] =
    useState<number>(calculateRemaining);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    setRemainingSeconds(calculateRemaining());
  }, [calculateRemaining]);

  useEffect(() => {
    if (remainingSeconds <= 0) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onExpireRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingSeconds]);

  const formatTime = (secs: number): string => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const seconds = secs % 60;

    const paddedMinutes = String(minutes).padStart(2, '0');
    const paddedSeconds = String(seconds).padStart(2, '0');

    if (hours > 0) {
      return `${hours}:${paddedMinutes}:${paddedSeconds}`;
    }
    return `${paddedMinutes}:${paddedSeconds}`;
  };

  const urgency: 'normal' | 'warning' | 'danger' =
    remainingSeconds <= 60
      ? 'danger'
      : remainingSeconds <= 180
        ? 'warning'
        : 'normal';

  return {
    remainingSeconds,
    formattedTime: formatTime(remainingSeconds),
    isExpired: remainingSeconds <= 0,
    urgency,
  };
}
