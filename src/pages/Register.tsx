import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonPage,
  IonSpinner,
  IonTextarea,
  IonToolbar,
} from '@ionic/react';
import { camera } from 'ionicons/icons';
import { useSettings } from '../context/SettingsContext';
import { authErrorKey, register } from '../services/auth';
import { takeProfilePhoto } from '../lib/image';
import { GenrePicker } from '../components/Bits';

const Register: React.FC = () => {
  const { t, lang } = useSettings();
  const history = useHistory();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const [photo, setPhoto] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [genres, setGenres] = useState<number[]>([]);
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = (): string => {
    if (step === 0) {
      if (!firstName.trim() || !lastName.trim() || !age) return t('errFields');
      const a = Number(age);
      if (!Number.isFinite(a) || a < 13 || a > 110) return t('errAge');
    }
    if (step === 1) {
      if (!email.trim() || !password) return t('errFields');
      if (password.length < 6) return t('errPassword');
    }
    if (step === 2 && genres.length < 2) return t('errGenres');
    return '';
  };

  const go = (n: number) => {
    setDir(n > step ? 'fwd' : 'back');
    setError('');
    setStep(n);
  };

  const next = async () => {
    const err = validate();
    if (err) return setError(err);
    if (step < 2) return go(step + 1);
    setBusy(true);
    try {
      await register({ email, password, firstName, lastName, age: Number(age), photo, bio, preferredGenres: genres });
      history.replace('/tabs/discover');
    } catch (e) {
      const key = authErrorKey(e);
      setError(t(key));
      if (key === 'errEmailUsed') go(1);
    } finally {
      setBusy(false);
    }
  };

  const snap = async () => {
    const p = await takeProfilePhoto();
    if (p) setPhoto(p);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border transparent-header">
        <IonToolbar>
          <IonButtons slot="start">
            {step === 0 ? <IonBackButton defaultHref="/welcome" text="" /> : <IonButton onClick={() => go(step - 1)}>‹ {t('back')}</IonButton>}
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="auth-page register">
        <div className="aurora" slot="fixed" />
        <div className="register-wrap">
          <div className="stepper">
            {[0, 1, 2].map((i) => (
              <span key={i} className={i <= step ? 'on' : ''} />
            ))}
          </div>
          <p className="muted center small">
            {t('step')} {step + 1} {t('of')} 3
          </p>

          <div className="flip-stage">
            <div key={step} className={`flip-panel glass ${dir}`}>
              {step === 0 && (
                <>
                  <button type="button" className="photo-picker" onClick={snap}>
                    {photo ? <img src={photo} alt="" /> : <IonIcon icon={camera} />}
                    <span className="photo-badge">
                      <IonIcon icon={camera} />
                    </span>
                  </button>
                  <p className="muted center small">{photo ? t('changePhoto') : t('takePhoto')}</p>
                  <IonInput className="cm-input" label={t('firstName')} labelPlacement="floating" fill="outline" value={firstName} onIonInput={(e) => setFirstName(String(e.detail.value ?? ''))} />
                  <IonInput className="cm-input" label={t('lastName')} labelPlacement="floating" fill="outline" value={lastName} onIonInput={(e) => setLastName(String(e.detail.value ?? ''))} />
                  <IonInput className="cm-input" type="number" inputmode="numeric" label={t('age')} labelPlacement="floating" fill="outline" value={age} onIonInput={(e) => setAge(String(e.detail.value ?? ''))} />
                </>
              )}
              {step === 1 && (
                <>
                  <h2>{t('register')}</h2>
                  <IonInput className="cm-input" type="email" autocomplete="email" label={t('email')} labelPlacement="floating" fill="outline" value={email} onIonInput={(e) => setEmail(String(e.detail.value ?? ''))} />
                  <IonInput className="cm-input" type="password" autocomplete="new-password" label={t('password')} labelPlacement="floating" fill="outline" value={password} onIonInput={(e) => setPassword(String(e.detail.value ?? ''))} />
                </>
              )}
              {step === 2 && (
                <>
                  <h2>{t('pickGenres')}</h2>
                  <p className="muted small">{t('pickGenresHint')}</p>
                  <GenrePicker value={genres} onChange={setGenres} lang={lang} />
                  <IonTextarea className="cm-input" label={t('bio')} labelPlacement="floating" fill="outline" placeholder={t('bioPh')} autoGrow value={bio} onIonInput={(e) => setBio(String(e.detail.value ?? ''))} />
                </>
              )}
            </div>
          </div>

          {error && <div className="form-error shake">{error}</div>}
          <IonButton expand="block" className="btn-glow" onClick={next} disabled={busy}>
            {busy ? <IonSpinner name="dots" /> : step < 2 ? t('next') : t('register')}
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Register;
