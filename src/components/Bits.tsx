import React from 'react';
import { IonIcon } from '@ionic/react';
import { star, starOutline } from 'ionicons/icons';
import { GENRES } from '../lib/genres';
import type { Lang } from '../lib/i18n';

/* ---------- Avatar ---------- */
export const Avatar: React.FC<{ photo: string | null; name: string; size?: number; ring?: boolean }> = ({ photo, name, size = 44, ring }) => (
  <div className={`avatar ${ring ? 'avatar-ring' : ''}`} style={{ width: size, height: size, fontSize: size * 0.4 }}>
    {photo ? <img src={photo} alt={name} /> : <span>{name.trim().charAt(0).toUpperCase() || '?'}</span>}
  </div>
);

/* ---------- Stars ---------- */
export const Stars: React.FC<{ value: number; onChange?: (v: number) => void; size?: number }> = ({ value, onChange, size = 18 }) => (
  <div className={`stars ${onChange ? 'stars-input' : ''}`} style={{ fontSize: size }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <IonIcon
        key={i}
        icon={i <= Math.round(value) ? star : starOutline}
        onClick={onChange ? () => onChange(i) : undefined}
        className={i <= Math.round(value) ? 'on' : ''}
      />
    ))}
  </div>
);

/* ---------- Empty state ---------- */
export const EmptyState: React.FC<{ emoji: string; title: string; sub?: string; children?: React.ReactNode }> = ({ emoji, title, sub, children }) => (
  <div className="empty-state">
    <div className="empty-emoji float3d">{emoji}</div>
    <h3>{title}</h3>
    {sub && <p>{sub}</p>}
    {children}
  </div>
);

/* ---------- Genre picker ---------- */
export const GenrePicker: React.FC<{ value: number[]; onChange: (v: number[]) => void; lang: Lang }> = ({ value, onChange, lang }) => (
  <div className="genre-grid">
    {GENRES.map((g) => {
      const on = value.includes(g.id);
      return (
        <button
          type="button"
          key={g.id}
          className={`genre-chip ${on ? 'on' : ''}`}
          onClick={() => onChange(on ? value.filter((x) => x !== g.id) : [...value, g.id])}
        >
          <span>{g.emoji}</span>
          {g[lang]}
        </button>
      );
    })}
  </div>
);

/* ---------- Bars chart (admin) ---------- */
export const Bars: React.FC<{ data: { label: string; value: number; sub?: string }[]; color?: string }> = ({ data, color = 'var(--cm-accent)' }) => {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="bars">
      {data.map((d) => (
        <div className="bar-row" key={d.label}>
          <span className="bar-label">{d.label}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(d.value / max) * 100}%`, background: color }} />
          </div>
          <span className="bar-value">{d.value}</span>
        </div>
      ))}
    </div>
  );
};

/* ---------- Animated poster wall background (welcome / login) ---------- */
export const PosterWall: React.FC<{ posters: string[] }> = ({ posters }) => {
  const cols = [0, 1, 2, 3, 4];
  const list = posters.length ? posters : Array.from({ length: 15 }).map(() => '');
  return (
    <div className="poster-wall" slot="fixed" aria-hidden>
      <div className="poster-wall-plane">
        {cols.map((c) => (
          <div key={c} className={`poster-col ${c % 2 ? 'down' : 'up'}`}>
            {[...list, ...list].slice(c * 3, c * 3 + 12).concat([...list, ...list].slice(0, 6)).map((p, i) => (
              <div key={i} className="wall-poster" style={p ? { backgroundImage: `url(${p})` } : undefined} />
            ))}
          </div>
        ))}
      </div>
      <div className="poster-wall-fade" />
    </div>
  );
};
