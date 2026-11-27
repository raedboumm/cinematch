import React, { useEffect, useRef } from 'react';

interface Props {
  children: React.ReactNode;
  className?: string;
  strength?: number; // max rotation in degrees
}

/**
 * Horizontal 3D carousel: every card rotates on Y and sinks back in Z depending on its
 * distance from the centre of the strip, updated on each scroll frame (coverflow effect).
 */
const Coverflow: React.FC<Props> = ({ children, className = '', strength = 32 }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = ref.current;
    if (!strip) return;
    let raf = 0;

    const update = () => {
      const box = strip.getBoundingClientRect();
      const center = box.left + box.width / 2;
      Array.from(strip.children).forEach((child) => {
        const el = child as HTMLElement;
        const r = el.getBoundingClientRect();
        const d = (r.left + r.width / 2 - center) / (box.width / 2); // -1 .. 1
        const c = Math.max(-1.4, Math.min(1.4, d));
        const rot = -c * strength;
        el.style.transform = `perspective(900px) rotateY(${rot}deg) translateZ(${-Math.abs(c) * 90}px) scale(${1 - Math.abs(c) * 0.06})`;
        el.style.opacity = String(1 - Math.min(0.45, Math.abs(c) * 0.3));
      });
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    strip.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const mo = new MutationObserver(onScroll);
    mo.observe(strip, { childList: true });
    return () => {
      strip.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [strength]);

  return (
    <div ref={ref} className={`coverflow ${className}`}>
      {children}
    </div>
  );
};

export default Coverflow;
