import { useCallback, useEffect, useState } from 'react';

export type UISoundKind =
  | 'tap'
  | 'favorite'
  | 'unlike'
  | 'addService'
  | 'confirm'
  | 'success'
  | 'notify'
  | 'error';

const STORAGE_KEY = 'rinsely_ui_sounds_v1';

let sharedAudioCtx: AudioContext | null = null;
const lastPlayedAt: Partial<Record<UISoundKind, number>> = {};

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function readStoredPreference(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === '0' || val === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

export function playUISoundEffect(kind: UISoundKind, enabled = readStoredPreference()): void {
  if (!enabled) return;

  // Throttle repeated sounds cleanly
  const nowMs = Date.now();
  const minGap = kind === 'tap' ? 45 : 70;
  if ((lastPlayedAt[kind] ?? 0) + minGap > nowMs) return;
  lastPlayedAt[kind] = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freqStart: number,
    freqEnd: number,
    duration: number,
    gainPeak: number,
    type: OscillatorType = 'sine',
    delay = 0
  ) => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + duration);
      }
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + delay + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.015);
    } catch {
      // Ignore audio errors on restricted devices
    }
  };

  switch (kind) {
    case 'tap':
      playTone(540, 320, 0.045, 0.025, 'sine');
      break;
    case 'favorite':
      playTone(520, 780, 0.09, 0.04, 'sine');
      playTone(780, 1040, 0.07, 0.02, 'triangle', 0.04);
      break;
    case 'unlike':
      playTone(460, 300, 0.065, 0.022, 'sine');
      break;
    case 'addService':
      playTone(620, 860, 0.065, 0.03, 'triangle');
      break;
    case 'confirm':
      playTone(523.25, 523.25, 0.09, 0.032, 'sine');
      playTone(659.25, 659.25, 0.14, 0.036, 'sine', 0.065);
      break;
    case 'success':
      playTone(523.25, 523.25, 0.12, 0.034, 'sine');
      playTone(659.25, 659.25, 0.12, 0.032, 'sine', 0.07);
      playTone(783.99, 783.99, 0.22, 0.038, 'sine', 0.14);
      break;
    case 'notify':
      playTone(698.46, 698.46, 0.12, 0.024, 'sine');
      break;
    case 'error':
      playTone(260, 190, 0.14, 0.03, 'triangle');
      break;
  }
}

export function setGlobalUISoundEnabled(next: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('rinsely:sound-pref', { detail: next }));
}

export function useUISound() {
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(readStoredPreference);

  useEffect(() => {
    const onPrefChange = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      setSoundEnabledState(Boolean(custom.detail));
    };
    window.addEventListener('rinsely:sound-pref', onPrefChange);
    return () => window.removeEventListener('rinsely:sound-pref', onPrefChange);
  }, []);

  const setSoundEnabled = useCallback((next: boolean) => {
    setSoundEnabledState(next);
    setGlobalUISoundEnabled(next);
    if (next) {
      playUISoundEffect('tap', true);
    }
  }, []);

  const play = useCallback(
    (kind: UISoundKind) => {
      playUISoundEffect(kind, soundEnabled);
    },
    [soundEnabled]
  );

  return { soundEnabled, setSoundEnabled, play };
}
