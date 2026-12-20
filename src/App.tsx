/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  ASSETS,
  BG_COLOR,
  CLIP_A_LAST_TIME,
  CLIP_B_END_TIME,
  CLIP_C_END_TIME,
  FPS,
  LABELS,
  TAGS,
  clamp,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  seg,
  smoothstep,
  type ClipKey,
} from './story/constants';
import { FilmFrameCache } from './story/frameCache';
import { type CartEntry, type MenuItem } from './story/menuData';
import { LANG_OPTIONS, TRANSLATIONS, type Lang } from './story/i18n';
import { Overlays, type ActiveOverlay } from './components/Overlays';

interface LenisInstance {
  raf: (time: number) => void;
  stop: () => void;
  start: () => void;
  scrollTo: (
    target: number | string | HTMLElement,
    options?: {
      duration?: number;
      easing?: (t: number) => number;
      immediate?: boolean;
    }
  ) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    Lenis?: new (options?: {
      duration?: number;
      easing?: (t: number) => number;
      smoothWheel?: boolean;
      autoRaf?: boolean;
    }) => LenisInstance;
  }
}

function Flame({ left }: { left: string }) {
  return (
    <svg
      className="flame-svg"
      style={{ left }}
      viewBox="0 0 12 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 0c1 3 5 5 5 9.5A5 5 0 0 1 1 9.5C1 7 3 6 3 3.5 4.5 5 4.8 6 5 7 6 5 6.5 3 6 0z"
        fill="#E3B23C"
      />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 22 12" fill="none" aria-hidden="true">
      <path
        d="M0 6h20M15 1l5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function App() {
  const storyRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const s1aRef = useRef<HTMLDivElement>(null);
  const s1bRef = useRef<HTMLDivElement>(null);
  const s2tRef = useRef<HTMLDivElement>(null);
  const s3tRef = useRef<HTMLDivElement>(null);
  const dashRef = useRef<HTMLDivElement>(null);
  const dash0Ref = useRef<HTMLSpanElement>(null);
  const dash1Ref = useRef<HTMLSpanElement>(null);

  const prevArrowRef = useRef<HTMLButtonElement>(null);
  const nextArrowRef = useRef<HTMLButtonElement>(null);

  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const labelWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);

  const lenisRef = useRef<LenisInstance | null>(null);
  const stageHRef = useRef<number>(810);
  const isMobileRef = useRef<boolean>(false);
  const toastTimerRef = useRef<number | undefined>(undefined);

  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem('ember-bun-lang');
      if (saved === 'en' || saved === 'uz' || saved === 'ru') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem('ember-bun-lang', lang);
    } catch {
      // ignore storage errors
    }
    // Re-measure label widths after switching language (especially on narrow phones)
    const id = requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
    return () => cancelAnimationFrame(id);
  }, [lang]);

  const [overlay, setOverlay] = useState<ActiveOverlay>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem('ember-bun-cart');
      return saved ? (JSON.parse(saved) as CartEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('ember-bun-cart', JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (overlay) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      lenis?.start();
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [overlay]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  };

  const handleAddItem = (item: MenuItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((entry) => entry.item.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { item, qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { item, qty: 1 }];
    });
    const locName = TRANSLATIONS[lang].items[item.id]?.name ?? item.name;
    showToast(TRANSLATIONS[lang].drawers.addedToast(locName));
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.item.id === id ? { ...entry, qty: entry.qty + delta } : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const openPanel = (next: ActiveOverlay) => (e: MouseEvent<HTMLElement>) => {
    e.preventDefault();
    setOverlay(next);
  };

  const handleBrandClick = (e: MouseEvent<HTMLElement>) => {
    e.preventDefault();
    setOverlay(null);
    scrollToProgress(0);
  };

  const scrollToProgress = (targetS: number) => {
    const H = stageHRef.current;
    const span = isMobileRef.current ? 5.2 * H : 6 * H;
    const targetY = clamp(targetS, 0, 1) * span;
    if (lenisRef.current) {
      lenisRef.current.start();
      lenisRef.current.scrollTo(targetY, {
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const story = storyRef.current;
    const plate = plateRef.current;
    if (!canvas || !stage || !story || !plate) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let W = window.innerWidth;
    let H = stage.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let u = Math.min(W / 1440, H / 810);
    let isMobile = W <= 820;

    let dirty = true;
    let lastScrollY = window.scrollY;
    let scrollDir = 1;
    let introStarted = false;
    let introStartMs = 0;
    let introDone = reducedMotion;
    let startStillImg: HTMLImageElement | null = null;
    let s3BottomMobile = 210;

    const markDirty = () => {
      dirty = true;
    };

    const cache = new FilmFrameCache(markDirty);

    // Load start still for immediate display before Clip A decodes
    const still = new Image();
    still.crossOrigin = 'anonymous';
    still.referrerPolicy = 'no-referrer';
    still.onload = () => {
      startStillImg = still;
      dirty = true;
    };
    still.src = ASSETS.startStill;

    // Ensure plate loads with CORS
    plate.crossOrigin = 'anonymous';
    plate.src = ASSETS.plate;

    const measureLayout = () => {
      W = window.innerWidth;
      H = stage.clientHeight || window.innerHeight;
      isMobile = W <= 820;
      isMobileRef.current = isMobile;
      stageHRef.current = H;
      u = isMobile ? 1 : Math.min(W / 1440, H / 810);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      document.documentElement.style.setProperty('--u', isMobile ? '1px' : `${u}px`);

      const totalH = H + (isMobile ? 5.2 * H : 6 * H);
      story.style.height = `${Math.round(totalH)}px`;

      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;

      // Measure section 3 copy bottom on mobile for vertical plate centering
      if (isMobile && s3tRef.current) {
        const h = s3tRef.current.offsetHeight;
        if (h > 0) {
          s3BottomMobile = 84 + h;
        }
      }

      // Position plate element
      const plateRect = getPlateRect();
      plate.style.left = `${plateRect.x}px`;
      plate.style.top = `${plateRect.y}px`;
      plate.style.width = `${plateRect.w}px`;
      plate.style.height = `${plateRect.h}px`;

      // Position section 2 labels
      positionLabels();

      // Position section 3 tags relative to plate
      positionTags(plateRect);

      dirty = true;
    };

    const getPlateRect = () => {
      if (isMobile) {
        const w = 1.04 * W;
        const h = w * (9 / 16);
        const x = (W - w) / 2;
        const topBound = s3BottomMobile + 24;
        const botBound = H - 70;
        const y = topBound + (botBound - topBound - h) / 2;
        return { x, y, w, h };
      }
      // Full-screen cover scaling while keeping all six tags and plinth tops unclipped
      const coverScale = Math.max(W / 1440, H / 810);
      const coverW = 1440 * coverScale;
      const maxTagSafeW = Math.max(1440 * u, (W - 84) / 0.8014);
      const maxPlinthSafeW = Math.max(1440 * u, (H / 0.89) * (16 / 9));
      const w = Math.min(coverW, maxTagSafeW, maxPlinthSafeW);
      const h = w * (9 / 16);
      return {
        x: (W - w) / 2,
        y: (H - h) / 2,
        w,
        h,
      };
    };

    const getFilmRect = (s: number) => {
      const k2 = easeInOutCubic(seg(s, 0.02, 0.14));
      if (isMobile) {
        const fw = 2.2 * W;
        const fh = fw * (9 / 16);
        const cx = lerp(0.5 * W, 0.385 * W, k2);
        const cy = lerp(0.5 * H, 0.53 * H, k2);
        return {
          x: cx - 0.485 * fw,
          y: cy - 0.5 * fh,
          w: fw,
          h: fh,
        };
      }
      const fw = lerp(1394, 1477, k2) * u;
      const fh = fw * (9 / 16);
      const fy = H / 2 + lerp(-431, -374, k2) * u;
      const fx = W / 2 + lerp(4, -16, k2) * u - lerp(0.492, 0.48, k2) * fw;
      return { x: fx, y: fy, w: fw, h: fh };
    };

    const positionLabels = () => {
      const s2Film = isMobile ? getFilmRect(1) : null;
      LABELS.forEach((lab, i) => {
        const el = labelRefs.current[i];
        const lineEl = labelLineRefs.current[i];
        const wordEl = labelWordRefs.current[i];
        if (!el || !lineEl) return;

        if (isMobile && s2Film) {
          const px = s2Film.x + lab.mx * s2Film.w;
          const py = s2Film.y + lab.my * s2Film.h;
          let lineStart = px + 7;
          const targetEnd = 0.655 * W;
          const wordWidth = wordEl ? wordEl.getBoundingClientRect().width || 88 : 88;
          const gap = 7;
          let lineW = Math.max(10, targetEnd - lineStart);
          const overflow = lineStart + lineW + gap + wordWidth - (W - 10);
          if (overflow > 0) {
            lineStart = Math.max(W * 0.48, lineStart - overflow);
          }
          lineW = Math.max(8, Math.min(lineW, W - 10 - wordWidth - gap - lineStart));

          el.style.left = `${lineStart}px`;
          el.style.top = `${py}px`;
          lineEl.style.width = `${lineW}px`;
        } else {
          const lineStart = W / 2 + (lab.dxStart - 720) * u;
          const lineW = (960 - lab.dxStart) * u;
          const top = H / 2 + (lab.dy - 405) * u;
          el.style.left = `${lineStart}px`;
          el.style.top = `${top}px`;
          lineEl.style.width = `${lineW}px`;
        }
      });
    };

    const positionTags = (plateRect: { x: number; y: number; w: number; h: number }) => {
      TAGS.forEach((tag, i) => {
        const el = tagRefs.current[i];
        if (!el) return;
        const left = plateRect.x + tag.x * plateRect.w;
        const top = plateRect.y + tag.y * plateRect.h;
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
      });
    };

    const drawFrameWithStretch = (
      img: CanvasImageSource & { width: number; height: number },
      x: number,
      y: number,
      w: number,
      h: number,
      alpha: number
    ) => {
      if (alpha <= 0.001) return;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, x, y, w, h);
      if (y > 0) {
        const sh = img.height;
        const srcRows = Math.max(1, sh * (2 / 900));
        ctx.drawImage(img, 0, 0, img.width, srcRows, x, 0, w, y + 1);
      }
      ctx.globalAlpha = 1;
    };

    const applySideBottomFeather = (x: number, y: number, w: number, h: number) => {
      const fSize = Math.max(40, 0.04 * w);
      const right = x + w;
      const bottom = y + h;

      // Solid outside left, right, and bottom
      ctx.fillStyle = BG_COLOR;
      if (x > 0) ctx.fillRect(0, 0, Math.ceil(x + 1), H);
      if (right < W) ctx.fillRect(Math.floor(right - 1), 0, Math.ceil(W - right + 2), H);
      if (bottom < H) ctx.fillRect(0, Math.floor(bottom - 1), W, Math.ceil(H - bottom + 2));

      // Left feather
      const leftGrad = ctx.createLinearGradient(x, 0, x + fSize, 0);
      leftGrad.addColorStop(0, BG_COLOR);
      leftGrad.addColorStop(1, 'rgba(17, 14, 9, 0)');
      ctx.fillStyle = leftGrad;
      ctx.fillRect(x, 0, fSize, H);

      // Right feather
      const rightGrad = ctx.createLinearGradient(right, 0, right - fSize, 0);
      rightGrad.addColorStop(0, BG_COLOR);
      rightGrad.addColorStop(1, 'rgba(17, 14, 9, 0)');
      ctx.fillStyle = rightGrad;
      ctx.fillRect(right - fSize, 0, fSize, H);

      // Bottom feather
      const botGrad = ctx.createLinearGradient(0, bottom, 0, bottom - fSize);
      botGrad.addColorStop(0, BG_COLOR);
      botGrad.addColorStop(1, 'rgba(17, 14, 9, 0)');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, bottom - fSize, W, fSize);
    };

    const setVisOpacity = (el: HTMLElement | null, opacity: number) => {
      if (!el) return;
      const o = clamp(opacity, 0, 1);
      el.style.opacity = o.toFixed(4);
      el.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
    };

    const updateUI = (s: number) => {
      // Section 1 blocks
      const s1Op = 1 - smoothstep(seg(s, 0.02, 0.085));
      const s1Lift = -seg(s, 0, 0.1) * 60 * u;
      if (s1aRef.current) {
        setVisOpacity(s1aRef.current, s1Op);
        s1aRef.current.style.transform = `translate3d(0, ${s1Lift.toFixed(2)}px, 0)`;
      }
      if (s1bRef.current) {
        setVisOpacity(s1bRef.current, s1Op);
        s1bRef.current.style.transform = `translate3d(0, ${s1Lift.toFixed(2)}px, 0)`;
      }

      // Section 2 title
      if (s2tRef.current) {
        const inOp = smoothstep(seg(s, 0.06, 0.12));
        const inY = (1 - easeOutCubic(seg(s, 0.06, 0.13))) * 26 * u;
        const outOp = 1 - smoothstep(seg(s, 0.6, 0.72));
        const outY = -easeInOutCubic(seg(s, 0.6, 0.72)) * 0.28 * H;
        setVisOpacity(s2tRef.current, inOp * outOp);
        s2tRef.current.style.transform = `translate3d(-50%, ${(inY + outY).toFixed(2)}px, 0)`;
      }

      // Section 2 labels (i = 0..3)
      const labOut = 1 - smoothstep(seg(s, 0.555, 0.585));
      LABELS.forEach((_lab, i) => {
        const el = labelRefs.current[i];
        const lineEl = labelLineRefs.current[i];
        const p = seg(s, 0.36 + 0.012 * i, 0.4 + 0.012 * i);
        const op = smoothstep(p) * labOut;
        setVisOpacity(el, op);
        if (lineEl) {
          const scaleX = lerp(0.2, 1, easeOutCubic(p));
          lineEl.style.transform = `scaleX(${scaleX.toFixed(4)})`;
        }
      });

      // Arrows (desktop only; CSS hides on mobile)
      const arrowOp = smoothstep(seg(s, 0.1, 0.14)) * (1 - smoothstep(seg(s, 0.58, 0.66)));
      setVisOpacity(prevArrowRef.current, arrowOp);
      setVisOpacity(nextArrowRef.current, arrowOp);

      // Dashes
      const dashOp = 1 - smoothstep(seg(s, 0.68, 0.76));
      setVisOpacity(dashRef.current, dashOp);
      const isSecondActive = s >= 0.08;
      if (dash0Ref.current) dash0Ref.current.classList.toggle('active', !isSecondActive);
      if (dash1Ref.current) dash1Ref.current.classList.toggle('active', isSecondActive);

      // Plate opacity
      const plateOp = smoothstep(seg(s, 0.765, 0.845));
      setVisOpacity(plate, plateOp);

      // Section 3 copy
      if (s3tRef.current) {
        const p = seg(s, 0.8, 0.88);
        setVisOpacity(s3tRef.current, smoothstep(p));
        const y = (1 - easeOutCubic(p)) * 30 * u;
        s3tRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      }

      // Section 3 tags (i = 0..5)
      TAGS.forEach((_tag, i) => {
        const el = tagRefs.current[i];
        if (!el) return;
        const p = seg(s, 0.83 + 0.01 * i, 0.89 + 0.01 * i);
        setVisOpacity(el, smoothstep(p));
        const y = (1 - easeOutCubic(p)) * 10;
        el.style.transform = `translate3d(-50%, calc(-50% + ${y.toFixed(2)}px), 0)`;
      });
    };

    const getTimelineState = (s: number, now: number): { clip: ClipKey; t: number } => {
      if (s > 0) {
        introDone = true;
      }

      if (s === 0) {
        if (introDone || reducedMotion) {
          return { clip: 'A', t: CLIP_A_LAST_TIME };
        }
        if (!introStarted) {
          return { clip: 'A', t: 0 };
        }
        const elapsed = (now - introStartMs) / 1000;
        if (elapsed >= 4.2) {
          introDone = true;
          return { clip: 'A', t: CLIP_A_LAST_TIME };
        }
        return { clip: 'A', t: Math.max(0, elapsed) };
      }

      if (s <= 0.3) {
        return { clip: 'B', t: lerp(0, 2.0, s / 0.3) };
      }
      if (s <= 0.4) {
        const uSeg = (s - 0.3) / 0.1;
        return { clip: 'B', t: lerp(2.0, CLIP_B_END_TIME, easeOutCubic(uSeg)) };
      }
      if (s <= 0.55) {
        return { clip: 'B', t: CLIP_B_END_TIME };
      }
      if (s <= 0.75) {
        return { clip: 'C', t: lerp(0, CLIP_C_END_TIME, (s - 0.55) / 0.2) };
      }
      return { clip: 'C', t: CLIP_C_END_TIME };
    };

    const renderFilm = (s: number, now: number) => {
      const { clip, t } = getTimelineState(s, now);
      const framePos = t * FPS;
      const i0 = Math.floor(framePos);
      const frac = framePos - i0;

      cache.beginDraw();
      cache.prefetch(clip, i0, scrollDir);

      // Resolve primary frame with clean fallback chain (never blank)
      let img0: (CanvasImageSource & { width: number; height: number }) | null =
        cache.getFrame(clip, i0);
      let img1: ImageBitmap | null = null;
      let isFallbackClip = false;

      if (img0) {
        if (frac > 0.005) {
          const exact0 = cache.getExactFrame(clip, i0);
          const exact1 = cache.getExactFrame(clip, i0 + 1);
          if (exact0 && exact1 && exact0 !== exact1) {
            img0 = exact0;
            img1 = exact1;
          }
        }
      } else {
        isFallbackClip = true;
        if (clip === 'C') {
          img0 = cache.getLastFrame('B') || cache.getLastFrame('A') || startStillImg;
        } else if (clip === 'B') {
          img0 = cache.getLastFrame('A') || startStillImg;
        } else {
          img0 = startStillImg;
        }
      }

      const filmRect = getFilmRect(s);
      const land = easeInOutCubic(seg(s, 0.75, 0.85));

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (land > 0) {
        // Transparent canvas so line-up plate dissolves in behind the burger
        ctx.clearRect(0, 0, W, H);

        if (img0) {
          const plateRect = getPlateRect();
          const k = (0.151 * plateRect.w) / (0.346 * filmRect.w);
          const targetCx = plateRect.x + 0.4155 * plateRect.w;
          const targetCy =
            plateRect.y + 0.808 * plateRect.h - (0.833 - 0.53) * filmRect.h * k;

          const startCx = filmRect.x + 0.493 * filmRect.w;
          const startCy = filmRect.y + 0.53 * filmRect.h;

          const curScale = lerp(1, k, land);
          const curCx = lerp(startCx, targetCx, land);
          const curCy = lerp(startCy, targetCy, land);

          const drawW = filmRect.w * curScale;
          const drawH = filmRect.h * curScale;
          const drawX = curCx - 0.493 * drawW;
          const drawY = curCy - 0.53 * drawH;

          ctx.globalAlpha = 1;
          ctx.drawImage(img0, drawX, drawY, drawW, drawH);
          if (img1 && frac > 0.005) {
            ctx.globalAlpha = frac;
            ctx.drawImage(img1, drawX, drawY, drawW, drawH);
            ctx.globalAlpha = 1;
          }

          // Cut burger out of its stage with soft elliptical mask
          const mask = clamp(land * 3, 0, 1);
          const radScale = lerp(3, 1, mask);
          const rx = Math.max(1, 0.2 * drawW * radScale);
          const ry = Math.max(1, 0.36 * drawH * radScale);

          ctx.save();
          ctx.globalCompositeOperation = 'destination-in';
          ctx.translate(curCx, curCy);
          ctx.scale(rx, ry);
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
          grad.addColorStop(0.8, 'rgba(0, 0, 0, 1)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(
            (-curCx - 20) / rx,
            (-curCy - 20) / ry,
            (W + 40) / rx,
            (H + 40) / ry
          );
          ctx.restore();
        }
      } else {
        // Normal stage drawing: solid stage bg + frame + top stretch + seam dissolve + feather
        ctx.fillStyle = BG_COLOR;
        ctx.fillRect(0, 0, W, H);

        if (img0) {
          drawFrameWithStretch(img0, filmRect.x, filmRect.y, filmRect.w, filmRect.h, 1);
          if (img1 && frac > 0.005) {
            drawFrameWithStretch(
              img1,
              filmRect.x,
              filmRect.y,
              filmRect.w,
              filmRect.h,
              frac
            );
          }

          // Seam dissolve for first 0.5 s of clip B and clip C
          if (!isFallbackClip && clip === 'B' && t < 0.5) {
            const seamAlpha = 1 - smoothstep(t / 0.5);
            const prevLast = cache.getLastFrame('A');
            if (prevLast && seamAlpha > 0.001) {
              drawFrameWithStretch(
                prevLast,
                filmRect.x,
                filmRect.y,
                filmRect.w,
                filmRect.h,
                seamAlpha
              );
            }
          } else if (!isFallbackClip && clip === 'C' && t < 0.5) {
            const seamAlpha = 1 - smoothstep(t / 0.5);
            const prevLast = cache.getLastFrame('B');
            if (prevLast && seamAlpha > 0.001) {
              drawFrameWithStretch(
                prevLast,
                filmRect.x,
                filmRect.y,
                filmRect.w,
                filmRect.h,
                seamAlpha
              );
            }
          }
        }

        applySideBottomFeather(filmRect.x, filmRect.y, filmRect.w, filmRect.h);
      }

      ctx.restore();
    };

    // Init Lenis smooth scrolling (1.1.13 ignores autoRaf, so drive manually in rAF)
    if (window.Lenis && !reducedMotion) {
      lenisRef.current = new window.Lenis({
        duration: 1.35,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
    }

    // Staggered reveal after fonts load
    let failsafeTimer: number | undefined;
    const runReveal = () => {
      const nodes = document.querySelectorAll<HTMLElement>('.reveal');
      if (reducedMotion) {
        nodes.forEach((el) => {
          el.style.opacity = '1';
          el.style.transform = 'none';
        });
        return;
      }
      nodes.forEach((el, i) => {
        el.animate(
          [
            { opacity: 0, transform: 'translateY(16px)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: 1000,
            easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
            fill: 'forwards',
            delay: 150 + 80 * i,
          }
        );
      });
      failsafeTimer = window.setTimeout(() => {
        nodes.forEach((el) => {
          el.style.opacity = '1';
        });
      }, 2600);
    };

    let cancelled = false;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      if (cancelled) return;
      measureLayout();
      runReveal();
    });

    // Decode clip A fully (15 s timeout inside cache.start()), then start intro clock
    cache.start().then(() => {
      if (cancelled) return;
      if (!reducedMotion && !introDone) {
        introStarted = true;
        introStartMs = performance.now();
        dirty = true;
      }
    });

    measureLayout();

    const onResize = () => {
      measureLayout();
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measureLayout());
      ro.observe(stage);
    }

    let prevS = -1;
    let rafId = 0;

    const tick = (now: number) => {
      if (cancelled) return;

      if (lenisRef.current) {
        lenisRef.current.raf(now);
      }

      const sy = window.scrollY;
      if (sy !== lastScrollY) {
        scrollDir = sy > lastScrollY ? 1 : -1;
        lastScrollY = sy;
      }

      const span = isMobile ? 5.2 * H : 6 * H;
      const s = span > 0 ? clamp(sy / span, 0, 1) : 0;

      const introPlaying = introStarted && !introDone && !reducedMotion && s === 0;
      if (dirty || Math.abs(s - prevS) > 0.00001 || introPlaying) {
        dirty = false;
        prevS = s;
        updateUI(s);
        renderFilm(s, now);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (failsafeTimer) window.clearTimeout(failsafeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      if (ro) ro.disconnect();
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      cache.destroy();
    };
  }, []);

  return (
    <>
      <nav id="nav" aria-label="Main navigation">
        <button
          type="button"
          className="nav-burger"
          aria-label={t.nav.openMenu}
          onClick={openPanel({ type: 'nav' })}
        >
          <span />
          <span />
          <span />
        </button>

        <a href="/" className="nav-wordmark-sm" onClick={handleBrandClick}>
          EMBER{' '}
          <span className="flame-anchor">
            &amp;
            <Flame left="0.05em" />
          </span>{' '}
          BUN
        </a>

        <a
          href="/"
          className="nav-logo-center"
          onClick={handleBrandClick}
          aria-label="Ember & Bun"
        >
          EMB
          <span className="flame-anchor">
            E
            <Flame left="0.12em" />
          </span>
          R{' '}
          <span className="flame-anchor">
            &amp;
            <Flame left="0.05em" />
          </span>{' '}
          BUN
        </a>

        <div className="nav-links">
          <a
            href="/"
            className="nav-link"
            onClick={openPanel({ type: 'menu', category: 'burgers' })}
          >
            {t.nav.burgers}
          </a>
          <a
            href="/"
            className="nav-link"
            onClick={openPanel({ type: 'menu', category: 'sides' })}
          >
            {t.nav.sides}
          </a>
          <a
            href="/"
            className="nav-link"
            onClick={openPanel({ type: 'menu', category: 'drinks' })}
          >
            {t.nav.drinks}
          </a>
        </div>

        <a href="/" className="nav-order" onClick={openPanel({ type: 'order' })}>
          {t.nav.orderNow}
        </a>

        <button
          type="button"
          className="nav-search"
          aria-label={t.nav.search}
          onClick={openPanel({ type: 'search' })}
        >
          <svg viewBox="0 0 26 26" fill="none" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="7" stroke="currentColor" strokeWidth="1.8" />
            <line
              x1="16"
              y1="16"
              x2="22"
              y2="22"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </nav>

      {/* Quiet bottom-left language switcher (EN / UZ / RU) */}
      <div id="lang-switch" role="group" aria-label={t.drawers.language}>
        {LANG_OPTIONS.map((opt, idx) => (
          <span key={opt.code} className="lang-item">
            {idx > 0 && (
              <span className="lang-sep" aria-hidden="true">
                /
              </span>
            )}
            <button
              type="button"
              className={`lang-btn ${lang === opt.code ? 'active' : ''}`}
              aria-pressed={lang === opt.code}
              onClick={() => setLang(opt.code)}
            >
              {opt.label}
            </button>
          </span>
        ))}
      </div>

      <button
        type="button"
        id="chat"
        aria-label={t.nav.contact}
        onClick={() =>
          setOverlay((cur) => (cur?.type === 'chat' ? null : { type: 'chat' }))
        }
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z"
            stroke="#17130F"
            strokeWidth="1.9"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <main id="story" ref={storyRef}>
        <div id="stage" ref={stageRef}>
          <img
            id="plate"
            ref={plateRef}
            alt="Six gourmet burgers on dark stone plinths: classic cheeseburger, bacon, mushroom-truffle, crispy chicken, jalapeño fire, and garden"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
          />

          <canvas id="cv" ref={canvasRef} />

          {/* Section 1 Copy */}
          <div className="ui" id="u1">
            <div id="s1a" ref={s1aRef}>
              <p className="eb reveal">{t.s1.eyebrow}</p>
              <h1 className="h reveal">
                {t.s1.leftLines[0]}
                <br />
                {t.s1.leftLines[1]}
                <br />
                {t.s1.leftLines[2]}
              </h1>
              <a href="/" className="btn reveal" onClick={openPanel({ type: 'order' })}>
                <span>{t.s1.orderNow}</span>
                <ArrowIcon />
              </a>
            </div>

            <div id="s1b" ref={s1bRef}>
              <h2 className="h reveal">
                {t.s1.rightLines[0]}
                <br />
                {t.s1.rightLines[1]}
              </h2>
              <p className="p reveal">
                {t.s1.bodyLines[0]}
                <br />
                {t.s1.bodyLines[1]}
                <br />
                {t.s1.bodyLines[2]}
                <br />
                {t.s1.bodyLines[3]}
              </p>
              <a
                href="/"
                className="btn s1b-btn reveal"
                onClick={openPanel({ type: 'order' })}
              >
                <span>{t.s1.orderNow}</span>
                <ArrowIcon />
              </a>
            </div>
          </div>

          {/* Section 2 Copy, Layer Labels & Arrows */}
          <div className="ui" id="u2">
            <div id="s2t" ref={s2tRef}>
              <p className="eb">{t.s2.eyebrow}</p>
              <h2 className="h">{t.s2.headline}</h2>
            </div>

            {LABELS.map((lab, i) => (
              <div
                key={lab.text}
                className="lab"
                ref={(el) => {
                  labelRefs.current[i] = el;
                }}
              >
                <span
                  className="lab-line"
                  ref={(el) => {
                    labelLineRefs.current[i] = el;
                  }}
                />
                <span
                  className="lab-word"
                  ref={(el) => {
                    labelWordRefs.current[i] = el;
                  }}
                >
                  {t.s2.labels[i]}
                </span>
              </div>
            ))}

            <button
              type="button"
              ref={prevArrowRef}
              className="arrow-btn arrow-prev"
              aria-label={t.s2.prev}
              onClick={() => scrollToProgress(0.3)}
            >
              <svg viewBox="0 0 26 44" fill="none" aria-hidden="true">
                <path
                  d="M24 2L3 22l21 20"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              type="button"
              ref={nextArrowRef}
              className="arrow-btn arrow-next"
              aria-label={t.s2.next}
              onClick={() => scrollToProgress(0.4)}
            >
              <svg viewBox="0 0 26 44" fill="none" aria-hidden="true">
                <path
                  d="M2 2l21 20L2 42"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {/* Section 3 Copy & Tags */}
          <div className="ui" id="u3">
            <div id="s3t" ref={s3tRef}>
              <h2 className="h">
                {t.s3.lines[0]}
                <br />
                {t.s3.lines[1]}
              </h2>
              <p className="s3-italic">{t.s3.italic}</p>
              <a
                href="/"
                className="btn btn-fill"
                onClick={openPanel({ type: 'menu', category: 'all' })}
              >
                <span>{t.s3.seeMenu}</span>
                <ArrowIcon />
              </a>
            </div>

            {TAGS.map((tag, i) => (
              <div
                key={tag.text}
                className="tag"
                ref={(el) => {
                  tagRefs.current[i] = el;
                }}
              >
                <span className="tag-word">{t.s3.tags[i]}</span>
                <span className="tag-tick" />
              </div>
            ))}
          </div>

          {/* Slider Dashes */}
          <div id="dash" ref={dashRef} aria-hidden="true">
            <span className="dash-bar active" ref={dash0Ref} />
            <span className="dash-bar" ref={dash1Ref} />
            <span className="dash-bar" />
          </div>
        </div>
      </main>

      <Overlays
        lang={lang}
        onLangChange={setLang}
        overlay={overlay}
        onClose={() => setOverlay(null)}
        onOpen={setOverlay}
        onJumpToSection={scrollToProgress}
        cart={cart}
        onAdd={handleAddItem}
        onUpdateQty={handleUpdateQty}
        onClearCart={handleClearCart}
        toast={toast}
        onViewOrderFromToast={() => {
          setToast(null);
          setOverlay({ type: 'order' });
        }}
      />
    </>
  );
}
