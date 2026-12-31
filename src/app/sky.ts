// The night sky: a slowly turning star field, one constellation per project, and faint dust.
// Opening a project sends that constellation's stars (plus some dust) flying into the
// project's pixel picture. Plain canvas code, started only in the browser.
//
// Two canvases: `back` sits behind the page (stars, dust, constellations); `front` sits above it
// and holds only the picture, so it is never hidden behind the project panel.

import { CONSTELLATIONS } from './constellations';
import { ART, Art, MAX_CELLS, RGB } from './pixel-art';

type Mode = 'dust' | 'star' | 'pixel';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  mode: Mode;
  /** Where the particle lives when no project is open. */
  home: 'dust' | 'star';
  /** For a star: its constellation and point index. */
  cid: string;
  si: number;
  /** For a pixel: target inside the picture, in pixel units. */
  u: number;
  v: number;
  /** For dust: resting place as a fraction of the screen. */
  dx: number;
  dy: number;
  c: RGB;
  tc: RGB;
  a: number;
  ta: number;
  k: number;
  phase: number;
  /** A star is put straight at its place on the first frame, so the sky starts drawn. */
  placed: boolean;
}

interface BackStar {
  r: number;
  theta: number;
  size: number;
  phase: number;
  speed: number;
}

const STAR: RGB = [238, 252, 249];
const DUST: RGB = [190, 232, 224];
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

export class Sky {
  private backCtx: CanvasRenderingContext2D;
  private frontCtx: CanvasRenderingContext2D;
  private readonly parts: Particle[] = [];
  private readonly starsOf = new Map<string, Particle[]>();
  private backStars: BackStar[] = [];
  private w = 0;
  private h = 0;
  private dpr = 1;
  private raf = 0;
  private last = 0;
  private lastScroll = -1;
  private reduced = false;
  private hoverId: string | null = null;
  private openId: string | null = null;
  /** Picture waiting for the panel's picture box to appear in the page. */
  private pending: Art | null = null;
  private art: Art | null = null;
  private readonly mouse = { x: -9999, y: -9999 };
  private readonly cleanups: (() => void)[] = [];

