import {forwardRef, useEffect, useImperativeHandle, useRef} from 'react';

export interface RomanticCanvasHandle {
  launchFirework: (x?: number, y?: number, intense?: boolean) => void;
  launchCelebration: () => void;
  launchWishLantern: (wishText?: string) => void;
  petalPuff: (x: number, y: number, hearts?: boolean) => void;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  opacity: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  isHeart?: boolean;
  gravity: number;
  drag: number;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  intense: boolean;
}

interface Lantern {
  x: number;
  y: number;
  vy: number;
  swayPhase: number;
  scale: number;
  opacity: number;
  wish?: string;
}

const FIREWORK_PALETTES = [
  ['#f5d7a1', '#ffe9c6', '#e2c290', '#f4a9b8'],
  ['#f29cb0', '#ffd4dc', '#e2c290', '#ffffff'],
  ['#e2c290', '#fff0d4', '#d96b7f', '#c9a0ff'],
];

const PETAL_COLORS = ['#d96b7f', '#e78fa0', '#f2b8c3', '#c85870'];

const RomanticCanvas = forwardRef<RomanticCanvasHandle>(function RomanticCanvas(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const actionsRef = useRef<{
    burst: (x: number, y: number, intense?: boolean) => void;
    launchRocket: (x?: number, targetY?: number, intense?: boolean) => void;
    spawnLantern: (wish?: string) => void;
    puff: (x: number, y: number, hearts?: boolean) => void;
  } | null>(null);

  useImperativeHandle(ref, () => ({
    launchFirework(x, y, intense = false) {
      if (x !== undefined && y !== undefined) {
        actionsRef.current?.burst(x, y, intense);
      } else {
        actionsRef.current?.launchRocket(undefined, undefined, intense);
      }
    },
    launchCelebration() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (let i = 0; i < 6; i++) {
        window.setTimeout(() => {
          actionsRef.current?.launchRocket(
            w * (0.14 + Math.random() * 0.72),
            h * (0.16 + Math.random() * 0.34),
            true,
          );
        }, i * 320);
      }
      window.setTimeout(() => {
        actionsRef.current?.puff(w * 0.5, h * 0.45, true);
      }, 240);
      window.setTimeout(() => {
        actionsRef.current?.puff(w * 0.32, h * 0.52, true);
        actionsRef.current?.puff(w * 0.68, h * 0.52, true);
      }, 720);
    },
    launchWishLantern(wishText?: string) {
      actionsRef.current?.spawnLantern(wishText);
    },
    petalPuff(x: number, y: number, hearts = false) {
      actionsRef.current?.puff(x, y, hearts);
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let ambientTimer = 0;
    let time = 0;

    const stars: Star[] = [];
    const petals: Petal[] = [];
    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];
    const lanterns: Lantern[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seedScene = () => {
      stars.length = 0;
      const starCount = Math.min(72, Math.floor((width * height) / 18000));
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.6 + Math.random() * 1.4,
          alpha: 0.25 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 0.9,
        });
      }

      petals.length = 0;
      if (!prefersReduced) {
        const petalCount = width < 640 ? 12 : 20;
        for (let i = 0; i < petalCount; i++) {
          petals.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: -0.18 + Math.random() * 0.36,
            vy: 0.35 + Math.random() * 0.55,
            size: 4.5 + Math.random() * 4.5,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.02,
            swayPhase: Math.random() * Math.PI * 2,
            opacity: 0.22 + Math.random() * 0.28,
            color: PETAL_COLORS[i % PETAL_COLORS.length],
          });
        }
      }
    };

    const burst = (x: number, y: number, intense = false) => {
      if (prefersReduced) return;
      const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const count = intense ? 64 : 34;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = (intense ? 1.8 : 1.1) + Math.random() * (intense ? 3.8 : 2.3);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          maxLife: 0.9 + Math.random() * 0.65,
          size: intense ? 1.6 + Math.random() * 1.9 : 1.1 + Math.random() * 1.3,
          color: palette[i % palette.length],
          gravity: 0.032,
          drag: 0.975,
        });
      }
      if (intense) {
        for (let i = 0; i < 10; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.2 + Math.random() * 2.4;
          sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.8,
            life: 1,
            maxLife: 1.25 + Math.random() * 0.5,
            size: 6 + Math.random() * 5,
            color: '#f0a7b5',
            isHeart: true,
            gravity: 0.02,
            drag: 0.98,
          });
        }
      }
    };

    const launchRocket = (x?: number, targetY?: number, intense = false) => {
      if (prefersReduced) return;
      rockets.push({
        x: x ?? width * (0.14 + Math.random() * 0.72),
        y: height + 10,
        vy: -(7.2 + Math.random() * 2.2),
        targetY: targetY ?? height * (0.16 + Math.random() * 0.3),
        color: '#f5d7a1',
        intense,
      });
    };

    const spawnLantern = (wish?: string) => {
      lanterns.push({
        x: width * (0.28 + Math.random() * 0.44),
        y: height + 24,
        vy: -(0.65 + Math.random() * 0.3),
        swayPhase: Math.random() * Math.PI * 2,
        scale: 0.85 + Math.random() * 0.3,
        opacity: 0.96,
        wish: wish?.trim() || undefined,
      });
    };

    const puff = (x: number, y: number, hearts = false) => {
      if (prefersReduced) return;
      const count = hearts ? 16 : 12;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 1.2 + Math.random() * (hearts ? 2.6 : 1.8);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (hearts ? 1.1 : 0.4),
          life: 1,
          maxLife: 0.7 + Math.random() * 0.45,
          size: hearts ? 7 + Math.random() * 5 : 2.2 + Math.random() * 2.2,
          color: i % 2 === 0 ? '#f0a7b5' : '#f0d9b5',
          isHeart: hearts || i % 3 === 0,
          gravity: hearts ? 0.015 : 0.028,
          drag: 0.96,
        });
      }
    };

    actionsRef.current = {burst, launchRocket, spawnLantern, puff};

    const drawHeart = (x: number, y: number, size: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(x, y);
      ctx.scale(size / 14, size / 14);
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(-7, -3, -14, 3, -14, 9);
      ctx.bezierCurveTo(-14, 16, 0, 22, 0, 26);
      ctx.bezierCurveTo(0, 22, 14, 16, 14, 9);
      ctx.bezierCurveTo(14, 3, 7, -3, 0, 4);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    };

    const drawPetal = (p: Petal) => {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    };

    const drawLantern = (l: Lantern, t: number) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, l.opacity);
      const sway = Math.sin(t * 1.1 + l.swayPhase) * 14;
      const lx = l.x + sway;
      const ly = l.y;

      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 42 * l.scale);
      glow.addColorStop(0, 'rgba(255, 224, 166, 0.52)');
      glow.addColorStop(0.5, 'rgba(235, 166, 108, 0.16)');
      glow.addColorStop(1, 'rgba(235, 166, 108, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 42 * l.scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f6cfa0';
      ctx.beginPath();
      ctx.roundRect(lx - 9 * l.scale, ly - 13 * l.scale, 18 * l.scale, 24 * l.scale, 5);
      ctx.fill();

      ctx.fillStyle = '#fff5e0';
      ctx.beginPath();
      ctx.arc(lx, ly + 4 * l.scale, 4 * l.scale, 0, Math.PI * 2);
      ctx.fill();

      if (l.wish) {
        ctx.font = 'italic 14px "Cormorant Garamond", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(245, 237, 228, 0.9)';
        ctx.fillText(l.wish, lx, ly - 22 * l.scale);
      }
      ctx.restore();
    };

    let lastSparkle = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced || e.pointerType !== 'mouse') return;
      const now = performance.now();
      if (now - lastSparkle < 52) return;
      lastSparkle = now;
      sparks.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 0.55,
        vy: -0.35 - Math.random() * 0.45,
        life: 1,
        maxLife: 0.65,
        size: 1.5 + Math.random() * 1.4,
        color: Math.random() > 0.4 ? '#f0d9b5' : '#f0a7b5',
        gravity: 0.008,
        drag: 0.98,
      });
    };

    resize();
    seedScene();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, {passive: true});

    if (!prefersReduced) {
      ambientTimer = window.setInterval(() => {
        if (document.hidden) return;
        launchRocket(undefined, height * (0.14 + Math.random() * 0.28), false);
      }, 4800);
    }

    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.55 + Math.sin(time * s.speed + s.phase) * 0.45;
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = '#f8e9d6';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating petals
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.x += p.vx + Math.sin(time * 0.8 + p.swayPhase) * 0.3;
        p.y += p.vy;
        p.angle += p.spin;
        if (p.y > height + 16) {
          p.y = -16;
          p.x = Math.random() * width;
        }
        if (p.x > width + 16) p.x = -16;
        if (p.x < -16) p.x = width + 16;
        drawPetal(p);
      }

      // Wish lanterns
      for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i];
        l.y += l.vy;
        if (l.y < height * 0.14) {
          l.opacity -= 0.008;
        }
        drawLantern(l, time);
        if (l.y < -60 || l.opacity <= 0) {
          lanterns.splice(i, 1);
        }
      }

      // Firework rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.986;

        ctx.globalAlpha = 0.85;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();

        if (r.vy > -1.2 || r.y <= r.targetY) {
          burst(r.x, r.y, r.intense);
          rockets.splice(i, 1);
        }
      }
      ctx.globalAlpha = 1;

      // Sparks & hearts
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.vx *= sp.drag;
        sp.vy = sp.vy * sp.drag + sp.gravity;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.016 / sp.maxLife;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        if (sp.isHeart) {
          drawHeart(sp.x, sp.y, sp.size, sp.color, sp.life * 0.92);
        } else {
          ctx.globalAlpha = Math.max(0, sp.life);
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.clearInterval(ambientTimer);
      window.cancelAnimationFrame(rafId);
      actionsRef.current = null;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
});

export default RomanticCanvas;
