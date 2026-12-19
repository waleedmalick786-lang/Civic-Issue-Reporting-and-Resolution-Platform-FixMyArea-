'use client';

import React, { useEffect, useRef } from 'react';

interface MeshNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  tone: 'amber' | 'crimson' | 'slate';
  pulseOffset: number;
}

interface EdgePulse {
  fromIdx: number;
  toIdx: number;
  progress: number;
  speed: number;
  tone: 'amber' | 'crimson';
}

export const AmbientBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationFrameId = 0;
    let nodes: MeshNode[] = [];
    let pulses: EdgePulse[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const TONE_COLORS = {
      amber: { r: 217, g: 138, b: 60 },
      crimson: { r: 201, g: 59, b: 59 },
      slate: { r: 176, g: 181, b: 190 },
    };

    const initMesh = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Scale node density gently to viewport area for smooth 60fps performance
      const targetCount = Math.max(26, Math.min(68, Math.floor((width * height) / 26000)));
      nodes = Array.from({ length: targetCount }, (_, i) => {
        const toneRoll = i % 7;
        const tone: MeshNode['tone'] =
          toneRoll === 0 ? 'crimson' : toneRoll <= 3 ? 'amber' : 'slate';
        const speedBase = 0.28;
        const angle = (i * 2.39996) % (Math.PI * 2);
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * (speedBase + Math.random() * 0.24),
          vy: Math.sin(angle) * (speedBase + Math.random() * 0.24),
          radius: tone === 'slate' ? 1.5 + Math.random() * 1.1 : 1.9 + Math.random() * 1.4,
          tone,
          pulseOffset: Math.random() * Math.PI * 2,
        };
      });

      const pulseCount = Math.min(10, Math.max(4, Math.floor(targetCount / 7)));
      pulses = Array.from({ length: pulseCount }, (_, idx) => ({
        fromIdx: idx % targetCount,
        toIdx: (idx + 3) % targetCount,
        progress: Math.random(),
        speed: 0.008 + Math.random() * 0.008,
        tone: idx % 3 === 0 ? 'crimson' : 'amber',
      }));
    };

    const drawFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);

      const linkDistance = width < 768 ? 135 : 165;
      const pointerRadius = 190;
      const t = timeMs * 0.001;

      // Update node coordinates
      if (!prefersReducedMotion) {
        for (const node of nodes) {
          node.x += node.vx;
          node.y += node.vy;

          // Subtle cursor attraction / energy
          if (pointer.active) {
            const dx = pointer.x - node.x;
            const dy = pointer.y - node.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 25 && distSq < pointerRadius * pointerRadius) {
              const dist = Math.sqrt(distSq);
              const pull = (1 - dist / pointerRadius) * 0.018;
              node.x += (dx / dist) * pull * 10;
              node.y += (dy / dist) * pull * 10;
            }
          }

          if (node.x < -20) node.x = width + 20;
          else if (node.x > width + 20) node.x = -20;

          if (node.y < -20) node.y = height + 20;
          else if (node.y > height + 20) node.y = -20;
        }
      }

      // Draw connected mesh filaments between nearby nodes
      const activePairs: Array<[number, number, number]> = [];
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkDistance * linkDistance) {
            const dist = Math.sqrt(distSq);
            const strength = 1 - dist / linkDistance;

            let boost = 0;
            if (pointer.active) {
              const midX = (a.x + b.x) * 0.5;
              const midY = (a.y + b.y) * 0.5;
              const pDist = Math.hypot(pointer.x - midX, pointer.y - midY);
              if (pDist < pointerRadius) {
                boost = (1 - pDist / pointerRadius) * 0.2;
              }
            }

            const isAccentEdge = a.tone !== 'slate' || b.tone !== 'slate';
            const edgeColor =
              a.tone === 'crimson' || b.tone === 'crimson'
                ? '201, 59, 59'
                : isAccentEdge
                ? '217, 138, 60'
                : '160, 165, 174';

            const alpha = Math.min(0.42, strength * (isAccentEdge ? 0.2 : 0.13) + boost);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${edgeColor}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = isAccentEdge ? 0.95 : 0.7;
            ctx.stroke();

            if (activePairs.length < 120) {
              activePairs.push([i, j, dist]);
            }
          }
        }
      }

      // Draw moving light pulses traveling along live edges
      if (!prefersReducedMotion && activePairs.length > 0) {
        for (const pulse of pulses) {
          pulse.progress += pulse.speed;
          const a = nodes[pulse.fromIdx];
          const b = nodes[pulse.toIdx];
          const currentDist = a && b ? Math.hypot(a.x - b.x, a.y - b.y) : Infinity;

          if (pulse.progress >= 1 || currentDist > linkDistance * 1.15) {
            const pair = activePairs[Math.floor(Math.random() * activePairs.length)];
            pulse.fromIdx = pair[0];
            pulse.toIdx = pair[1];
            pulse.progress = 0;
            continue;
          }

          const px = a.x + (b.x - a.x) * pulse.progress;
          const py = a.y + (b.y - a.y) * pulse.progress;
          const c = TONE_COLORS[pulse.tone];

          const glow = ctx.createRadialGradient(px, py, 0, px, py, 7);
          glow.addColorStop(0, `rgba(${c.r}, ${c.g}, ${c.b}, 0.85)`);
          glow.addColorStop(1, `rgba(${c.r}, ${c.g}, ${c.b}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px, py, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw soft glowing geometric nodes (not twinkling dots)
      for (const node of nodes) {
        const c = TONE_COLORS[node.tone];
        const breathe = prefersReducedMotion ? 0.8 : 0.72 + 0.28 * Math.sin(t * 1.6 + node.pulseOffset);

        let pointerGlow = 0;
        if (pointer.active) {
          const pDist = Math.hypot(pointer.x - node.x, pointer.y - node.y);
          if (pDist < pointerRadius) {
            pointerGlow = (1 - pDist / pointerRadius) * 0.35;
          }
        }

        const haloRadius = node.radius * 4.2;
        const halo = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, haloRadius);
        halo.addColorStop(0, `rgba(${c.r}, ${c.g}, ${c.b}, ${(0.24 * breathe + pointerGlow).toFixed(3)})`);
        halo.addColorStop(1, `rgba(${c.r}, ${c.g}, ${c.b}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(node.x, node.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${Math.min(0.95, 0.55 * breathe + pointerGlow).toFixed(3)})`;
        ctx.fill();
      }
    };

    const tick = (time: number) => {
      if (!document.hidden) {
        drawFrame(time);
      }
      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      initMesh();
      if (prefersReducedMotion) {
        drawFrame(0);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !prefersReducedMotion && !animationFrameId) {
        animationFrameId = window.requestAnimationFrame(tick);
      } else if (document.hidden && animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    const handleMotionPreference = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
      if (prefersReducedMotion) {
        drawFrame(0);
      } else {
        animationFrameId = window.requestAnimationFrame(tick);
      }
    };

    initMesh();
    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      animationFrameId = window.requestAnimationFrame(tick);
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotionQuery.addEventListener('change', handleMotionPreference);

    return () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotionQuery.removeEventListener('change', handleMotionPreference);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Subtle drifting warm amber & crimson ambient radial aura */}
      <div className="ambient-orb-amber" />
      <div className="ambient-orb-crimson" />
      {/* Interactive geometric constellation & data-pulse mesh */}
      <canvas ref={canvasRef} className="block w-full h-full opacity-90" />
    </div>
  );
};