  constructor(
    private back: HTMLCanvasElement,
    private front: HTMLCanvasElement,
    /** Picture name for each constellation id. */
    private readonly pictures: Record<string, string>,
  ) {
    this.backCtx = back.getContext('2d')!;
    this.frontCtx = front.getContext('2d')!;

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

    // Constellation stars first, then dust to fill the pool.
    for (const [cid, shape] of Object.entries(CONSTELLATIONS)) {
      const own: Particle[] = [];
      shape.points.forEach((_, si) => {
        const p = this.make('star');
        p.cid = cid;
        p.si = si;
        own.push(p);
      });
      this.starsOf.set(cid, own);
    }
    while (this.parts.length < MAX_CELLS * 4) this.make('dust');

    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);
  }

  hover(id: string | null): void {
    this.hoverId = id;
  }

  /** Opens project `id` (its picture forms in the `.project .focus` box), or closes with null. */
  open(id: string | null): void {
    if (id === this.openId) return;
    this.openId = id;
    this.goHome();
    this.art = null;
    this.pending = id ? (ART[this.pictures[id]] ?? null) : null;
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach((fn) => fn());
  }

  private make(home: 'dust' | 'star'): Particle {
    const dx = Math.random();
    const dy = Math.random();
    const p: Particle = {
      x: dx * this.w,
      y: dy * this.h,
      vx: 0,
      vy: 0,
      mode: home,
      home,
      cid: '',
      si: -1,
      u: 0,
      v: 0,
      dx,
      dy,
      c: home === 'star' ? [...STAR] : [...DUST],
      tc: home === 'star' ? STAR : DUST,
      a: 0,
      ta: home === 'star' ? 1 : 0.22,
      k: 0.03 + Math.random() * 0.04,
      phase: Math.random() * Math.PI * 2,
      placed: home === 'dust',
    };
    this.parts.push(p);
    return p;
  }

  /** Sends every particle back to its constellation or to the dust. */
  private goHome(): void {
    for (const p of this.parts) {
      const wasPixel = p.mode === 'pixel';
      p.mode = p.home;
      p.tc = p.home === 'star' ? STAR : DUST;
      p.ta = p.home === 'star' ? 1 : 0.22;
      if (wasPixel && !this.reduced) {
        const angle = Math.random() * Math.PI * 2;
        p.vx += Math.cos(angle) * 4;
        p.vy += Math.sin(angle) * 4;
      }
    }
  }

  /** Picks particles for the picture: the open constellation's own stars first, then dust. */
  private assign(art: Art, box: DOMRect): void {
    const cell = Math.min(box.width / art.cols, box.height / art.rows);
    const per = cell < 7 ? 1 : cell < 11 ? 2 : cell < 15 ? 3 : 4;
    const targets: { u: number; v: number; c: RGB }[] = [];
    for (const px of art.cells) {
      const spots = per === 4 ? SPOTS : shuffle([...SPOTS]).slice(0, per);
      for (const [sx, sy] of spots) targets.push({ u: px.x + sx, v: px.y + sy, c: px.rgb });
    }
    shuffle(targets);

    const own = this.starsOf.get(this.openId ?? '') ?? [];
    const dust = shuffle(this.parts.filter((p) => p.home === 'dust'));
    const pool = [...own, ...dust];
    targets.forEach((t, i) => {
      const p = pool[i];
      if (!p) return;
      p.mode = 'pixel';
      p.u = t.u;
      p.v = t.v;
      p.tc = t.c;
      p.ta = 1;
    });
    this.art = art;
  }

  private resize(): void {
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = innerWidth;
    this.h = innerHeight;
    for (const canvas of [this.back, this.front]) {
      canvas.width = Math.round(this.w * this.dpr);
      canvas.height = Math.round(this.h * this.dpr);
    }

    // Background stars live on rings round a point far below the screen, so turning the
    // sky moves them in a slow arc.
    const cy = this.h * 1.8;
    const near = cy - this.h - 40;
    const far = Math.hypot(this.w / 2 + 40, cy + 40);
    const count = Math.min(420, Math.round((this.w * this.h) / 3600));
    this.backStars = Array.from({ length: count }, () => ({
      r: near + Math.sqrt(Math.random()) * (far - near),
      theta: (Math.random() * 2 - 1) * this.span(),
      size: Math.random() < 0.85 ? 1 : 2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.4,
    }));

    if (this.art && this.openId) {
      // The picture box changed size: lay the picture out again.
      this.pending = this.art;
      this.goHome();
    }
  }

  /** Half the angle of the sky slice the screen can see, with a margin. */
  private span(): number {
    return Math.atan2(this.w / 2 + 80, this.h * 0.8) + 0.12;
  }

  /** The box a constellation is drawn in (its button's `.shape`). */
  private shapeBox(cid: string): DOMRect | undefined {
    return document.querySelector(`.const[data-id="${cid}"] .shape`)?.getBoundingClientRect();
  }

  private frame(now: number): void {
    this.raf = requestAnimationFrame(this.frame);

    // A live reload can replace the canvases; use the ones on the page.
    if (!this.back.isConnected || !this.front.isConnected) {
      const back = document.querySelector<HTMLCanvasElement>('canvas.sky');
      const front = document.querySelector<HTMLCanvasElement>('canvas.fx');
      if (!back || !front) return;
      this.back = back;
      this.front = front;
      this.backCtx = back.getContext('2d')!;
      this.frontCtx = front.getContext('2d')!;
      this.resize();
    }

    // Stars and the picture are fixed to boxes in the page, so they move with a scroll at once
    // instead of springing after it.
    const scrolled = this.lastScroll < 0 ? 0 : scrollY - this.lastScroll;
    this.lastScroll = scrollY;
    if (scrolled) {
      for (const p of this.parts) if (p.mode !== 'dust') p.y -= scrolled;
    }

    const dt = this.last ? Math.min(2.5, (now - this.last) / 16.67) : 1;
    this.last = now;
    const { w, h, reduced } = this;
    const back = this.backCtx;
    const front = this.frontCtx;
    back.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    front.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    back.clearRect(0, 0, w, h);
    front.clearRect(0, 0, w, h);

    this.drawBackStars(back, now);

    // Picture box: lay the picture out once the panel has drawn it.
    let focus: DOMRect | undefined;
    if (this.openId) {
      focus = document.querySelector('.project .focus')?.getBoundingClientRect();
      if (focus && focus.width > 0 && this.pending) {
        const art = this.pending;
        this.pending = null;
        this.assign(art, focus);
      }
    }
    let ox = 0;
    let oy = 0;
    let cell = 0;
    if (focus && this.art) {
      cell = Math.min(focus.width / this.art.cols, focus.height / this.art.rows);
      ox = focus.left + (focus.width - cell * this.art.cols) / 2;
      oy = focus.top + (focus.height - cell * this.art.rows) / 2;
    }

    const boxes = new Map<string, DOMRect | undefined>();
    for (const cid of this.starsOf.keys()) boxes.set(cid, this.shapeBox(cid));
    const home = (p: Particle): [number, number] => {
      const box = boxes.get(p.cid);
      const pt = CONSTELLATIONS[p.cid].points[p.si];
      if (!box) return [p.dx * w, p.dy * h];
      return [box.left + pt[0] * box.width, box.top + pt[1] * box.height];
    };

    this.drawLines(back, boxes, home);

    const damping = Math.pow(0.85, dt);
    const ease = 1 - Math.pow(0.9, dt);
    const pixelSize = Math.max(1.6, cell * 0.4);

    for (const p of this.parts) {
      let tx: number;
      let ty: number;
      if (p.mode === 'pixel') {
        tx = ox + p.u * cell;
        ty = oy + p.v * cell;
      } else if (p.mode === 'star') {
        [tx, ty] = home(p);
        if (!reduced) ty += Math.sin(now * 0.0012 + p.phase) * 1.2;
      } else {
        tx = p.dx * w;
        ty = p.dy * h;
      }

      // Stars of constellations that are not open dim while a project is open.
      let ta = p.ta;
      if (p.mode === 'star' && this.openId) ta = 0.45;

      if (!p.placed && p.mode === 'star' && boxes.get(p.cid)) {
        p.placed = true;
        p.x = tx;
        p.y = ty;
        p.a = 0.01;
      }

      if (reduced) {
        p.x = tx;
        p.y = ty;
        p.c = p.tc;
        p.a = ta;
      } else {
        p.vx = (p.vx + (tx - p.x) * p.k * dt) * damping;
        p.vy = (p.vy + (ty - p.y) * p.k * dt) * damping;
        if (p.mode === 'dust') {
          const mx = p.x - this.mouse.x;
          const my = p.y - this.mouse.y;
          const d2 = mx * mx + my * my;
          if (d2 < 5600 && d2 > 0.5) {
            const d = Math.sqrt(d2);
            const push = ((75 - d) / 75) * 1.8 * dt;
            p.vx += (mx / d) * push;
            p.vy += (my / d) * push;
          }
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.c = [
          p.c[0] + (p.tc[0] - p.c[0]) * ease,
          p.c[1] + (p.tc[1] - p.c[1]) * ease,
          p.c[2] + (p.tc[2] - p.c[2]) * ease,
        ];
        p.a += (ta - p.a) * ease;
      }
      if (p.a < 0.02) continue;

      const rgb = `${p.c[0] | 0}, ${p.c[1] | 0}, ${p.c[2] | 0}`;
      if (p.mode === 'pixel') {
        front.fillStyle = `rgba(${rgb}, ${p.a})`;
        front.fillRect(p.x - pixelSize / 2, p.y - pixelSize / 2, pixelSize, pixelSize);
      } else if (p.mode === 'star') {
        const lit = p.cid === this.hoverId ? 1.35 : 1;
        const twinkle = reduced ? 1 : 0.85 + 0.15 * Math.sin(now * 0.003 + p.phase);
        const size = 3.6 * lit;
        back.fillStyle = `rgba(${rgb}, ${0.16 * p.a})`;
        back.fillRect(p.x - size * 1.4, p.y - size * 1.4, size * 2.8, size * 2.8);
        back.fillStyle = `rgba(${rgb}, ${p.a * twinkle})`;
        back.fillRect(p.x - size / 2, p.y - size / 2, size, size);
      } else {
        back.fillStyle = `rgba(${rgb}, ${p.a})`;
        back.fillRect(p.x - 0.7, p.y - 0.7, 1.4, 1.4);
      }
    }
  }

  private drawBackStars(ctx: CanvasRenderingContext2D, now: number): void {
    const { w, h, reduced } = this;
    const cx = w / 2;
    const cy = h * 1.8 - scrollY * 0.04;
    const turn = reduced ? 0 : now * 0.000012;
    const span = this.span();
    for (const s of this.backStars) {
      const theta = ((((s.theta + turn + span) % (2 * span)) + 2 * span) % (2 * span)) - span;
      const x = cx + Math.sin(theta) * s.r;
      const y = cy - Math.cos(theta) * s.r;
      if (x < -2 || x > w + 2 || y < -2 || y > h + 2) continue;
      const twinkle = reduced ? 0.7 : 0.45 + 0.55 * Math.sin(now * 0.001 * s.speed + s.phase);
      ctx.fillStyle = `rgba(214, 240, 255, ${0.18 + 0.55 * Math.max(0, twinkle)})`;
      ctx.fillRect(x, y, s.size, s.size);
    }
  }

  private drawLines(
    ctx: CanvasRenderingContext2D,
    boxes: Map<string, DOMRect | undefined>,
    home: (p: Particle) => [number, number],
  ): void {
    for (const [cid, stars] of this.starsOf) {
      if (!boxes.get(cid)) continue;
      const shape = CONSTELLATIONS[cid];
      const isOpen = cid === this.openId;
      const lit = cid === this.hoverId;
      let alpha = lit ? 0.75 : 0.3;
      if (this.openId && !isOpen) alpha = lit ? 0.5 : 0.14;

      for (const [a, b] of shape.edges) {
        const pa = stars[a];
        const pb = stars[b];
        if (pa.mode === 'star' && pb.mode === 'star' && !isOpen) {
          ctx.setLineDash([]);
          ctx.strokeStyle = `rgba(153, 240, 224, ${alpha * Math.min(pa.a, pb.a)})`;
          ctx.lineWidth = lit ? 1.4 : 1;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        } else {
          // The stars have left: keep a faint dashed outline where they were.
          const [ax, ay] = home(pa);
          const [bx, by] = home(pb);
          ctx.setLineDash([3, 5]);
          ctx.strokeStyle = 'rgba(198, 243, 107, 0.3)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }
    }
    ctx.setLineDash([]);
  }
}
