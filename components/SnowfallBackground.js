'use client';

import { useEffect, useRef } from 'react';

/**
 * Isolated LeetCode-style canvas snowfall overlay for the homepage only.
 * Covers the viewport while scrolling, sits at z-0 behind interactive content,
 * respects prefers-reduced-motion, and fails silently if canvas is unavailable.
 */
export default function SnowfallBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    let rafId = null;
    let cleanupResize = null;
    let cleanupMotion = null;

    try {
      const canvas = canvasRef.current;
      if (!canvas || typeof window === 'undefined') return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (motionQuery.matches) return;

      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resizeCanvas = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resizeCanvas();

      const particleCount = Math.min(
        75,
        Math.max(35, Math.floor(width / 20))
      );

      const createFlake = (startAtTop = false) => ({
        x: Math.random() * width,
        y: startAtTop ? -10 - Math.random() * 40 : Math.random() * height,
        radius: 1.5 + Math.random() * 2.5,
        opacity: 0.22 + Math.random() * 0.34,
        speedY: 28 + Math.random() * 46, // px per second
        driftAmp: 10 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.6 + Math.random() * 0.9,
      });

      const flakes = Array.from({ length: particleCount }, () =>
        createFlake(false)
      );

      let lastTime = performance.now();

      const draw = (now) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < flakes.length; i += 1) {
          const flake = flakes[i];
          flake.y += flake.speedY * dt;
          flake.phase += flake.phaseSpeed * dt;
          const drawX = flake.x + Math.sin(flake.phase) * flake.driftAmp;

          if (flake.y - flake.radius > height) {
            flakes[i] = createFlake(true);
            continue;
          }

          ctx.beginPath();
          ctx.arc(drawX, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(186, 204, 222, ${flake.opacity})`;
          ctx.fill();

          // Subtle white highlight core so flakes read softly on warm cream
          ctx.beginPath();
          ctx.arc(drawX, flake.y, flake.radius * 0.55, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, flake.opacity + 0.2)})`;
          ctx.fill();
        }

        rafId = window.requestAnimationFrame(draw);
      };

      rafId = window.requestAnimationFrame(draw);

      const handleResize = () => resizeCanvas();
      window.addEventListener('resize', handleResize, { passive: true });
      cleanupResize = () => window.removeEventListener('resize', handleResize);

      const handleMotionChange = (event) => {
        if (event.matches && rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
          ctx.clearRect(0, 0, width, height);
        } else if (!event.matches && rafId === null) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(draw);
        }
      };

      motionQuery.addEventListener('change', handleMotionChange);
      cleanupMotion = () =>
        motionQuery.removeEventListener('change', handleMotionChange);
    } catch {
      // Fail silently so homepage functionality is never affected
    }

    return () => {
      if (rafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(rafId);
      }
      cleanupResize?.();
      cleanupMotion?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="snowfall-layer pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
