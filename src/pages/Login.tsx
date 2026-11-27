import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonPage, IonSpinner, IonToolbar } from '@ionic/react';
import { useSettings } from '../context/SettingsContext';
import { authErrorKey, login } from '../services/auth';
import { PosterWall } from '../components/Bits';
import Tilt3D from '../components/Tilt3D';
import { usePosterWall } from './Welcome';

const Login: React.FC = () => {
  const { t } = useSettings();
  const history = useHistory();
  const posters = usePosterWall();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email || !password) return setError(t('errFields'));
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      history.replace('/tabs/discover');
    } catch (err) {
      setError(t(authErrorKey(err)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border transparent-header">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/welcome" text="" />
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="auth-page">
        <PosterWall posters={posters} />
        <div className="auth-center">
          <Tilt3D max={6} className="auth-card-wrap">
            <form className="auth-card glass" onSubmit={submit}>
              <div className="logo-orb" />
              <h1>{t('welcomeBack')}</h1>
              <p className="muted">{t('loginSub')}</p>
              <IonInput
                className="cm-input"
                type="email"
                label={t('email')}
                labelPlacement="floating"
                fill="outline"
                value={email}
                autocomplete="email"
                onIonInput={(e) => setEmail(String(e.detail.value ?? ''))}
              />
              <IonInput
                className="cm-input"
                type="password"
                label={t('password')}
                labelPlacement="floating"
                fill="outline"
                value={password}
                autocomplete="current-password"
                onIonInput={(e) => setPassword(String(e.detail.value ?? ''))}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
              />
              {error && <div className="form-error shake">{error}</div>}
              <IonButton expand="block" className="btn-glow" type="submit" disabled={busy}>
                {busy ? <IonSpinner name="dots" /> : t('login')}
              </IonButton>
              <p className="muted center">
                {t('noAccount')}{' '}
                <a onClick={() => history.replace('/register')} className="link">
                  {t('register')}
                </a>
              </p>
            </form>
          </Tilt3D>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;
