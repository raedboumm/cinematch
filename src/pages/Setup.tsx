import React from 'react';
import { IonContent, IonPage } from '@ionic/react';
import { useSettings } from '../context/SettingsContext';
import { tmdbReady } from '../lib/firebase';

const Setup: React.FC = () => {
  const { t } = useSettings();
  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="setup">
          <div className="logo-orb big float3d" />
          <h1 className="gradient-text">{t('setupTitle')}</h1>
          <p>{t('setupSub')}</p>
          <ol className="setup-steps glass">
            <li>Create a <b>.env</b> file next to package.json (copy <b>.env.example</b>).</li>
            <li>
              TMDB key: {tmdbReady ? '✅' : '❌'} — <code>VITE_TMDB_API_KEY</code>
            </li>
            <li>
              Firebase config: ❌ — <code>VITE_FIREBASE_*</code>
            </li>
            <li>Restart <code>npm run dev</code>.</li>
          </ol>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Setup;
