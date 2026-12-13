import { useEffect, useRef, useState } from 'react';

/**
 * Interactive magnetic/repel text component inspired by Componentry TextRepel.
 * Animates each character with spring physics in response to cursor proximity.
 */
export default function TextRepel({
  text,
  radius = 120,
  strength = 32,
  mode = 'repel',
  stiffness = 180,
  damping = 14,
  mass = 0.4,
  className = '',
  letterClassName = '',
}) {
  const [reducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const letterRefs = useRef([]);
  const physicsRef = useRef([]);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const rafRef = useRef(null);
  const ensureLoopRef = useRef(null);

  const words = text.split(' ');
  const totalLetters = text.replace(/ /g, '').length;

  useEffect(() => {
    physicsRef.current = Array.from({ length: totalLetters }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      tx: 0,
      ty: 0,
    }));
  }, [totalLetters]);

  useEffect(() => {
    if (reducedMotion) return undefined;

    let lastTime = performance.now();

    function step(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;

      let moving = false;
      const dir = mode === 'attract' ? -1 : 1;
      const pointer = pointerRef.current;

      for (let i = 0; i < physicsRef.current.length; i++) {
        const p = physicsRef.current[i];
        const el = letterRefs.current[i];
        if (!el) continue;

        if (pointer.active) {
          const rect = el.getBoundingClientRect();
          // Compare against rest position (subtract current offset)
          const restCx = rect.left + rect.width / 2 - p.x;
          const restCy = rect.top + rect.height / 2 - p.y;
          const dx = restCx - pointer.x;
          const dy = restCy - pointer.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < radius && dist > 0.001) {
            const force = (1 - dist / radius) * strength * dir;
            p.tx = (dx / dist) * force;
            p.ty = (dy / dist) * force;
          } else {
            p.tx = 0;
            p.ty = 0;
          }
        } else {
          p.tx = 0;
          p.ty = 0;
        }

        // Hooke's law spring integration
        const ax = (-stiffness * (p.x - p.tx) - damping * p.vx) / mass;
        const ay = (-stiffness * (p.y - p.ty) - damping * p.vy) / mass;

        p.vx += ax * dt;
        p.vy += ay * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (
          Math.abs(p.x - p.tx) > 0.05 ||
          Math.abs(p.y - p.ty) > 0.05 ||
          Math.abs(p.vx) > 0.05 ||
          Math.abs(p.vy) > 0.05
        ) {
          moving = true;
          el.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0)`;
        } else if (p.x !== p.tx || p.y !== p.ty) {
          p.x = p.tx;
          p.y = p.ty;
          p.vx = 0;
          p.vy = 0;
          el.style.transform =
            p.tx === 0 && p.ty === 0
              ? 'translate3d(0px, 0px, 0)'
              : `translate3d(${p.tx.toFixed(2)}px, ${p.ty.toFixed(2)}px, 0)`;
        }
      }

      if (moving || pointer.active) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    }

    function ensureLoop() {
      if (!rafRef.current) {
        lastTime = performance.now();
        rafRef.current = requestAnimationFrame(step);
      }
    }
    ensureLoopRef.current = ensureLoop;

    return () => {
      ensureLoopRef.current = null;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [damping, mass, mode, radius, reducedMotion, stiffness, strength]);

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  function handlePointerMove(e) {
    pointerRef.current.x = e.clientX;
    pointerRef.current.y = e.clientY;
    pointerRef.current.active = true;
    ensureLoopRef.current?.();
  }

  function handleMouseLeave() {
    pointerRef.current.active = false;
    ensureLoopRef.current?.();
  }

  let runningIndex = 0;

  return (
    <span
      aria-label={text}
      onMouseEnter={handlePointerMove}
      onMouseMove={handlePointerMove}
      onMouseLeave={handleMouseLeave}
      className={`inline ${className}`}
    >
      {words.map((word, wordIdx) => (
        <span key={wordIdx} className="inline-block whitespace-nowrap">
          {Array.from(word).map((ch) => {
            const idx = runningIndex++;
            return (
              <span
                key={idx}
                ref={(el) => {
                  letterRefs.current[idx] = el;
                }}
                aria-hidden="true"
                className={`inline-block will-change-transform ${letterClassName}`}
              >
                {ch}
              </span>
            );
          })}
          {wordIdx < words.length - 1 ? <span aria-hidden="true">&nbsp;</span> : null}
        </span>
      ))}
    </span>
  );
}
