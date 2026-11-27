import React, { useEffect, useState } from 'react';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonLabel,
  IonPage,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonTextarea,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import { add, checkmark, trash } from 'ionicons/icons';
import { useSettings } from '../../context/SettingsContext';
import { tmdb } from '../../lib/tmdb';
import { addCatalogMovie, newManualId, removeCatalogMovie, watchCatalog } from '../../services/admin';
import { GenrePicker } from '../../components/Bits';
import Reveal from '../../components/Reveal';
import type { MovieLite } from '../../types';

const AdminMovies: React.FC = () => {
  const { t, lang } = useSettings();
  const [seg, setSeg] = useState<'tmdb' | 'manual' | 'catalog'>('tmdb');
  const [catalog, setCatalog] = useState<MovieLite[]>([]);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<MovieLite[]>([]);
  const [toast, setToast] = useState('');
  // manual form
  const [title, setTitle] = useState('');
  const [year, setYear] = useState('');
  const [rating, setRating] = useState('');
  const [poster, setPoster] = useState('');
  const [overview, setOverview] = useState('');
  const [genres, setGenres] = useState<number[]>([]);

  useEffect(() => watchCatalog(setCatalog), []);

  useEffect(() => {
    if (!q.trim()) return setResults([]);
    const id = setTimeout(() => tmdb.search(q.trim()).then(setResults).catch(() => setResults([])), 350);
    return () => clearTimeout(id);
  }, [q, lang]);

  const inCatalog = (id: string) => catalog.some((m) => m.id === id);

  const addTmdb = async (m: MovieLite) => {
    await addCatalogMovie(m);
    setToast(`${t('added')}: ${m.title}`);
  };

  const addManual = async () => {
    if (!title.trim() || !genres.length) return setToast(t('errFields'));
    const m: MovieLite = {
      id: newManualId(),
      title: title.trim(),
      year: Number(year) || null,
      rating: Math.min(10, Math.max(0, Number(rating) || 0)),
      poster: poster.trim() || null,
      backdrop: poster.trim() || null,
      overview: overview.trim(),
      genreIds: genres,
      source: 'manual',
    };
    await addCatalogMovie(m);
    setToast(`${t('added')}: ${m.title}`);
    setTitle(''); setYear(''); setRating(''); setPoster(''); setOverview(''); setGenres([]);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border glass-header">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/admin" text="" />
          </IonButtons>
          <IonTitle>{t('catalog')}</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSegment value={seg} onIonChange={(e) => setSeg(e.detail.value as typeof seg)}>
            <IonSegmentButton value="tmdb"><IonLabel>TMDB</IonLabel></IonSegmentButton>
            <IonSegmentButton value="manual"><IonLabel>{t('addManual')}</IonLabel></IonSegmentButton>
            <IonSegmentButton value="catalog"><IonLabel>{t('catalog')} ({catalog.length})</IonLabel></IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        {seg === 'tmdb' && (
          <>
            <IonSearchbar className="cm-search" value={q} placeholder={t('searchPh')} onIonInput={(e) => setQ(String(e.detail.value ?? ''))} />
            <div className="admin-results">
              {results.map((m, i) => (
                <Reveal key={m.id} effect="left" delay={Math.min(i, 8) * 40}>
                  <div className="admin-movie glass">
                    {m.poster && <img src={m.poster} alt="" />}
                    <div>
                      <strong>{m.title}</strong>
                      <small className="muted">{m.year ?? '—'} · ⭐ {m.rating}</small>
                    </div>
                    <IonButton size="small" className={inCatalog(m.id) ? '' : 'btn-glow'} fill={inCatalog(m.id) ? 'clear' : 'solid'} disabled={inCatalog(m.id)} onClick={() => addTmdb(m)}>
                      <IonIcon slot="icon-only" icon={inCatalog(m.id) ? checkmark : add} />
                    </IonButton>
                  </div>
                </Reveal>
              ))}
            </div>
          </>
        )}

        {seg === 'manual' && (
          <div className="form-col ion-padding">
            <IonInput className="cm-input" label={t('title')} labelPlacement="floating" fill="outline" value={title} onIonInput={(e) => setTitle(String(e.detail.value ?? ''))} />
            <div className="two-col">
              <IonInput className="cm-input" type="number" label={t('year')} labelPlacement="floating" fill="outline" value={year} onIonInput={(e) => setYear(String(e.detail.value ?? ''))} />
              <IonInput className="cm-input" type="number" label={`${t('rating')} /10`} labelPlacement="floating" fill="outline" value={rating} onIonInput={(e) => setRating(String(e.detail.value ?? ''))} />
            </div>
            <IonInput className="cm-input" type="url" label={t('posterUrl')} labelPlacement="floating" fill="outline" value={poster} onIonInput={(e) => setPoster(String(e.detail.value ?? ''))} />
            {poster && <img className="poster-preview" src={poster} alt="" />}
            <IonTextarea className="cm-input" label={t('overview')} labelPlacement="floating" fill="outline" autoGrow value={overview} onIonInput={(e) => setOverview(String(e.detail.value ?? ''))} />
            <h3>{t('genres')}</h3>
            <GenrePicker value={genres} onChange={setGenres} lang={lang} />
            <IonButton expand="block" className="btn-glow" onClick={addManual}>
              <IonIcon slot="start" icon={add} /> {t('addManual')}
            </IonButton>
          </div>
        )}

        {seg === 'catalog' && (
          <div className="admin-results">
            {catalog.map((m) => (
              <div className="admin-movie glass" key={m.id}>
                {m.poster && <img src={m.poster} alt="" />}
                <div>
                  <strong>{m.title}</strong>
                  <small className="muted">{m.source === 'manual' ? '✍️ manual' : 'TMDB'} · {m.year ?? '—'}</small>
                </div>
                <IonButton size="small" fill="clear" color="danger" onClick={() => removeCatalogMovie(m.id)}>
                  <IonIcon slot="icon-only" icon={trash} />
                </IonButton>
              </div>
            ))}
          </div>
        )}
        <IonToast isOpen={!!toast} message={toast} duration={1400} onDidDismiss={() => setToast('')} position="top" />
      </IonContent>
    </IonPage>
  );
};

export default AdminMovies;
