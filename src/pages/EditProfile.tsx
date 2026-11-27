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
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { camera } from 'ionicons/icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/auth';
import { refreshTaste } from '../services/favorites';
import { takeProfilePhoto } from '../lib/image';
import { GenrePicker } from '../components/Bits';

const EditProfile: React.FC = () => {
  const { t, lang } = useSettings();
  const { user } = useAuth();
  const history = useHistory();
  const [photo, setPhoto] = useState(user?.photo ?? null);
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [age, setAge] = useState(String(user?.age ?? ''));
  const [bio, setBio] = useState(user?.bio ?? '');
  const [genres, setGenres] = useState<number[]>(user?.preferredGenres ?? []);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const save = async () => {
    const a = Number(age);
    if (!firstName.trim() || !lastName.trim()) return setError(t('errFields'));
    if (!Number.isFinite(a) || a < 13 || a > 110) return setError(t('errAge'));
    if (genres.length < 2) return setError(t('errGenres'));
    setBusy(true);
    try {
      await updateProfile(user.uid, { photo, firstName: firstName.trim(), lastName: lastName.trim(), age: a, bio: bio.trim(), preferredGenres: genres });
      await refreshTaste(user.uid, genres);
      history.goBack();
    } catch {
      setError(t('errGeneric'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border glass-header">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/me" text="" />
          </IonButtons>
          <IonTitle>{t('editProfile')}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="ion-padding">
        <div className="form-col">
          <button type="button" className="photo-picker" onClick={async () => { const p = await takeProfilePhoto(); if (p) setPhoto(p); }}>
            {photo ? <img src={photo} alt="" /> : <IonIcon icon={camera} />}
            <span className="photo-badge"><IonIcon icon={camera} /></span>
          </button>
          <IonInput className="cm-input" label={t('firstName')} labelPlacement="floating" fill="outline" value={firstName} onIonInput={(e) => setFirstName(String(e.detail.value ?? ''))} />
          <IonInput className="cm-input" label={t('lastName')} labelPlacement="floating" fill="outline" value={lastName} onIonInput={(e) => setLastName(String(e.detail.value ?? ''))} />
          <IonInput className="cm-input" type="number" label={t('age')} labelPlacement="floating" fill="outline" value={age} onIonInput={(e) => setAge(String(e.detail.value ?? ''))} />
          <IonTextarea className="cm-input" label={t('bio')} labelPlacement="floating" fill="outline" autoGrow value={bio} onIonInput={(e) => setBio(String(e.detail.value ?? ''))} />
          <h3>{t('pickGenres')}</h3>
          <GenrePicker value={genres} onChange={setGenres} lang={lang} />
          {error && <div className="form-error shake">{error}</div>}
          <IonButton expand="block" className="btn-glow" onClick={save} disabled={busy}>
            {busy ? <IonSpinner name="dots" /> : t('save')}
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default EditProfile;
