import React, { useEffect, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonPage, IonSpinner, IonToolbar } from '@ionic/react';
import { chatbubbles, personAdd, personRemove } from 'ionicons/icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useParallax } from '../hooks/useParallax';
import { follow, followCounts, getUser, openChat, unfollow, watchIsFollowing } from '../services/social';
import { getFavorites } from '../services/favorites';
import { computeMatch, MATCH_THRESHOLD } from '../services/matching';
import { watchUserReviews } from '../services/reviews';
import { genreName } from '../lib/genres';
import MatchRing from '../components/MatchRing';
import MovieCard from '../components/MovieCard';
import Reveal from '../components/Reveal';
import Tilt3D from '../components/Tilt3D';
import { Avatar, Stars } from '../components/Bits';
import type { AppUser, FavoriteMovie, Review } from '../types';

const UserProfile: React.FC = () => {
  const { uid } = useParams<{ uid: string }>();
  const { t, lang } = useSettings();
  const { user: me } = useAuth();
  const history = useHistory();
  const { ref, onScroll } = useParallax(260);
  const [u, setU] = useState<AppUser | null>(null);
  const [favs, setFavs] = useState<FavoriteMovie[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [following, setFollowing] = useState(false);
  const [counts, setCounts] = useState({ followers: 0, following: 0 });

  useEffect(() => {
    getUser(uid).then(setU);
    getFavorites(uid).then(setFavs).catch(() => setFavs([]));
    followCounts(uid).then(setCounts).catch(() => undefined);
    return watchUserReviews(uid, setReviews);
  }, [uid]);

  useEffect(() => (me ? watchIsFollowing(me.uid, uid, setFollowing) : undefined), [me?.uid, uid]);

  if (!u || !me) {
    return (
      <IonPage>
        <IonContent className="center-page">
          <IonSpinner name="crescent" />
        </IonContent>
      </IonPage>
    );
  }

  const match = computeMatch(me, u);

  const toggleFollow = async () => {
    if (following) {
      await unfollow(me.uid, uid);
      setCounts((c) => ({ ...c, followers: c.followers - 1 }));
    } else {
      await follow(me.uid, uid);
      setCounts((c) => ({ ...c, followers: c.followers + 1 }));
    }
  };

  const message = async () => {
    const id = await openChat(me, u);
    history.push(`/chat/${id}`);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border transparent-header floating-header">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/matches" text="" className="glass-round" />
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent scrollEvents onIonScroll={onScroll}>
        <div className="profile-hero" ref={ref}>
          <div className="profile-collage">
            {favs.slice(0, 6).map((f) => (
              <div key={f.id} style={{ backgroundImage: f.poster ? `url(${f.poster})` : undefined }} />
            ))}
          </div>
          <div className="profile-hero-fade" />
          <div className="profile-card-3d">
            <Tilt3D max={12} className="profile-avatar-tilt">
              <Avatar photo={u.photo} name={u.firstName} size={110} ring />
            </Tilt3D>
            <h1>
              {u.firstName} {u.lastName}
            </h1>
            <p className="muted">
              {u.age} {t('yearsOld')}
            </p>
            {u.bio && <p className="bio">{u.bio}</p>}
          </div>
        </div>

        <div className="page-pad">
          <Reveal effect="zoom">
            <div className={`match-banner glass ${match.score > MATCH_THRESHOLD ? 'is-match' : ''}`}>
              <MatchRing score={match.score} size={84} label={t('match')} />
              <div>
                <strong>{match.score > MATCH_THRESHOLD ? '💞 ' : ''}{t('inCommon')}</strong>
                <div className="mini-chips">
                  {match.commonGenres.map((g) => (
                    <span key={g}>{genreName(g, lang)}</span>
                  ))}
                  {match.commonActors.slice(0, 3).map((a) => (
                    <span key={a} className="gold-chip">{a}</span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <div className="stats-row">
            <div><strong>{u.taste.count}</strong><small>{t('movies')}</small></div>
            <div><strong>{counts.followers}</strong><small>{t('followers')}</small></div>
            <div><strong>{counts.following}</strong><small>{t('following')}</small></div>
            <div><strong>{reviews.length}</strong><small>{t('reviews')}</small></div>
          </div>

          {uid !== me.uid && (
            <div className="detail-actions">
              <IonButton expand="block" className={following ? 'btn-glass' : 'btn-glow'} fill={following ? 'clear' : 'solid'} onClick={toggleFollow}>
                <IonIcon slot="start" icon={following ? personRemove : personAdd} />
                {following ? t('unfollow') : t('follow')}
              </IonButton>
              <IonButton expand="block" fill="clear" className="btn-glass" onClick={message}>
                <IonIcon slot="start" icon={chatbubbles} /> {t('message')}
              </IonButton>
            </div>
          )}

          <h2 className="row-title">{t('theirList')}</h2>
          <div className="grid">
            {favs.map((f, i) => (
              <Reveal key={f.id} effect="flip" delay={(i % 3) * 70}>
                <MovieCard
                  movie={f}
                  size="sm"
                  badge={match.commonMovies.includes(f.id) ? <span className="common-badge">💞</span> : undefined}
                />
              </Reveal>
            ))}
          </div>

          {reviews.length > 0 && (
            <>
              <h2 className="row-title">{t('reviews')}</h2>
              {reviews.map((r) => (
                <Reveal key={r.id} effect="up">
                  <div className="review glass" onClick={() => history.push(`/movie/${r.movieId}`)}>
                    <div>
                      <div className="review-head">
                        <strong>{r.movieTitle}</strong>
                        <Stars value={r.rating} size={12} />
                      </div>
                      {r.text && <p>{r.text}</p>}
                    </div>
                  </div>
                </Reveal>
              ))}
            </>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default UserProfile;
