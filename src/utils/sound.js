// Soft local timer sounds + gentle vibration.
// All local assets, no network. Every call is wrapped so playback failure
// never crashes the app. If expo-av is unavailable, we degrade silently.

import { Vibration, Platform } from 'react-native';

let Audio = null;
try {
  // Loaded lazily/defensively so a missing native module can't crash startup.
  // eslint-disable-next-line global-require
  Audio = require('expo-av').Audio;
} catch (err) {
  console.warn('BellNest: expo-av not available, sound disabled.', err);
  Audio = null;
}

// Local bundled sound assets. "silent" has no asset.
const SOUND_ASSETS = {
  soft_bell: require('../../assets/sounds/soft_bell.wav'),
  gentle_chime: require('../../assets/sounds/gentle_chime.wav'),
  kitchen_ding: require('../../assets/sounds/kitchen_ding.wav'),
};

export const SOUND_LABELS = {
  soft_bell: 'Soft Bell',
  gentle_chime: 'Gentle Chime',
  kitchen_ding: 'Kitchen Ding',
  silent: 'Silent',
};

let audioModeReady = false;

async function ensureAudioMode() {
  if (!Audio || audioModeReady) return;
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      staysActiveInBackground: false,
    });
    audioModeReady = true;
  } catch (err) {
    console.warn('BellNest: setAudioMode failed.', err);
  }
}

// Play the finish sound. Resolves quietly on any error.
export async function playFinishSound(selectedSound, soundEnabled) {
  try {
    if (!soundEnabled) return;
    if (!selectedSound || selectedSound === 'silent') return;
    if (!Audio) return;

    const asset = SOUND_ASSETS[selectedSound];
    if (!asset) return;

    await ensureAudioMode();

    const { sound } = await Audio.Sound.createAsync(asset, {
      shouldPlay: true,
      volume: 1.0,
    });

    // Unload after it finishes so we don't leak players.
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status && status.didJustFinish) {
        sound.unloadAsync().catch(() => {});
      }
    });
  } catch (err) {
    // Audio playback failure must never crash the timer.
    console.warn('BellNest: playFinishSound failed.', err);
  }
}

// Calm, short vibration pattern (not aggressive / not repeating).
export function vibrateFinish(vibrationEnabled) {
  try {
    if (!vibrationEnabled) return;
    if (Platform.OS === 'android') {
      // wait, vibrate, pause, vibrate — gentle double pulse, no repeat.
      Vibration.vibrate([0, 280, 160, 280]);
    } else {
      Vibration.vibrate();
    }
  } catch (err) {
    // Vibration may be unavailable on some devices — ignore.
    console.warn('BellNest: vibrate failed.', err);
  }
}

export function cancelVibration() {
  try {
    Vibration.cancel();
  } catch (err) {
    // ignore
  }
}
