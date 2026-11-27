import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  IonBadge,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonToggle,
} from '@ionic/react';
import { chatbubbles, create, language, logOut, moon, shieldCheckmark } from 'ionicons/icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useParallax } from '../hooks/useParallax';
import { logout } from '../services/auth';
import { followCounts } from '../services/social';
import { watchUserReviews } from '../services/reviews';
import { genreName } from '../lib/genres';
import type { Lang } from '../lib/i18n';
import Tilt3D from '../components/Tilt3D';
import Reveal from '../components/Reveal';
import { Avatar } from '../components/Bits';

const Me: React.FC = () => {
  const { t, lang, setLang, dark, setDark } = useSettings();
  const { user, unread } = useAuth();
  const history = useHistory();
  const { ref, onScroll } = useParallax(260);
  const [counts, setCounts] = useState({ followers: 0, following: 0 });
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    followCounts(user.uid).then(setCounts).catch(() => undefined);
    return watchUserReviews(user.uid, (r) => setReviewCount(r.length));
  }, [user?.uid]);

  if (!user) return null;

  return (
    <IonPage>
      <IonContent fullscreen scrollEvents onIonScroll={onScroll}>
        <div className="profile-hero me" ref={ref}>
          <div className="aurora" />
          <div className="profile-card-3d">
            <Tilt3D max={14} className="id-card">
              <div className="id-card-shine" />
              <Avatar photo={user.photo} name={user.firstName} size={96} ring />
              <h1>
                {user.firstName} {user.lastName}
              </h1>
              <p className="muted">
                {user.age} {t('yearsOld')} · {user.email}
              </p>
              {user.role === 'admin' && <span className="admin-pill">ADMIN</span>}
              <div className="mini-chips center">
                {user.preferredGenres.map((g) => (
                  <span key={g}>{genreName(g, lang)}</span>
                ))}
              </div>
            </Tilt3D>
          </div>
        </div>

        <div className="page-pad">
          <Reveal effect="zoom">
            <div className="stats-row">
              <div onClick={() => history.push('/tabs/favorites')}><strong>{user.taste.count}</strong><small>{t('movies')}</small></div>
              <div><strong>{counts.followers}</strong><small>{t('followers')}</small></div>
              <div><strong>{counts.following}</strong><small>{t('following')}</small></div>
              <div><strong>{reviewCount}</strong><small>{t('reviews')}</small></div>
            </div>
          </Reveal>

          <Reveal effect="up">
            <IonList inset className="settings-list">
              <IonItem button detail onClick={() => history.push('/edit-profile')}>
                <IonIcon slot="start" icon={create} />
                <IonLabel>{t('editProfile')}</IonLabel>
              </IonItem>
              <IonItem button detail onClick={() => history.push('/chats')}>
                <IonIcon slot="start" icon={chatbubbles} />
                <IonLabel>{t('chats')}</IonLabel>
                {unread > 0 && <IonBadge color="danger" slot="end">{unread}</IonBadge>}
              </IonItem>
              {user.role === 'admin' && (
                <IonItem button detail onClick={() => history.push('/admin')} className="admin-item">
                  <IonIcon slot="start" icon={shieldCheckmark} />
                  <IonLabel>{t('admin')}</IonLabel>
                </IonItem>
              )}
            </IonList>
          </Reveal>

          <Reveal effect="up" delay={80}>
            <IonList inset className="settings-list">
              <IonItem>
                <IonIcon slot="start" icon={moon} />
                <IonToggle checked={dark} onIonChange={(e) => setDark(e.detail.checked)}>
                  {t('darkMode')}
                </IonToggle>
              </IonItem>
              <IonItem>
                <IonIcon slot="start" icon={language} />
                <IonLabel>{t('language')}</IonLabel>
              </IonItem>
              <div className="ion-padding-horizontal ion-padding-bottom">
                <IonSegment value={lang} onIonChange={(e) => setLang(e.detail.value as Lang)}>
                  <IonSegmentButton value="en"><IonLabel>English</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="fr"><IonLabel>Français</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="ar"><IonLabel>العربية</IonLabel></IonSegmentButton>
                </IonSegment>
              </div>
            </IonList>
          </Reveal>

          <Reveal effect="up" delay={160}>
            <IonList inset className="settings-list">
              <IonItem button detail={false} onClick={() => logout().then(() => history.replace('/welcome'))}>
                <IonIcon slot="start" icon={logOut} color="danger" />
                <IonLabel color="danger">{t('logout')}</IonLabel>
              </IonItem>
            </IonList>
          </Reveal>
          <p className="center muted small">CinéMatch v1.0 · Ionic React · Firebase · TMDB</p>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Me;
