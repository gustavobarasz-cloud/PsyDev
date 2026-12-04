import type { PracticeHandoffPayload } from "./types";

/**
 * Hands context straight into PsyDev's in-memory Practice runner without page reloads.
 */
export function handoffToPractice(payload: PracticeHandoffPayload): void {
  const fn = window.App?._ux?.handoff;
  if (typeof fn === "function") {
    fn(payload);
    return;
  }
  const fallbackGo = window.App?.ui?.go;
  if (typeof fallbackGo === "function") {
    fallbackGo(payload.route);
  }
}

let sharedAudioCtx: AudioContext | null = null;

/**
 * Plays a subtle woodblock/aperture detent click when crossing the agency threshold.
 */
export function playDetentClick(opening: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtor();
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume();
    }
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(opening ? 540 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(opening ? 820 : 190, now + 0.065);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  } catch {
    // Web Audio may be blocked before user gesture or unavailable; fail silently.
  }
}
