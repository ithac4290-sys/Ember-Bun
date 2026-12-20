import { ASSETS, type ClipKey } from './constants';
import { createDecoderWorker } from './decoderWorker';

const MAX_LRU_BITMAPS = 60;

interface ClipStore {
  blobs: Map<number, Blob>;
  maxIdx: number;
  done: boolean;
  failed: boolean;
  totalExpected: number;
}

export class FilmFrameCache {
  private worker: Worker | null = null;
  private clips: Record<ClipKey, ClipStore> = {
    A: { blobs: new Map(), maxIdx: -1, done: false, failed: false, totalExpected: 106 },
    B: { blobs: new Map(), maxIdx: -1, done: false, failed: false, totalExpected: 106 },
    C: { blobs: new Map(), maxIdx: -1, done: false, failed: false, totalExpected: 106 },
  };
  private lru: Map<string, ImageBitmap> = new Map();
  private inFlight: Set<string> = new Set();
  private activeKeys: Set<string> = new Set();
  private onUpdate: () => void;
  private clipAResolve: (() => void) | null = null;
  private destroyed = false;

  constructor(onUpdate: () => void) {
    this.onUpdate = onUpdate;
  }

  private cacheKey(key: ClipKey, i: number): string {
    return `${key}:${i}`;
  }

  start(): Promise<void> {
    if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
      this.clips.A.failed = true;
      this.clips.B.failed = true;
      this.clips.C.failed = true;
      return Promise.resolve();
    }

    try {
      this.worker = createDecoderWorker();
    } catch {
      this.clips.A.failed = true;
      this.clips.B.failed = true;
      this.clips.C.failed = true;
      return Promise.resolve();
    }

    const clipAPromise = new Promise<void>((resolve) => {
      const timer = window.setTimeout(() => {
        if (this.clipAResolve) {
          this.clipAResolve = null;
          resolve();
        }
      }, 15000);

      this.clipAResolve = () => {
        window.clearTimeout(timer);
        this.clipAResolve = null;
        resolve();
      };
    });

    this.worker.onmessage = (ev: MessageEvent) => {
      if (this.destroyed) return;
      const msg = ev.data;
      if (!msg || !msg.key) return;
      const key = msg.key as ClipKey;
      const store = this.clips[key];
      if (!store) return;

      if (msg.type === 'frame') {
        const i = msg.i as number;
        const blob = msg.blob as Blob;
        store.blobs.set(i, blob);
        if (i > store.maxIdx) store.maxIdx = i;

        // Warm first frame of A and boundary seam frames immediately
        if (
          (key === 'A' && (i === 0 || i === 105)) ||
          (key === 'B' && (i === 0 || i === 105)) ||
          (key === 'C' && i === 0)
        ) {
          this.ensureBitmap(key, i);
        }

        this.onUpdate();
      } else if (msg.type === 'done') {
        store.done = true;
        if (typeof msg.total === 'number' && msg.total > 0) {
          store.totalExpected = msg.total;
        }
        // Pre-decode seam frames
        if (key === 'A' && store.maxIdx >= 0) {
          this.ensureBitmap('A', store.maxIdx);
          if (this.clipAResolve) this.clipAResolve();
        } else if (key === 'B' && store.maxIdx >= 0) {
          this.ensureBitmap('B', Math.min(105, store.maxIdx));
        }
        this.onUpdate();
      } else if (msg.type === 'error') {
        store.failed = true;
        if (key === 'A' && this.clipAResolve) {
          this.clipAResolve();
        }
        this.onUpdate();
      }
    };

    this.worker.onerror = () => {
      if (this.destroyed) return;
      if (this.clipAResolve) this.clipAResolve();
    };

    // Queue clip A first; after A resolves (or times out), decode B and C in background
    this.worker.postMessage({ key: 'A', url: ASSETS.clipA });

