"use client";

export type SfxKind = "click" | "snap" | "spin";

const STORAGE_KEY = "roe-sfx";
const listeners = new Set<(enabled: boolean) => void>();

let audioCtx: AudioContext | null = null;
let sfxEnabled = false;
let initialized = false;

function initFromStorage() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    sfxEnabled = localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    sfxEnabled = false;
  }
}

export function isSfxEnabled(): boolean {
  initFromStorage();
  return sfxEnabled;
}

export function setSfxEnabled(next: boolean): void {
  initFromStorage();
  sfxEnabled = next;
  try {
    localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
  } catch {
    // ignore storage failure
  }
  listeners.forEach((cb) => cb(sfxEnabled));
}

export function subscribeSfx(cb: (enabled: boolean) => void): () => void {
  initFromStorage();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSfx(kind: SfxKind): void {
  initFromStorage();
  if (!sfxEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (kind === "click") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.04);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.start(now);
    osc.stop(now + 0.05);
  } else if (kind === "snap") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.07);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.start(now);
    osc.stop(now + 0.1);
  } else {
    osc.type = "sine";
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.12);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.16);
  }
}
