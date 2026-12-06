import { useEffect, useRef } from 'react';

export default function CyberBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let nodes = [];
    let rafId = null;
    let lastFrameTime = 0;

    const buildNodes = () => {
      const isMobile = width < 640;
      const count = isMobile ? 16 : 34;
      const maxSpeed = isMobile ? 0.16 : 0.22;

      nodes = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * maxSpeed * 2,
        vy: (Math.random() - 0.5) * maxSpeed * 2,
        radius: (idx % 3 === 0 ? 2 : 1.3),
        isCyan: idx % 4 === 0,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
    };

    const drawFrame = (advance) => {
      ctx.clearRect(0, 0, width, height);
      const linkDist = width < 640 ? 115 : 155;
      const linkDistSq = linkDist * linkDist;

      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        if (advance) {
          node.x += node.vx;
          node.y += node.vy;
          if (node.x < 0 || node.x > width) node.vx *= -1;
          if (node.y < 0 || node.y > height) node.vy *= -1;
        }
      }

      // Draw delicate connecting lines
      ctx.lineWidth = 0.75;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkDistSq) {
            const alpha = (1 - Math.sqrt(distSq) / linkDist) * 0.18;
            ctx.strokeStyle = a.isCyan || b.isCyan
              ? `rgba(6, 182, 212, ${alpha.toFixed(3)})`
              : `rgba(59, 130, 246, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw glowing network nodes
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        ctx.fillStyle = node.isCyan
          ? 'rgba(34, 211, 238, 0.55)'
          : 'rgba(96, 165, 250, 0.55)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (timestamp) => {
      if (prefersReduced || document.hidden) {
        rafId = null;
        return;
      }

      // Throttle to ~30fps for smooth low-CPU background motion
      if (timestamp - lastFrameTime >= 33) {
        lastFrameTime = timestamp;
        drawFrame(true);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      drawFrame(false);
      if (!prefersReduced && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !prefersReduced && rafId === null) {
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMotionChange = (event) => {
      prefersReduced = event.matches;
      startLoop();
    };

    resize();
    startLoop();

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#040812]"
    >
      {/* Custom Dark Cybersecurity Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/scamshield-bg.png')" }}
      />

      {/* Subtle Dark Navy Gradient Overlay for Crisp Text & Card Readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080D18]/70 via-[#080D18]/78 to-[#080D18]/88" />

      {/* Restrained Volumetric Electric-Blue & Cyan Spotlight Glows */}
      <div className="absolute -top-32 left-1/4 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.12)_0%,transparent_70%)] blur-3xl" />
      <div className="absolute top-12 right-[8%] h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.08)_0%,transparent_70%)] blur-3xl" />

      {/* Drifting Network Constellation Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-75" />
    </div>
  );
}
