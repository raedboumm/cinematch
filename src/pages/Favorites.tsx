import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonList,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { star, trash } from 'ionicons/icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { removeFavorite, watchFavorites } from '../services/favorites';
import { genreName } from '../lib/genres';
import Reveal from '../components/Reveal';
import Tilt3D from '../components/Tilt3D';
import { EmptyState } from '../components/Bits';
import type { FavoriteMovie } from '../types';

const Favorites: React.FC = () => {
  const { t, lang } = useSettings();
  const { user } = useAuth();
  const history = useHistory();
  const [favs, setFavs] = useState<FavoriteMovie[]>([]);

  useEffect(() => (user ? watchFavorites(user.uid, setFavs) : undefined), [user?.uid]);

  const open = (m: FavoriteMovie) => {
    sessionStorage.setItem(`cm.movie.${m.id}`, JSON.stringify(m));
    history.push(`/movie/${m.id}`);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border glass-header">
        <IonToolbar>
          <IonTitle>
            {t('favorites')} <span className="count-pill">{favs.length}</span>
          </IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        {!favs.length ? (
          <EmptyState emoji="🍿" title={t('favEmpty')} sub={t('favEmptySub')}>
            <IonButton className="btn-glow" routerLink="/tabs/search">
              {t('search')}
            </IonButton>
          </EmptyState>
        ) : (
          <>
            {/* 3D shelf of posters */}
            <div className="shelf" style={{ ['--mid' as string]: (Math.min(7, favs.length) - 1) / 2 } as React.CSSProperties}>
              {favs.slice(0, 7).map((f, i) => (
                <div key={f.id} className="shelf-poster" style={{ ['--i' as string]: i, backgroundImage: f.poster ? `url(${f.poster})` : undefined } as React.CSSProperties} onClick={() => open(f)} />
              ))}
            </div>
            <IonList className="fav-list" lines="none">
              {favs.map((f, i) => (
                <Reveal key={f.id} effect={i % 2 ? 'right' : 'left'} delay={Math.min(i, 6) * 50}>
                  <IonItemSliding>
                    <IonItem button detail={false} onClick={() => open(f)} className="fav-item">
                      <Tilt3D max={10} className="fav-thumb" slot="start">
                        {f.poster ? <img src={f.poster} alt="" /> : <div className="poster-fallback">🎬</div>}
                      </Tilt3D>
                      <div className="fav-info">
                        <h3>{f.title}</h3>
                        <p className="muted">
                          {f.year ?? '—'} · {f.genreIds.slice(0, 2).map((g) => genreName(g, lang)).join(', ')}
                        </p>
                        <p className="fav-rating">
                          <IonIcon icon={star} /> {f.rating.toFixed(1)}
                          {f.cast.length > 0 && <span className="muted"> · {f.cast.slice(0, 2).map((c) => c.name).join(', ')}</span>}
                        </p>
                      </div>
                    </IonItem>
                    <IonItemOptions side="end">
                      <IonItemOption color="danger" onClick={() => user && removeFavorite(user.uid, user.preferredGenres, f.id)}>
                        <IonIcon slot="icon-only" icon={trash} />
                      </IonItemOption>
                    </IonItemOptions>
                  </IonItemSliding>
                </Reveal>
              ))}
            </IonList>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Favorites;
