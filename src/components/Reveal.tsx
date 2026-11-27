import React, { useEffect, useRef } from 'react';

type Effect = 'up' | 'flip' | 'zoom' | 'left' | 'right' | 'swing';

interface Props {
  children: React.ReactNode;
  effect?: Effect;
  delay?: number; // ms
  className?: string;
  as?: 'div' | 'section';
}

/**
 * Scroll-triggered 3D entrance: content starts rotated/pushed back in 3D space and
 * animates into place the moment it scrolls into view.
 */
const Reveal: React.FC<Props> = ({ children, effect = 'up', delay = 0, className = '', as = 'div' }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      el.classList.add('in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('in');
            io.disconnect();
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as as 'div';
  return (
    <Tag ref={ref} className={`reveal reveal-${effect} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
};

export default Reveal;