    return clipAPromise.then(() => {
      if (this.destroyed || !this.worker) return;
      this.worker.postMessage({ key: 'B', url: ASSETS.clipB });
      this.worker.postMessage({ key: 'C', url: ASSETS.clipC });
    });
  }

  hasFrames(key: ClipKey): boolean {
    return this.clips[key].blobs.size > 0;
  }

  getMaxIndex(key: ClipKey): number {
    return this.clips[key].maxIdx;
  }

  isDone(key: ClipKey): boolean {
    return this.clips[key].done;
  }

  beginDraw(): void {
    this.activeKeys.clear();
  }

  private touch(ck: string, bmp: ImageBitmap): ImageBitmap {
    this.lru.delete(ck);
    this.lru.set(ck, bmp);
    this.activeKeys.add(ck);
    return bmp;
  }

  private evictIfNeeded(): void {
    if (this.lru.size <= MAX_LRU_BITMAPS) return;
    for (const [k, bmp] of this.lru) {
      if (this.lru.size <= MAX_LRU_BITMAPS) break;
      if (this.activeKeys.has(k)) continue;
      // Never evict key seam frames (A last, B last)
      if (k === this.cacheKey('A', this.clips.A.maxIdx) || k === this.cacheKey('B', 105)) {
        continue;
      }
      this.lru.delete(k);
      try {
        bmp.close();
      } catch {
        // ignore close error
      }
    }
  }

  ensureBitmap(key: ClipKey, i: number): void {
    if (this.destroyed || i < 0) return;
    const blob = this.clips[key].blobs.get(i);
    if (!blob) return;
    const ck = this.cacheKey(key, i);
    if (this.lru.has(ck) || this.inFlight.has(ck)) return;

    this.inFlight.add(ck);
    createImageBitmap(blob)
      .then((bmp) => {
        this.inFlight.delete(ck);
        if (this.destroyed) {
          bmp.close();
          return;
        }
        this.lru.set(ck, bmp);
        this.evictIfNeeded();
        this.onUpdate();
      })
      .catch(() => {
        this.inFlight.delete(ck);
      });
  }

  prefetch(key: ClipKey, centerIdx: number, dir: number): void {
    const store = this.clips[key];
    if (store.maxIdx < 0) return;
    const behind = 3;
    const ahead = 8;
    const start = dir >= 0 ? centerIdx - behind : centerIdx - ahead;
    const end = dir >= 0 ? centerIdx + ahead : centerIdx + behind;

    // Prioritize exact center and immediate next first
    this.ensureBitmap(key, clampIdx(centerIdx, store.maxIdx));
    this.ensureBitmap(key, clampIdx(centerIdx + 1, store.maxIdx));

    for (let i = start; i <= end; i++) {
      if (i < 0 || i > store.maxIdx) continue;
      this.ensureBitmap(key, i);
    }
  }

  /**
   * Returns exact ImageBitmap if cached, or the last decoded bitmap before `i`.
   * Triggers decoding for `i` if the blob exists.
   */
  getFrame(key: ClipKey, i: number): ImageBitmap | null {
    const store = this.clips[key];
    if (store.maxIdx < 0) return null;
    const target = clampIdx(i, store.maxIdx);
    const ck = this.cacheKey(key, target);

    const exact = this.lru.get(ck);
    if (exact) {
      return this.touch(ck, exact);
    }

    this.ensureBitmap(key, target);

    // Search backwards for the last decoded frame before target
    for (let j = target - 1; j >= 0; j--) {
      const jk = this.cacheKey(key, j);
      const bmp = this.lru.get(jk);
      if (bmp) {
        return this.touch(jk, bmp);
      }
    }

    // If none before target, check slightly ahead so we never return null when frames exist
    for (let j = target + 1; j <= store.maxIdx; j++) {
      const jk = this.cacheKey(key, j);
      const bmp = this.lru.get(jk);
      if (bmp) {
        return this.touch(jk, bmp);
      }
    }

    return null;
  }

  getExactFrame(key: ClipKey, i: number): ImageBitmap | null {
    const store = this.clips[key];
    if (store.maxIdx < 0) return null;
    const target = clampIdx(i, store.maxIdx);
    const ck = this.cacheKey(key, target);
    const exact = this.lru.get(ck);
    if (exact) return this.touch(ck, exact);
    this.ensureBitmap(key, target);
    return null;
  }

  getLastFrame(key: ClipKey): ImageBitmap | null {
    const store = this.clips[key];
    if (store.maxIdx < 0) return null;
    return this.getFrame(key, Math.min(105, store.maxIdx));
  }

  destroy(): void {
    this.destroyed = true;
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    for (const bmp of this.lru.values()) {
      try {
        bmp.close();
      } catch {
        // ignore
      }
    }
    this.lru.clear();
    this.inFlight.clear();
    this.activeKeys.clear();
    this.clips.A.blobs.clear();
    this.clips.B.blobs.clear();
    this.clips.C.blobs.clear();
  }
}

function clampIdx(i: number, maxIdx: number): number {
  if (i < 0) return 0;
  if (i > maxIdx) return maxIdx;
  return i;
}
