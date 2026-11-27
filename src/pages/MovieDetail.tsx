import React, { useEffect, useMemo, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import {
  IonActionSheet,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
  IonSpinner,
  IonTextarea,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import { add, checkmark, paperPlane, play, star, time, trash } from 'ionicons/icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useParallax } from '../hooks/useParallax';
import { tmdb } from '../lib/tmdb';
import { genreName } from '../lib/genres';
import { addFavorite, removeFavorite } from '../services/favorites';
import { deleteReview, saveReview, watchReviews } from '../services/reviews';
import { sendMessage, watchChats } from '../services/social';
import { getCatalogMovie } from '../services/admin';
import Tilt3D from '../components/Tilt3D';
import Reveal from '../components/Reveal';
import Coverflow from '../components/Coverflow';
import MovieRow from '../components/MovieRow';
import { Avatar, Stars } from '../components/Bits';
import type { Chat, MovieFull, MovieLite, Review } from '../types';

const seed = (id: string): MovieLite | null => {
  try {
    const s = sessionStorage.getItem(`cm.movie.${id}`);
    return s ? (JSON.parse(s) as MovieLite) : null;
  } catch {
    return null;
  }
};

const MovieDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useSettings();
  const { user } = useAuth();
  const history = useHistory();
  const { ref: parRef, onScroll } = useParallax(420);

  const [base, setBase] = useState<MovieLite | null>(() => seed(id));
  const [full, setFull] = useState<MovieFull | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [myRating, setMyRating] = useState(0);
  const [myText, setMyText] = useState('');
  const [busy, setBusy] = useState(false);
  const [chats, setChats] = useState<Chat[]>([]);
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let alive = true;
    setFull(null);
    setShowTrailer(false);
    if (id.startsWith('m_')) {
      getCatalogMovie(id).then((m) => alive && m && setBase(m));
    } else {
      tmdb
        .details(id)
        .then((m) => {
          if (!alive) return;
          setFull(m);
          setBase(m);
        })
        .catch(() => undefined);
    }
    return () => {
      alive = false;
    };
  }, [id, lang]);

  useEffect(() => watchReviews(id, setReviews), [id]);
  useEffect(() => (user ? watchChats(user.uid, setChats) : undefined), [user?.uid]);

  const mine = reviews.find((r) => r.uid === user?.uid);
  useEffect(() => {
    if (mine) {
      setMyRating(mine.rating);
      setMyText(mine.text);
    }
  }, [mine?.id]);

  const avg = useMemo(() => (reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0), [reviews]);
  const movie = full ?? base;
  const inList = !!user?.taste.favoriteIds.includes(id);

  const toggleList = async () => {
    if (!user || !movie) return;
    setBusy(true);
    try {
      if (inList) await removeFavorite(user.uid, user.preferredGenres, id);
      else await addFavorite(user.uid, user.preferredGenres, movie, full?.cast);
      if (navigator.vibrate) navigator.vibrate(15);
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    if (!user || !movie || !myRating) return;
    await saveReview(user, id, movie.title, myRating, myText);
    setToast('✓');
  };

  const share = async (chat: Chat) => {
    if (!user || !movie) return;
    await sendMessage(chat, user.uid, '', { id, title: movie.title, poster: movie.poster });
    setToast('🎬 ✓');
  };

  if (!movie) {
    return (
      <IonPage>
        <IonContent className="center-page">
          <IonSpinner name="crescent" />
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader className="ion-no-border transparent-header floating-header">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/discover" text="" className="glass-round" />
          </IonButtons>
          <IonButtons slot="end">
            <IonButton className="glass-round" onClick={() => setShareOpen(true)} disabled={!chats.length}>
              <IonIcon slot="icon-only" icon={paperPlane} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent scrollEvents onIonScroll={onScroll} className="movie-detail">
        <div className="detail-parallax" ref={parRef}>
          <div className="detail-backdrop" style={{ backgroundImage: `url(${movie.backdrop ?? movie.poster ?? ''})` }} />
          <div className="detail-backdrop-fade" />
          <div className="detail-head">
            <Tilt3D max={18} className="detail-poster">
              {movie.poster ? <img src={movie.poster} alt={movie.title} /> : <div className="poster-fallback">🎬</div>}
            </Tilt3D>
            <div className="detail-meta">
              <h1>{movie.title}</h1>
              {full?.tagline && <p className="tagline">“{full.tagline}”</p>}
              <div className="meta-line">
                {movie.year && <span>{movie.year}</span>}
                {full?.runtime ? (
                  <span>
                    <IonIcon icon={time} /> {full.runtime} {t('min')}
                  </span>
                ) : null}
                <span className="gold">
                  <IonIcon icon={star} /> {movie.rating.toFixed(1)}
                </span>
              </div>
              <div className="mini-chips">
                {movie.genreIds.map((g) => (
                  <span key={g}>{genreName(g, lang)}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="detail-body">
          <div className="detail-actions">
            <IonButton expand="block" className={inList ? 'btn-glass' : 'btn-glow'} fill={inList ? 'clear' : 'solid'} onClick={toggleList} disabled={busy}>
              <IonIcon slot="start" icon={inList ? checkmark : add} />
              {inList ? t('inList') : t('addToList')}
            </IonButton>
            {full?.trailerKey && (
              <IonButton expand="block" fill="clear" className="btn-glass" onClick={() => setShowTrailer(true)}>
                <IonIcon slot="start" icon={play} /> {t('trailer')}
              </IonButton>
            )}
          </div>

          {showTrailer && full?.trailerKey && (
            <Reveal effect="zoom" className="trailer">
              <iframe
                src={`https://www.youtube.com/embed/${full.trailerKey}?autoplay=1&rel=0`}
                title="Trailer"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </Reveal>
          )}

          {movie.overview && (
            <Reveal effect="up">
              <h2 className="row-title">{t('overview')}</h2>
              <p className="overview">{movie.overview}</p>
            </Reveal>
          )}

          {full && full.cast.length > 0 && (
            <Reveal effect="flip">
              <h2 className="row-title">{t('cast')}</h2>
              <Coverflow className="cast-strip" strength={25}>
                {full.cast.map((c) => (
                  <div key={c.id} className="cast-card">
                    <div className="cast-photo">{c.profile ? <img src={c.profile} alt={c.name} loading="lazy" /> : <span>🎭</span>}</div>
                    <strong>{c.name}</strong>
                    <small>{c.character}</small>
                  </div>
                ))}
              </Coverflow>
            </Reveal>
          )}

          {/* ---------- Reviews ---------- */}
          <Reveal effect="up" className="reviews">
            <h2 className="row-title">
              {t('reviews')}
              {reviews.length > 0 && (
                <span className="review-avg">
                  <Stars value={avg} size={14} /> {avg.toFixed(1)} ({reviews.length})
                </span>
              )}
            </h2>
            <div className="review-form glass">
              <span className="muted small">{t('rateIt')}</span>
              <Stars value={myRating} onChange={setMyRating} size={28} />
              <IonTextarea className="cm-input" fill="outline" placeholder={t('reviewPh')} autoGrow value={myText} onIonInput={(e) => setMyText(String(e.detail.value ?? ''))} />
              <div className="row-end">
                {mine && (
                  <IonButton fill="clear" color="danger" size="small" onClick={() => { deleteReview(mine.id); setMyRating(0); setMyText(''); }}>
                    <IonIcon slot="icon-only" icon={trash} />
                  </IonButton>
                )}
                <IonButton size="small" className="btn-glow" disabled={!myRating} onClick={publish}>
                  {t('publish')}
                </IonButton>
              </div>
            </div>
            {!reviews.length && <p className="muted center">{t('noReviews')}</p>}
            {reviews.map((r, i) => (
              <Reveal key={r.id} effect={i % 2 ? 'right' : 'left'}>
                <div className="review glass" onClick={() => r.uid !== user?.uid && history.push(`/user/${r.uid}`)}>
                  <Avatar photo={r.photo} name={r.name} size={38} />
                  <div>
                    <div className="review-head">
                      <strong>{r.name}</strong>
                      <Stars value={r.rating} size={12} />
                    </div>
                    {r.text && <p>{r.text}</p>}
                    <small className="muted">{new Date(r.createdAt).toLocaleDateString(lang)}</small>
                  </div>
                </div>
              </Reveal>
            ))}
          </Reveal>

          {full && <MovieRow title={t('similar')} icon="✨" movies={full.similar} />}
        </div>

        <IonActionSheet
          isOpen={shareOpen}
          header={t('shareWith')}
          onDidDismiss={() => setShareOpen(false)}
          buttons={[
            ...chats.map((c) => {
              const other = c.members.find((m) => m !== user?.uid) ?? '';
              return { text: c.profiles[other]?.name ?? '…', handler: () => { share(c); } };
            }),
            { text: t('cancel'), role: 'cancel' },
          ]}
        />
        <IonToast isOpen={!!toast} message={toast} duration={1200} onDidDismiss={() => setToast('')} position="top" />
      </IonContent>
    </IonPage>
  );
};

export default MovieDetail;
