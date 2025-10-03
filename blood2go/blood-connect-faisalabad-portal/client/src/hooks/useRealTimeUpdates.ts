import { useEffect, useRef } from 'react';

export const useRealTimeUpdates = (
  refreshCallback: () => void,
  intervalMs: number = 60000 // Default: 1 minute
) => {
  // Use ref to avoid recreating interval when callback changes
  const callbackRef = useRef(refreshCallback);

  // Update ref when callback changes
  useEffect(() => {
    callbackRef.current = refreshCallback;
  }, [refreshCallback]);

  useEffect(() => {
    // Set up interval for periodic updates
    const intervalId = setInterval(() => {
      callbackRef.current();
    }, intervalMs);

    // Cleanup on unmount
    return () => {
      clearInterval(intervalId);
    };
  }, [intervalMs]);

  return { refresh: refreshCallback };
};
