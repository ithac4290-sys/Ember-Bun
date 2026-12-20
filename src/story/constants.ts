export type ClipKey = 'A' | 'B' | 'C';

export const ASSETS = {
  clipA:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185835_f1253cbc-996a-490c-905d-677c6da14425.mp4',
  clipB:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185836_305ff7ff-0eaa-40a9-8ebd-80013923a8f3.mp4',
  clipC:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185838_789c527a-dfa7-4c0e-b4c7-0dfcd9f9d5cc.mp4',
  startStill:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_185633_233ef90f-8e7e-4053-b048-5912caa9ab42.png&w=1920&q=85',
  plate:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_185641_f515eecd-aa12-4321-bd19-745355e006db.png&w=1920&q=85',
} as const;

export const BG_COLOR = '#110E09';
export const FPS = 25;
export const CLIP_A_LAST_TIME = 4.24;
export const CLIP_B_END_TIME = 4.2;
export const CLIP_C_END_TIME = 3.3;

export const LABELS = [
  { text: 'BRIOCHE', dxStart: 874, dy: 239, mx: 0.612, my: 0.232 },
  { text: 'HOUSE SAUCE', dxStart: 866, dy: 335, mx: 0.595, my: 0.357 },
  { text: 'DOUBLE SMASH', dxStart: 898, dy: 531, mx: 0.617, my: 0.598 },
  { text: 'PICKLES', dxStart: 866, dy: 623, mx: 0.598, my: 0.710 },
] as const;

export const TAGS = [
  { text: 'CLASSIC', x: 0.0993, y: 0.479 },
  { text: 'BACON', x: 0.268, y: 0.421 },
  { text: 'TRUFFLE', x: 0.4174, y: 0.495 },
  { text: 'CHICKEN', x: 0.568, y: 0.321 },
  { text: 'FIRE', x: 0.720, y: 0.509 },
  { text: 'GARDEN', x: 0.8917, y: 0.396 },
] as const;

export function clamp(v: number, lo = 0, hi = 1): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function seg(v: number, a: number, b: number): number {
  return clamp((v - a) / (b - a), 0, 1);
}

export function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}
