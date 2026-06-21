/**
 * useCountUp.js — Smooth count-up animation hook using requestAnimationFrame
 */

import { useState, useEffect, useRef } from 'react';

/**
 * Animates a number from 0 to `target` over `duration` ms.
 * 
 * @param {number} target - Final value to animate to
 * @param {number} duration - Animation duration in ms (default: 1200)
 * @param {number} delay - Optional delay before starting (ms)
 * @returns {number} Current animated value
 */
export const useCountUp = (target, duration = 1200, delay = 0) => {
  const [current, setCurrent] = useState(0);
  const frameRef = useRef(null);
  const startTimeRef = useRef(null);
  const prevTargetRef = useRef(0);

  useEffect(() => {
    const startValue = prevTargetRef.current;
    prevTargetRef.current = target;

    if (target === startValue) return;

    let timeoutId;

    const start = (timestamp) => {
      startTimeRef.current = timestamp;
      animate(timestamp);
    };

    const animate = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = startValue + (target - startValue) * eased;
      setCurrent(value);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    timeoutId = setTimeout(() => {
      frameRef.current = requestAnimationFrame(start);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration, delay]);

  return current;
};

/**
 * Hook for percentage animations (0-100)
 */
export const useCountUpPercent = (target, duration = 800) => {
  const value = useCountUp(target, duration);
  return Math.round(value);
};
