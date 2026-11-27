import React, { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonIcon, IonPage, IonRefresher, IonRefresherContent, IonTitle, IonToolbar } from '@ionic/react';
import { chevronForward, film, people } from 'ionicons/icons';
import { useSettings } from '../../context/SettingsContext';
import { loadStats, watchAllUsers, type AdminStats } from '../../services/admin';
import { genreName } from '../../lib/genres';
import Reveal from '../../components/Reveal';
import Tilt3D from '../../components/Tilt3D';
import { Bars } from '../../components/Bits';
import type { AppUser } from '../../types';

const CountUp: React.FC<{ value: number }> = ({ value }) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const s = performance.now();
    const tick = (n: number) => {
      const p = Math.min(1, (n - s) / 800);
      setV(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{v}</>;
};

const AdminDashboard: React.FC = () => {
  const { t, lang } = useSettings();
  const history = useHistory();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => watchAllUsers(setUsers), []);
  const reload = () => loadStats().then(setStats).catch(() => undefined);
  useEffect(() => {
    reload();
  }, []);

  const genres = useMemo(() => {
    const c: Record<number, number> = {};
    users.forEach((u) => u.preferredGenres.forEach((g) => (c[g] = (c[g] ?? 0) + 1)));
    return Object.entries(c)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([g, n]) => ({ label: genreName(Number(g), lang), value: n }));
  }, [users, lang]);

  const ages = useMemo(() => {
    const buckets = [
      { label: '13–17', min: 13, max: 17 },
      { label: '18–24', min: 18, max: 24 },
      { label: '25–34', min: 25, max: 34 },
      { label: '35–49', min: 35, max: 49 },
      { label: '50+', min: 50, max: 200 },
    ];
    return buckets.map((b) => ({ label: b.label, value: users.filter((u) => u.age >= b.min && u.age <= b.max).length }));
  }, [users]);

  const kpis = [
    { label: t('totalUsers'), value: users.length, icon: '👥', grad: 'linear-gradient(135deg,#7c3aed,#c026d3)' },
    { label: t('activeUsers'), value: users.filter((u) => u.active).length, icon: '✅', grad: 'linear-gradient(135deg,#0d9488,#22c55e)' },
    { label: t('totalFavorites'), value: stats?.totalFavorites ?? 0, icon: '❤️', grad: 'linear-gradient(135deg,#e11d48,#f97316)' },
    { label: t('totalReviews'), value: stats?.totalReviews ?? 0, icon: '⭐', grad: 'linear-gradient(135deg,#2563eb,#06b6d4)' },
  ];

  return (
    <IonPage>
      <IonHeader className="ion-no-border glass-header">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/me" text="" />
          </IonButtons>
          <IonTitle>{t('dashboard')}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={async (e) => { await reload(); e.detail.complete(); }}>
          <IonRefresherContent />
        </IonRefresher>
        <div className="page-pad">
          <div className="kpi-grid">
            {kpis.map((k, i) => (
              <Reveal key={k.label} effect="flip" delay={i * 90}>
                <Tilt3D max={12} className="kpi" style={{ ['--grad' as string]: k.grad } as React.CSSProperties}>
                  <span className="kpi-icon">{k.icon}</span>
                  <strong><CountUp value={k.value} /></strong>
                  <small>{k.label}</small>
                </Tilt3D>
              </Reveal>
            ))}
          </div>

          <div className="admin-nav">
            <button className="glass" onClick={() => history.push('/admin/users')}>
              <IonIcon icon={people} /> {t('users')} <IonIcon icon={chevronForward} className="end" />
            </button>
            <button className="glass" onClick={() => history.push('/admin/movies')}>
              <IonIcon icon={film} /> {t('catalog')} <IonIcon icon={chevronForward} className="end" />
            </button>
          </div>

          <Reveal effect="up">
            <div className="panel glass">
              <h3>🏆 {t('topMovies')}</h3>
              {stats?.topMovies.length ? (
                <div className="top-movies">
                  {stats.topMovies.map((m, i) => (
                    <div key={m.id} className="top-movie" onClick={() => history.push(`/movie/${m.id}`)}>
                      <span className="rank">{i + 1}</span>
                      {m.poster && <img src={m.poster} alt="" />}
                      <span className="tm-title">{m.title}</span>
                      <b>❤️ {m.count}</b>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="muted">—</p>
              )}
            </div>
          </Reveal>

          <Reveal effect="up">
            <div className="panel glass">
              <h3>🎭 {t('genreSplit')}</h3>
              <Bars data={genres} color="linear-gradient(90deg,#7c3aed,#e879f9)" />
            </div>
          </Reveal>

          <Reveal effect="up">
            <div className="panel glass">
              <h3>🎂 {t('ageSplit')}</h3>
              <Bars data={ages} color="linear-gradient(90deg,#f59e0b,#f5b942)" />
            </div>
          </Reveal>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default AdminDashboard;
