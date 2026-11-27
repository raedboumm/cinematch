import React, { useRef } from 'react';

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  max?: number; // max tilt in degrees
  glare?: boolean;
  children: React.ReactNode;
}

/**
 * Wraps content in a 3D card that tilts toward the pointer / finger with a moving light glare.
 * Pure CSS transforms → GPU-accelerated and smooth on phones.
 */
const Tilt3D: React.FC<Props> = ({ max = 14, glare = true, className = '', children, ...rest }) => {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const move = (clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (clientX - r.left) / r.width;
    const py = (clientY - r.top) / r.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty('--rx', `${(0.5 - py) * max * 2}deg`);
      el.style.setProperty('--ry', `${(px - 0.5) * max * 2}deg`);
      el.style.setProperty('--gx', `${px * 100}%`);
      el.style.setProperty('--gy', `${py * 100}%`);
      el.classList.add('tilting');
    });
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.classList.remove('tilting');
  };

  return (
    <div
      ref={ref}
      className={`tilt3d ${className}`}
      onPointerMove={(e) => move(e.clientX, e.clientY)}
      onPointerLeave={reset}
      onPointerUp={reset}
      onPointerCancel={reset}
      {...rest}
    >
      <div className="tilt3d-inner">
        {children}
        {glare && <span className="tilt3d-glare" />}
      </div>
    </div>
  );
};

export default Tilt3D;
