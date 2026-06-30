// Central app state: settings, custom timers, history.
// Loads from AsyncStorage once, persists on every change, exposes safe helpers.

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import {
  loadData,
  saveData,
  clearAllData,
  defaultData,
  defaultSettings,
  normalizeData,
  HISTORY_LIMIT,
} from '../storage/storage';
import { makeId, clampSeconds } from '../utils/format';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [data, setData] = useState(defaultData);
  const [hydrated, setHydrated] = useState(false);

  // Load once on mount.
  useEffect(() => {
    let mounted = true;
    (async () => {
      const loaded = await loadData();
      if (mounted) {
        setData(loaded);
        setHydrated(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist whenever data changes (after hydration).
  useEffect(() => {
    if (!hydrated) return;
    saveData(data);
  }, [data, hydrated]);

  // ---- Settings ----
  const updateSettings = useCallback((patch) => {
    setData((prev) => {
      const safe = normalizeData(prev);
      return { ...safe, settings: { ...safe.settings, ...patch } };
    });
  }, []);

  const completeOnboarding = useCallback(() => {
    updateSettings({ onboardingCompleted: true });
  }, [updateSettings]);

  const showOnboardingAgain = useCallback(() => {
    updateSettings({ onboardingCompleted: false });
  }, [updateSettings]);

  // ---- Custom timers ----
  const addCustomTimer = useCallback((timer) => {
    const now = new Date().toISOString();
    const newTimer = {
      id: makeId('timer'),
      title: String(timer?.title ?? '').trim(),
      category: timer?.category ?? 'Custom',
      durationSeconds: clampSeconds(timer?.durationSeconds ?? 0),
      note: String(timer?.note ?? ''),
      accent: timer?.accent ?? 'clay',
      createdAt: now,
      updatedAt: now,
    };
    setData((prev) => {
      const safe = normalizeData(prev);
      return { ...safe, customTimers: [newTimer, ...safe.customTimers] };
    });
    return newTimer;
  }, []);

  const updateCustomTimer = useCallback((id, patch) => {
    setData((prev) => {
      const safe = normalizeData(prev);
      const customTimers = safe.customTimers.map((t) => {
        if (t.id !== id) return t;
        return {
          ...t,
          ...patch,
          title:
            patch?.title !== undefined
              ? String(patch.title).trim()
              : t.title,
          durationSeconds:
            patch?.durationSeconds !== undefined
              ? clampSeconds(patch.durationSeconds)
              : t.durationSeconds,
          updatedAt: new Date().toISOString(),
        };
      });
      return { ...safe, customTimers };
    });
  }, []);

  const deleteCustomTimer = useCallback((id) => {
    setData((prev) => {
      const safe = normalizeData(prev);
      return {
        ...safe,
        customTimers: safe.customTimers.filter((t) => t.id !== id),
      };
    });
  }, []);

  const duplicateCustomTimer = useCallback((id) => {
    setData((prev) => {
      const safe = normalizeData(prev);
      const source = safe.customTimers.find((t) => t.id === id);
      if (!source) return safe;
      const now = new Date().toISOString();
      const copy = {
        ...source,
        id: makeId('timer'),
        title: `${source.title} Copy`,
        createdAt: now,
        updatedAt: now,
      };
      return { ...safe, customTimers: [copy, ...safe.customTimers] };
    });
  }, []);

  // ---- History ----
  const addHistory = useCallback((entry) => {
    const item = {
      id: makeId('hist'),
      timerTitle: String(entry?.timerTitle ?? 'Timer'),
      category: String(entry?.category ?? 'Custom'),
      durationSeconds: clampSeconds(entry?.durationSeconds ?? 0),
      completed: Boolean(entry?.completed),
      completedAt: new Date().toISOString(),
    };
    setData((prev) => {
      const safe = normalizeData(prev);
      const history = [item, ...safe.history].slice(0, HISTORY_LIMIT);
      return { ...safe, history };
    });
  }, []);

  const deleteHistoryItem = useCallback((id) => {
    setData((prev) => {
      const safe = normalizeData(prev);
      return { ...safe, history: safe.history.filter((h) => h.id !== id) };
    });
  }, []);

  const clearHistory = useCallback(() => {
    setData((prev) => {
      const safe = normalizeData(prev);
      return { ...safe, history: [] };
    });
  }, []);

  // ---- Resets ----
  const resetCustomTimers = useCallback(() => {
    setData((prev) => {
      const safe = normalizeData(prev);
      return { ...safe, customTimers: [] };
    });
  }, []);

  const resetAllData = useCallback(async () => {
    await clearAllData();
    // Keep onboardingCompleted true so we don't bounce the user back to
    // onboarding after a "reset all" from settings.
    setData({
      customTimers: [],
      history: [],
      settings: { ...defaultSettings, onboardingCompleted: true },
    });
  }, []);

  const settings = data?.settings ?? defaultSettings;
  const customTimers = data?.customTimers ?? [];
  const history = data?.history ?? [];

  const value = useMemo(
    () => ({
      hydrated,
      settings,
      customTimers,
      history,
      updateSettings,
      completeOnboarding,
      showOnboardingAgain,
      addCustomTimer,
      updateCustomTimer,
      deleteCustomTimer,
      duplicateCustomTimer,
      addHistory,
      deleteHistoryItem,
      clearHistory,
      resetCustomTimers,
      resetAllData,
    }),
    [
      hydrated,
      settings,
      customTimers,
      history,
      updateSettings,
      completeOnboarding,
      showOnboardingAgain,
      addCustomTimer,
      updateCustomTimer,
      deleteCustomTimer,
      duplicateCustomTimer,
      addHistory,
      deleteHistoryItem,
      clearHistory,
      resetCustomTimers,
      resetAllData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    // Safe fallback so a misplaced consumer never throws.
    return {
      hydrated: false,
      settings: defaultSettings,
      customTimers: [],
      history: [],
      updateSettings: () => {},
      completeOnboarding: () => {},
      showOnboardingAgain: () => {},
      addCustomTimer: () => null,
      updateCustomTimer: () => {},
      deleteCustomTimer: () => {},
      duplicateCustomTimer: () => {},
      addHistory: () => {},
      deleteHistoryItem: () => {},
      clearHistory: () => {},
      resetCustomTimers: () => {},
      resetAllData: async () => {},
    };
  }
  return ctx;
}
