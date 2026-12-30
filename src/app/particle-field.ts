// The night sky behind the page: twinkling stars, plus a pool of square particles
// that gather into the pixel picture of whichever section is on screen.
// Plain canvas code, started only in the browser.

import { ART, MAX_CELLS, RGB } from './pixel-art';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Target inside the picture, in pixel units; -1 means "drift as dust". */
  u: number;
  v: number;
  /** Resting place as dust, as a fraction of the screen. */
  dx: number;
  dy: number;
  c: RGB;
  tc: RGB;
  a: number;
  ta: number;
  /** 0 = dust size, 1 = picture size. */
  r: number;
  tr: number;
  /** Spring strength; varied so particles arrive at different times. */
  k: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  depth: number;
}

const DUST: RGB = [210, 245, 238];
const PER_CELL = 4;
/** Where the four particles of one pixel sit inside it. */
const SPOTS: [number, number][] = [
  [0.27, 0.27],
  [0.73, 0.27],
  [0.27, 0.73],
  [0.73, 0.73],
];

function shuffle<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export class ParticleField {
  private ctx: CanvasRenderingContext2D;
  private readonly parts: Particle[] = [];
  private stars: Star[] = [];
  private w = 0;
  private h = 0;
  private dpr = 1;
  private key = '';
  /** CSS selector of the box the picture is drawn in (looked up each frame, so re-rendered DOM is fine). */
  private where = '';
  private slot: HTMLElement | null = null;
  private cols = 1;
  private rows = 1;
  private raf = 0;
  private last = 0;
  private reduced = false;
  private readonly mouse = { x: -9999, y: -9999 };
  private readonly cleanups: (() => void)[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced = motion.matches;
    const onMotion = () => (this.reduced = motion.matches);
    const onResize = () => this.resize();
    const onMove = (e: PointerEvent) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    };
    const onLeave = () => {
      this.mouse.x = -9999;
      this.mouse.y = -9999;
    };
    motion.addEventListener('change', onMotion);
    addEventListener('resize', onResize);
    addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    this.cleanups.push(
      () => motion.removeEventListener('change', onMotion),
      () => removeEventListener('resize', onResize),
      () => removeEventListener('pointermove', onMove),
      () => document.documentElement.removeEventListener('pointerleave', onLeave),
    );

    this.resize();
    for (let i = 0; i < MAX_CELLS * PER_CELL; i++) {
      const dx = Math.random();
      const dy = Math.random();
      this.parts.push({
        x: dx * this.w,
        y: dy * this.h,
        vx: 0,
        vy: 0,
        u: -1,
        v: -1,
        dx,
        dy,
        c: [...DUST],
        tc: [...DUST],
        a: 0,
        ta: 0.25,
        r: 0,
        tr: 0,
        k: 0.022 + Math.random() * 0.04,
      });
    }

    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);
  }

  /** Gather the particles into picture `key`, drawn inside the element matching `where`. */
  show(key: string, where: string): void {
    if (key === this.key && where === this.where) return;
    const art = ART[key];
    if (!art) return;
    const first = this.key === '';
    const sameKey = key === this.key;
    this.key = key;
    this.where = where;
    this.slot = document.querySelector<HTMLElement>(where);
    if (sameKey) return; // same picture, new place: particles just follow

    this.cols = art.cols;
    this.rows = art.rows;
    const size = this.cellSize();
    const per = size < 7 ? 1 : size < 11 ? 2 : size < 15 ? 3 : PER_CELL;

    const targets: { u: number; v: number; c: RGB }[] = [];
    for (const cell of art.cells) {
      const spots = per === PER_CELL ? SPOTS : shuffle([...SPOTS]).slice(0, per);
      for (const [sx, sy] of spots) {
        targets.push({ u: cell.x + sx, v: cell.y + sy, c: cell.rgb });
      }
    }
    shuffle(targets);

    const order = shuffle(this.parts.map((_, i) => i));
    order.forEach((index, n) => {
      const p = this.parts[index];
      const t = targets[n];
      if (t) {
        p.u = t.u;
        p.v = t.v;
        p.tc = t.c;
        p.ta = 1;
        p.tr = 1;
      } else {
        p.u = -1;
        p.tc = DUST;
        p.ta = 0.22;
        p.tr = 0;
      }
      if (!first && !this.reduced) {
        const angle = Math.random() * Math.PI * 2;
        const force = 3 + Math.random() * 9;
        p.vx += Math.cos(angle) * force;
        p.vy += Math.sin(angle) * force;
      }
    });
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach((fn) => fn());
  }

  private cellSize(): number {
    if (!this.slot) return 0;
    const box = this.slot.getBoundingClientRect();
    return Math.min(box.width / this.cols, box.height / this.rows);
  }

  private resize(): void {
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = innerWidth;
    this.h = innerHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);

    const count = Math.min(320, Math.round((this.w * this.h) / 5200));
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() < 0.85 ? 1 : 2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.4,
      depth: 0.2 + Math.random() * 0.8,
    }));

    // The picture may now be a different size: lay its particles out again, without a burst.
    if (this.where && this.key) {
      const key = this.key;
      this.key = '';
      this.show(key, this.where);
    }
  }

  private frame(now: number): void {
    this.raf = requestAnimationFrame(this.frame);

    // A live reload can swap the canvas element; draw on the one that is on the page.
    if (!this.canvas.isConnected) {
      const next = document.querySelector<HTMLCanvasElement>('canvas.sky');
      if (!next) return;
      this.canvas = next;
      this.ctx = next.getContext('2d')!;
      this.resize();
    }
    if (this.where && !this.slot?.isConnected) {
      this.slot = document.querySelector<HTMLElement>(this.where);
    }

    const dt = this.last ? Math.min(2.5, (now - this.last) / 16.67) : 1;
    this.last = now;
    const { ctx, w, h, reduced } = this;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Stars drift up a little as the page scrolls, nearer ones faster.
    const scroll = scrollY;
    for (const s of this.stars) {
      const y = (((s.y * h - scroll * s.depth * 0.06) % h) + h) % h;
      const twinkle = reduced ? 0.7 : 0.45 + 0.55 * Math.sin(now * 0.001 * s.speed + s.phase);
      ctx.fillStyle = `rgba(214, 240, 255, ${(0.25 + 0.6 * Math.max(0, twinkle)) * s.depth})`;
      ctx.fillRect(s.x * w, y, s.size, s.size);
    }

    // Where the picture sits right now (it moves with the page).
    let ox = 0;
    let oy = 0;
    let cell = 0;
    if (this.slot) {
      const box = this.slot.getBoundingClientRect();
      cell = Math.min(box.width / this.cols, box.height / this.rows);
      ox = box.left + (box.width - cell * this.cols) / 2;
      oy = box.top + (box.height - cell * this.rows) / 2;
    }
    const artSize = Math.max(1.6, cell * 0.4);
    const damping = Math.pow(0.85, dt);
    const ease = 1 - Math.pow(0.92, dt);

    for (const p of this.parts) {
      let tx: number;
      let ty: number;
      if (p.u >= 0) {
        tx = ox + p.u * cell;
        ty = oy + p.v * cell;
        if (!reduced) ty += Math.sin(now * 0.0014 + p.u * 0.6) * 0.8;
      } else {
        tx = p.dx * w;
        ty = p.dy * h;
      }

      if (reduced) {
        p.x = tx;
        p.y = ty;
        p.c = p.tc;
        p.a = p.ta;
        p.r = p.tr;
      } else {
        p.vx = (p.vx + (tx - p.x) * p.k * dt) * damping;
        p.vy = (p.vy + (ty - p.y) * p.k * dt) * damping;

        const mx = p.x - this.mouse.x;
        const my = p.y - this.mouse.y;
        const d2 = mx * mx + my * my;
        if (d2 < 5600 && d2 > 0.5) {
          const d = Math.sqrt(d2);
          const push = ((75 - d) / 75) * 1.8 * dt;
          p.vx += (mx / d) * push;
          p.vy += (my / d) * push;
        }

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.c = [
          p.c[0] + (p.tc[0] - p.c[0]) * ease,
          p.c[1] + (p.tc[1] - p.c[1]) * ease,
          p.c[2] + (p.tc[2] - p.c[2]) * ease,
        ];
        p.a += (p.ta - p.a) * ease;
        p.r += (p.tr - p.r) * ease;
      }

      if (p.a < 0.02) continue;
      const size = 1.4 + (artSize - 1.4) * p.r;
      ctx.fillStyle = `rgba(${p.c[0] | 0}, ${p.c[1] | 0}, ${p.c[2] | 0}, ${p.a})`;
      ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
    }
  }
}
