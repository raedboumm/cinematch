import React, { useEffect, useState } from 'react';
import { IonButton, IonContent, IonPage } from '@ionic/react';
import { useSettings } from '../context/SettingsContext';
import { PosterWall } from '../components/Bits';
import { tmdb } from '../lib/tmdb';
import { tmdbReady } from '../lib/firebase';
import type { Lang } from '../lib/i18n';

export const LangSwitch: React.FC = () => {
  const { lang, setLang } = useSettings();
  return (
    <div className="lang-switch">
      {(['en', 'fr', 'ar'] as Lang[]).map((l) => (
        <button key={l} className={l === lang ? 'on' : ''} onClick={() => setLang(l)}>
          {l === 'ar' ? 'ع' : l.toUpperCase()}
        </button>
      ))}
    </div>
  );
};

export const usePosterWall = () => {
  const [posters, setPosters] = useState<string[]>([]);
  useEffect(() => {
    if (!tmdbReady) return;
    tmdb.trending().then((m) => setPosters(m.map((x) => x.poster!).filter(Boolean))).catch(() => undefined);
  }, []);
  return posters;
};

const Welcome: React.FC = () => {
  const { t } = useSettings();
  const posters = usePosterWall();

  return (
    <IonPage>
      <IonContent fullscreen scrollY={false} className="welcome">
        <PosterWall posters={posters} />
        <LangSwitch />
        <div className="welcome-body">
          <div className="hero-3d">
            <div className="logo-orb big" />
            <div className="orbit"><span>🎬</span><span>🍿</span><span>⭐</span></div>
          </div>
          <h1 className="brand-title">
            Ciné<span>Match</span>
          </h1>
          <p className="welcome-tag">{t('tagline')}</p>
          <IonButton expand="block" className="btn-glow" routerLink="/register">
            {t('getStarted')}
          </IonButton>
          <IonButton expand="block" fill="clear" className="btn-ghost" routerLink="/login">
            {t('haveAccount')}
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Welcome;
