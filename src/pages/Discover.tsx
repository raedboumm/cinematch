import React, { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { IonBadge, IonButton, IonContent, IonIcon, IonPage, IonRefresher, IonRefresherContent } from '@ionic/react';
import { add, chatbubbles, checkmark, play } from 'ionicons/icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useParallax } from '../hooks/useParallax';
import { tmdb } from '../lib/tmdb';
import { GENRES, genreEmoji, genreName } from '../lib/genres';
import { watchCatalog } from '../services/admin';
import { addFavorite, removeFavorite } from '../services/favorites';
import MovieRow from '../components/MovieRow';
import Reveal from '../components/Reveal';
import { Avatar } from '../components/Bits';
import type { MovieLite } from '../types';

type Rows = Record<'trending' | 'popular' | 'topRated' | 'upcoming' | 'g1' | 'g2', MovieLite[]>;
const emptyRows: Rows = { trending: [], popular: [], topRated: [], upcoming: [], g1: [], g2: [] };

const Discover: React.FC = () => {
  const { t, lang } = useSettings();
  const { user, unread } = useAuth();
  const history = useHistory();
  const { ref: heroRef, onScroll } = useParallax(360);
  const [rows, setRows] = useState<Rows>(emptyRows);
  const [loading, setLoading] = useState(true);
  const [catalog, setCatalog] = useState<MovieLite[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const topGenres = useMemo(() => (user?.taste.topGenres.length ? user.taste.topGenres : user?.preferredGenres ?? []).slice(0, 2), [user]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const [g1, g2] = topGenres;
    Promise.allSettled([
      tmdb.trending(),
      tmdb.popular(),
      tmdb.topRated(),
      tmdb.upcoming(),
      g1 ? tmdb.byGenre(g1) : Promise.resolve([]),
      g2 ? tmdb.byGenre(g2, 2) : Promise.resolve([]),
    ]).then((res) => {
      if (!alive) return;
      const v = res.map((r) => (r.status === 'fulfilled' ? r.value : []));
      setRows({ trending: v[0], popular: v[1], topRated: v[2], upcoming: v[3], g1: v[4], g2: v[5] });
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [lang, topGenres.join(','), reloadKey]);

  useEffect(() => watchCatalog(setCatalog), []);

  const heroes = rows.trending.filter((m) => m.backdrop).slice(0, 6);
  useEffect(() => {
    if (heroes.length < 2) return;
    const id = setInterval(() => setHeroIndex((i) => (i + 1) % heroes.length), 6500);
    return () => clearInterval(id);
  }, [heroes.length]);
  const hero = heroes[heroIndex % Math.max(1, heroes.length)];
  const inList = !!hero && !!user?.taste.favoriteIds.includes(hero.id);

  const toggleHero = async () => {
    if (!user || !hero) return;
    if (inList) await removeFavorite(user.uid, user.preferredGenres, hero.id);
    else await addFavorite(user.uid, user.preferredGenres, hero);
  };

  const openMovie = (m: MovieLite) => {
    sessionStorage.setItem(`cm.movie.${m.id}`, JSON.stringify(m));
    history.push(`/movie/${m.id}`);
  };

  return (
    <IonPage>
      <IonContent fullscreen scrollEvents onIonScroll={onScroll} className="discover">
        <IonRefresher
          slot="fixed"
          onIonRefresh={(e) => {
            setReloadKey((k) => k + 1);
            setTimeout(() => e.detail.complete(), 900);
          }}
        >
          <IonRefresherContent />
        </IonRefresher>

        {/* ---------- Parallax 3D hero ---------- */}
        <div className="hero" ref={heroRef}>
          {heroes.map((h, i) => (
            <div
              key={h.id}
              className={`hero-bg ${i === heroIndex ? 'active' : ''}`}
              style={{ backgroundImage: `url(${h.backdrop})` }}
            />
          ))}
          {!hero && <div className="hero-bg active skeleton" />}
          <div className="hero-vignette" />

          <div className="hero-top">
            <div className="hello" onClick={() => history.push('/tabs/me')}>
              {user && <Avatar photo={user.photo} name={user.firstName} size={40} ring />}
              <div>
                <small>{t('hello')} 👋</small>
                <strong>{user?.firstName}</strong>
              </div>
            </div>
            <button className="icon-btn glass" onClick={() => history.push('/chats')} aria-label={t('chats')}>
              <IonIcon icon={chatbubbles} />
              {unread > 0 && <IonBadge color="danger">{unread}</IonBadge>}
            </button>
          </div>

          {hero && (
            <div className="hero-content" key={hero.id}>
              <div className="hero-genres">
                {hero.genreIds.slice(0, 3).map((g) => (
                  <span key={g}>{genreName(g, lang)}</span>
                ))}
              </div>
              <h1 className="hero-title">{hero.title}</h1>
              <div className="hero-actions">
                <IonButton className="btn-glow" onClick={() => openMovie(hero)}>
                  <IonIcon slot="start" icon={play} /> {t('details')}
                </IonButton>
                <IonButton fill="clear" className="btn-glass" onClick={toggleHero}>
                  <IonIcon slot="start" icon={inList ? checkmark : add} /> {inList ? t('inList') : t('addToList')}
                </IonButton>
              </div>
              <div className="hero-dots">
                {heroes.map((h, i) => (
                  <span key={h.id} className={i === heroIndex ? 'on' : ''} onClick={() => setHeroIndex(i)} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ---------- Rows ---------- */}
        <div className="rows">
          <MovieRow title={t('trending')} icon="🔥" movies={rows.trending} loading={loading} />
          <MovieRow title={t('featured')} icon="🏆" movies={catalog} />
          {topGenres[0] && (
            <MovieRow title={`${t('forYou')} ${genreName(topGenres[0], lang)}`} icon={genreEmoji(topGenres[0])} movies={rows.g1} loading={loading} />
          )}

          <Reveal effect="zoom" className="genre-section">
            <h2 className="row-title">
              <span className="row-icon">🎭</span>
              {t('browseGenres')}
            </h2>
            <div className="genre-cubes">
              {GENRES.map((g, i) => (
                <button
                  key={g.id}
                  className="genre-cube"
                  style={{ ['--i' as string]: i } as React.CSSProperties}
                  onClick={() => history.push(`/tabs/search?genre=${g.id}`)}
                >
                  <span className="cube-emoji">{g.emoji}</span>
                  <span>{g[lang]}</span>
                </button>
              ))}
            </div>
          </Reveal>

          <MovieRow title={t('popular')} icon="⭐" movies={rows.popular} loading={loading} />
          {topGenres[1] && (
            <MovieRow title={`${t('forYou')} ${genreName(topGenres[1], lang)}`} icon={genreEmoji(topGenres[1])} movies={rows.g2} loading={loading} />
          )}
          <MovieRow title={t('topRated')} icon="🏅" movies={rows.topRated} loading={loading} />
          <MovieRow title={t('upcoming')} icon="📅" movies={rows.upcoming} loading={loading} />
          <div className="tmdb-credit">Data by TMDB · This product uses the TMDB API but is not endorsed or certified by TMDB.</div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Discover;
