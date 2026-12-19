'use client';

import React, { useEffect, useRef } from 'react';

interface TrailPoint {
  x: number;
  y: number;
}

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

const TRAIL_COUNT = 8;

export const StaggerMouseTrail: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)');

    if (reducedMotionQuery.matches || coarsePointerQuery.matches) {
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationFrameId = 0;
    let active = false;
    let hoveringInteractive = false;
    let opacity = 0;
    let ringRadius = 15;
    let lastMoveTime = 0;

    const target = { x: width * 0.5, y: height * 0.5 };
    const ring = { x: target.x, y: target.y };
    const points: TrailPoint[] = Array.from({ length: TRAIL_COUNT }, () => ({
      x: target.x,
      y: target.y,
    }));
    const ripples: ClickRipple[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const isInteractiveElement = (el: EventTarget | null): boolean => {
      if (!(el instanceof Element)) return false;
      return Boolean(el.closest('a, button, input, textarea, select, [role="button"], label'));
    };

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      const idleMs = now - lastMoveTime;
      const shouldShow = active && idleMs < 2400;
      const targetOpacity = shouldShow ? 1 : 0;
      opacity += (targetOpacity - opacity) * 0.1;

      // Update staggered trailing points: each node follows its predecessor for natural cascade lag
      points[0].x += (target.x - points[0].x) * 0.42;
      points[0].y += (target.y - points[0].y) * 0.42;

      for (let i = 1; i < TRAIL_COUNT; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const staggerFollow = 0.34 - i * 0.015;
        curr.x += (prev.x - curr.x) * Math.max(0.16, staggerFollow);
        curr.y += (prev.y - curr.y) * Math.max(0.16, staggerFollow);
      }

      // Outer staggered halo ring smoothly lags further behind
      ring.x += (target.x - ring.x) * 0.16;
      ring.y += (target.y - ring.y) * 0.16;
      const desiredRadius = hoveringInteractive ? 23 : 15;
      ringRadius += (desiredRadius - ringRadius) * 0.18;

      if (opacity > 0.015) {
        // Soft ribbon connecting the staggered nodes
        for (let i = 0; i < TRAIL_COUNT - 1; i++) {
          const p1 = points[i];
          const p2 = points[i + 1];
          const t = 1 - i / TRAIL_COUNT;
          const lineAlpha = opacity * t * 0.28;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle =
            i % 3 === 1
              ? `rgba(201, 59, 59, ${lineAlpha.toFixed(3)})`
              : `rgba(217, 138, 60, ${lineAlpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, t * 2.4);
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Draw staggered trailing orbs with decreasing size & alternating amber/crimson glow
        for (let i = TRAIL_COUNT - 1; i >= 0; i--) {
          const p = points[i];
          const ratio = 1 - i / TRAIL_COUNT;
          const r = (hoveringInteractive ? 4.4 : 3.6) * ratio + 0.9;
          const orbAlpha = opacity * ratio * (i === 0 ? 0.88 : 0.45);
          const isCrimson = i % 3 === 2;
          const rgb = isCrimson ? '201, 59, 59' : '217, 138, 60';

          if (i === 0 || i === 2) {
            const glowR = r * 3.4;
            const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
            glow.addColorStop(0, `rgba(${rgb}, ${(orbAlpha * 0.45).toFixed(3)})`);
            glow.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${orbAlpha.toFixed(3)})`;
          ctx.fill();
        }

        // Outer staggered halo ring
        const ringAlpha = opacity * (hoveringInteractive ? 0.65 : 0.35);
        const ringColor = hoveringInteractive
          ? `rgba(201, 59, 59, ${ringAlpha.toFixed(3)})`
          : `rgba(217, 138, 60, ${ringAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = hoveringInteractive ? 1.5 : 1.1;
        ctx.stroke();
      }

      // Click ripple waves
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += 1.65;
        rip.alpha *= 0.91;
        if (rip.alpha < 0.02 || rip.radius > 44) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(217, 138, 60, ${rip.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      if (!document.hidden) {
        animationFrameId = window.requestAnimationFrame(render);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!active) {
        ring.x = target.x;
        ring.y = target.y;
        for (const p of points) {
          p.x = target.x;
          p.y = target.y;
        }
      }
      active = true;
      lastMoveTime = performance.now();
      hoveringInteractive = isInteractiveElement(e.target);
    };

    const onMouseDown = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      active = true;
      lastMoveTime = performance.now();
      if (ripples.length < 6) {
        ripples.push({
          x: e.clientX,
          y: e.clientY,
          radius: 6,
          alpha: 0.6,
        });
      }
    };

    const onMouseLeave = () => {
      active = false;
      hoveringInteractive = false;
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !animationFrameId) {
        animationFrameId = window.requestAnimationFrame(render);
      } else if (document.hidden && animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches && animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    resize();
    animationFrameId = window.requestAnimationFrame(render);

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);
    reducedMotionQuery.addEventListener('change', onMotionChange);

    return () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="stagger-mouse-trail"
      className="fixed inset-0 z-40 pointer-events-none select-none block"
    />
  );
};
