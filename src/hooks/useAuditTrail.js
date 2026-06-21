/**
 * useAuditTrail.js — Track and log field changes with timestamps
 */

import { useState, useCallback } from 'react';
import { getTimestamp, fmtINR } from '../utils/formatters.js';

const MAX_TRAIL_ENTRIES = 100;

/**
 * Hook for tracking field changes in the tax workspace
 * 
 * @returns {{ trail, logChange, clearTrail, wrapFieldSetter }}
 */
export const useAuditTrail = () => {
  const [trail, setTrail] = useState([]);

  /**
   * Log a field change
   * @param {string} fieldLabel - Human-readable field name
   * @param {number|string} oldValue - Previous value
   * @param {number|string} newValue - New value
   * @param {string} [category] - Optional category (e.g., 'Opening Balance')
   */
  const logChange = useCallback((fieldLabel, oldValue, newValue, category = '') => {
    const isNumeric = typeof oldValue === 'number' || typeof newValue === 'number';
    const entry = {
      id: Date.now() + Math.random(),
      timestamp: getTimestamp(),
      isoTime: new Date().toISOString(),
      fieldLabel,
      category,
      oldDisplay: isNumeric ? fmtINR(Number(oldValue)) : String(oldValue),
      newDisplay: isNumeric ? fmtINR(Number(newValue)) : String(newValue),
      delta: isNumeric ? Number(newValue) - Number(oldValue) : null,
    };

    setTrail(prev => [entry, ...prev].slice(0, MAX_TRAIL_ENTRIES));
  }, []);

  /**
   * Clear all trail entries
   */
  const clearTrail = useCallback(() => setTrail([]), []);

  /**
   * Wrap a field setter to automatically log changes
   * 
   * @param {Function} setter - The state setter
   * @param {string} fieldLabel - Display name for audit
   * @param {*} getCurrentValue - Function or ref to get current value
   * @param {string} [category] - Category label
   * @returns {Function} Wrapped setter
   */
  const wrapFieldSetter = useCallback((setter, fieldLabel, getCurrentValue, category = '') => {
    return (newValue) => {
      const oldValue = typeof getCurrentValue === 'function' ? getCurrentValue() : getCurrentValue;
      if (oldValue !== newValue) {
        logChange(fieldLabel, oldValue, newValue, category);
      }
      setter(newValue);
    };
  }, [logChange]);

  return { trail, logChange, clearTrail, wrapFieldSetter };
};
