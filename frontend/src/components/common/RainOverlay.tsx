'use client';

import React, { useEffect, useRef } from 'react';

interface RainStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  width: number;
  alpha: number;
  tone: 'amber' | 'crimson' | 'slate';
}

interface RainRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  tone: 'amber' | 'crimson';
}

interface RainOverlayProps {
  /** Relative density of streaks (higher in hero, softer on auth/CTA banners) */
  density?: 'soft' | 'normal';
  className?: string;
}

export const RainOverlay: React.FC<RainOverlayProps> = ({
  density = 'normal',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationFrameId = 0;

    // Gentle ~13 deg slanted drift factor (dx per 1px dy)
    const slantSlope = -0.23;

    const TONE_RGB = {
      amber: '217, 138, 60',
      crimson: '201, 59, 59',
      slate: '176, 181, 190',
    };

    let streaks: RainStreak[] = [];
    let ripples: RainRipple[] = [];

    const createStreak = (randomY: boolean): RainStreak => {
      const roll = Math.random();
      const tone: RainStreak['tone'] =
        roll < 0.16 ? 'crimson' : roll < 0.58 ? 'amber' : 'slate';
      const speed = 2.8 + Math.random() * 3.4;
      return {
        x: Math.random() * (width + 220) - 60,
        y: randomY ? Math.random() * height : -40 - Math.random() * 140,
        length: 34 + Math.random() * 58,
        speed,
        width: tone === 'slate' ? 0.9 : 1.25,
        alpha: tone === 'slate' ? 0.14 + Math.random() * 0.14 : 0.2 + Math.random() * 0.22,
        tone,
      };
    };

    const initRain = () => {
      width = Math.max(container.clientWidth, 320);
      height = Math.max(container.clientHeight, 240);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const areaDivisor = density === 'soft' ? 28000 : 19000;
      const maxCount = density === 'soft' ? 38 : 60;
      const targetCount = Math.max(18, Math.min(maxCount, Math.floor((width * height) / areaDivisor)));

      streaks = Array.from({ length: targetCount }, () => createStreak(true));
      ripples = [];
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < streaks.length; i++) {
        const s = streaks[i];

        if (!prefersReducedMotion) {
          s.y += s.speed;
          s.x += s.speed * slantSlope;

          if (s.y - s.length > height + 20) {
            if (s.tone !== 'slate' && ripples.length < 8 && Math.random() < 0.22) {
              ripples.push({
                x: Math.max(20, Math.min(width - 20, s.x)),
                y: height - 10 - Math.random() * 24,
                radius: 2,
                maxRadius: 12 + Math.random() * 10,
                alpha: 0.28,
                tone: s.tone,
              });
            }
            streaks[i] = createStreak(false);
            continue;
          }
        }

        const tailX = s.x - s.length * slantSlope;
        const tailY = s.y - s.length;
        const rgb = TONE_RGB[s.tone];

        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.7, `rgba(${rgb}, ${(s.alpha * 0.55).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, ${s.alpha.toFixed(3)})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = s.width;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Subtle luminous head tip on amber & crimson streaks
        if (s.tone !== 'slate') {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.width * 0.95, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.65, s.alpha * 1.4).toFixed(3)})`;
          ctx.fill();
        }
      }

      // Subtle floor ripples when accent drops fade out
      if (!prefersReducedMotion && ripples.length > 0) {
        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i];
          r.radius += 0.35;
          r.alpha *= 0.94;

          if (r.radius >= r.maxRadius || r.alpha < 0.02) {
            ripples.splice(i, 1);
            continue;
          }

          ctx.beginPath();
          ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.32, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${TONE_RGB[r.tone]}, ${r.alpha.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }
    };

    const tick = () => {
      if (!document.hidden) {
        drawFrame();
      }
      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(tick);
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !prefersReducedMotion && !animationFrameId) {
        animationFrameId = window.requestAnimationFrame(tick);
      } else if (document.hidden && animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
      if (prefersReducedMotion) {
        drawFrame();
      } else {
        animationFrameId = window.requestAnimationFrame(tick);
      }
    };

    initRain();
    if (prefersReducedMotion) {
      drawFrame();
    } else {
      animationFrameId = window.requestAnimationFrame(tick);
    }

    const resizeObserver = new ResizeObserver(() => {
      initRain();
      if (prefersReducedMotion) {
        drawFrame();
      }
    });
    resizeObserver.observe(container);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    return () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [density]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`absolute inset-0 z-0 pointer-events-none overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
