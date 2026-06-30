// Local-only persistence via AsyncStorage.
// Every read merges with safe defaults and survives empty/corrupted storage.

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@bellnest/appData/v1';

export const HISTORY_LIMIT = 30;

export const SOUND_OPTIONS = ['soft_bell', 'gentle_chime', 'kitchen_ding', 'silent'];

export const defaultSettings = {
  onboardingCompleted: false,
  soundEnabled: true,
  selectedSound: 'soft_bell',
  vibrationEnabled: true,
  compactMode: false,
};

export const defaultData = {
  customTimers: [],
  history: [],
  settings: { ...defaultSettings },
};

// Build a guaranteed-valid data object from anything (or nothing).
export function normalizeData(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};

  const customTimers = Array.isArray(data.customTimers)
    ? data.customTimers.filter((t) => t && typeof t === 'object')
    : [];

  const history = Array.isArray(data.history)
    ? data.history.filter((h) => h && typeof h === 'object').slice(0, HISTORY_LIMIT)
    : [];

  const rawSettings =
    data.settings && typeof data.settings === 'object' ? data.settings : {};

  const selectedSound = SOUND_OPTIONS.includes(rawSettings.selectedSound)
    ? rawSettings.selectedSound
    : defaultSettings.selectedSound;

  const settings = {
    onboardingCompleted:
      rawSettings.onboardingCompleted ?? defaultSettings.onboardingCompleted,
    soundEnabled: rawSettings.soundEnabled ?? defaultSettings.soundEnabled,
    selectedSound,
    vibrationEnabled:
      rawSettings.vibrationEnabled ?? defaultSettings.vibrationEnabled,
    compactMode: rawSettings.compactMode ?? defaultSettings.compactMode,
  };

  return { customTimers, history, settings };
}

export async function loadData() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return normalizeData(defaultData);
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch (parseErr) {
      // Corrupted JSON — fall back to defaults instead of crashing.
      console.warn('BellNest: corrupted storage, using defaults.', parseErr);
      return normalizeData(defaultData);
    }
    return normalizeData(parsed);
  } catch (err) {
    console.warn('BellNest: loadData failed, using defaults.', err);
    return normalizeData(defaultData);
  }
}

export async function saveData(data) {
  try {
    const safe = normalizeData(data);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    return true;
  } catch (err) {
    console.warn('BellNest: saveData failed.', err);
    return false;
  }
}

export async function clearAllData() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (err) {
    console.warn('BellNest: clearAllData failed.', err);
    return false;
  }
}
