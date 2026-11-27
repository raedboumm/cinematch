import { useCallback, useRef } from 'react';

/**
 * Scroll-driven parallax. Attach `onScroll` to <IonContent scrollEvents onIonScroll={...}>
 * and `ref` to any element: it receives a live `--scroll` CSS variable (px) and
 * `--progress` (0 → 1 over the first `distance` px), which CSS uses for 3D/parallax effects.
 */
export function useParallax<T extends HTMLElement = HTMLDivElement>(distance = 320) {
  const ref = useRef<T>(null);
  const raf = useRef(0);

  const onScroll = useCallback(
    (e: CustomEvent<{ scrollTop: number }>) => {
      const y = e.detail.scrollTop;
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        el.style.setProperty('--scroll', `${y}`);
        el.style.setProperty('--progress', `${Math.min(1, Math.max(0, y / distance))}`);
      });
    },
    [distance]
  );

  return { ref, onScroll };
}
