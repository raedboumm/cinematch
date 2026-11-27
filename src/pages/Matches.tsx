import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { chatbubbles, chevronDown, chevronUp, refresh } from 'ionicons/icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { findMatches, MATCH_THRESHOLD, WEIGHTS } from '../services/matching';
import { openChat } from '../services/social';
import { genreName } from '../lib/genres';
import MatchRing from '../components/MatchRing';
import Reveal from '../components/Reveal';
import { Avatar, EmptyState } from '../components/Bits';
import type { MatchResult } from '../types';

const ROWS: { key: keyof typeof WEIGHTS; label: string; color: string; icon: string }[] = [
  { key: 'favorites', label: 'wFavorites', color: '#d946ef', icon: '🎬' },
  { key: 'genres', label: 'wGenres', color: '#3b82f6', icon: '🎭' },
  { key: 'actors', label: 'wActors', color: '#f59e0b', icon: '🧑‍🎤' },
  { key: 'year', label: 'wYear', color: '#14b8a6', icon: '📅' },
  { key: 'rating', label: 'wRating', color: '#ef4444', icon: '⭐' },
];

const MatchCard: React.FC<{ m: MatchResult }> = ({ m }) => {
  const { t, lang } = useSettings();
  const { user } = useAuth();
  const history = useHistory();
  const [flipped, setFlipped] = useState(false);
  const isMatch = m.score > MATCH_THRESHOLD;

  const message = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    const id = await openChat(user, m.user);
    history.push(`/chat/${id}`);
  };

  return (
    <div className={`flip-card ${flipped ? 'flipped' : ''} ${isMatch ? 'is-match' : ''}`} onClick={() => setFlipped(!flipped)}>
      <div className="flip-inner">
        {/* FRONT */}
        <div className="flip-face front glass">
          <Avatar photo={m.user.photo} name={m.user.firstName} size={64} ring={isMatch} />
          <div className="match-info">
            <h3>
              {m.user.firstName} {m.user.lastName}
            </h3>
            <p className="muted">
              {m.user.age} {t('yearsOld')} · {m.user.taste.count} {t('movies')}
            </p>
            <div className="mini-chips">
              {m.commonGenres.slice(0, 3).map((g) => (
                <span key={g}>{genreName(g, lang)}</span>
              ))}
            </div>
          </div>
          <MatchRing score={m.score} label={t('match')} />
          {isMatch && <span className="match-flag">💞</span>}
        </div>
        {/* BACK */}
        <div className="flip-face back glass">
          <div className="breakdown">
            {ROWS.map((r) => (
              <div className="bd-row" key={r.key}>
                <span className="bd-label">
                  {r.icon} {t(r.label)} <small>{Math.round(WEIGHTS[r.key] * 100)}%</small>
                </span>
                <div className="bd-track">
                  <div className="bd-fill" style={{ width: `${m.breakdown[r.key] * 100}%`, background: r.color }} />
                </div>
              </div>
            ))}
          </div>
          {m.commonActors.length > 0 && (
            <p className="muted small">
              {t('inCommon')}: {m.commonActors.slice(0, 3).join(', ')}
            </p>
          )}
          <div className="flip-actions">
            <IonButton size="small" fill="clear" className="btn-glass" onClick={(e) => { e.stopPropagation(); history.push(`/user/${m.user.uid}`); }}>
              {t('details')}
            </IonButton>
            <IonButton size="small" className="btn-glow" onClick={message}>
              <IonIcon slot="start" icon={chatbubbles} /> {t('message')}
            </IonButton>
          </div>
        </div>
      </div>
    </div>
  );
};

const Matches: React.FC = () => {
  const { t } = useSettings();
  const { user, unread } = useAuth();
  const history = useHistory();
  const [all, setAll] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [seg, setSeg] = useState<'matches' | 'all'>('matches');
  const [showHow, setShowHow] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      setAll(await findMatches(user));
    } finally {
      setLoading(false);
    }
  };

  // recompute whenever my taste changes
  useEffect(() => {
    load();
  }, [user?.uid, user?.taste.favoriteIds.join(','), user?.taste.topGenres.join(',')]);

  const list = seg === 'matches' ? all.filter((m) => m.score > MATCH_THRESHOLD) : all;

  return (
    <IonPage>
      <IonHeader className="ion-no-border glass-header">
        <IonToolbar>
          <IonTitle>{t('matchTitle')}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => history.push('/chats')}>
              <IonIcon slot="icon-only" icon={chatbubbles} />
              {unread > 0 && <IonBadge color="danger" className="corner-badge">{unread}</IonBadge>}
            </IonButton>
          </IonButtons>
        </IonToolbar>
        <IonToolbar>
          <IonSegment value={seg} onIonChange={(e) => setSeg(e.detail.value as 'matches' | 'all')}>
            <IonSegmentButton value="matches">
              <IonLabel>
                💞 {t('topMatches')} ({all.filter((m) => m.score > MATCH_THRESHOLD).length})
              </IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="all">
              <IonLabel>👥 {t('allUsers')}</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={async (e) => { await load(); e.detail.complete(); }}>
          <IonRefresherContent />
        </IonRefresher>

        <Reveal effect="zoom">
          <div className="how-card glass" onClick={() => setShowHow(!showHow)}>
            <div className="how-head">
              <span>🎯 {t('howWorks')}</span>
              <IonIcon icon={showHow ? chevronUp : chevronDown} />
            </div>
            {showHow && (
              <div className="how-body">
                {ROWS.map((r, i) => (
                  <div className="how-row" key={r.key} style={{ ['--i' as string]: i } as React.CSSProperties}>
                    <span>{r.icon} {t(r.label)}</span>
                    <b style={{ background: r.color }}>{Math.round(WEIGHTS[r.key] * 100)}%</b>
                  </div>
                ))}
                <div className="how-threshold">🤝 {t('threshold')}</div>
              </div>
            )}
          </div>
        </Reveal>

        {loading && !all.length ? (
          <div className="match-list">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flip-card skeleton" />
            ))}
          </div>
        ) : !list.length ? (
          <EmptyState emoji="💫" title={t('matchEmpty')} sub={t('matchEmptySub')}>
            <IonButton className="btn-glow" onClick={load}>
              <IonIcon slot="start" icon={refresh} /> OK
            </IonButton>
          </EmptyState>
        ) : (
          <div className="match-list">
            {list.map((m, i) => (
              <Reveal key={m.user.uid} effect="swing" delay={Math.min(i, 5) * 80}>
                <MatchCard m={m} />
              </Reveal>
            ))}
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Matches;
