import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  IonContent,
  IonHeader,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonPage,
  IonSearchbar,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useSettings } from '../context/SettingsContext';
import { tmdb } from '../lib/tmdb';
import { GENRES } from '../lib/genres';
import { watchCatalog } from '../services/admin';
import MovieCard from '../components/MovieCard';
import Reveal from '../components/Reveal';
import { EmptyState } from '../components/Bits';
import type { MovieLite } from '../types';

const Search: React.FC = () => {
  const { t, lang } = useSettings();
  const location = useLocation();
  const [q, setQ] = useState('');
  const [genre, setGenre] = useState<number | null>(null);
  const [results, setResults] = useState<MovieLite[]>([]);
  const [page, setPage] = useState(1);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [catalog, setCatalog] = useState<MovieLite[]>([]);
  const reqId = useRef(0);

  useEffect(() => watchCatalog(setCatalog), []);

  useEffect(() => {
    const g = new URLSearchParams(location.search).get('genre');
    if (g) {
      setGenre(Number(g));
      setQ('');
    }
  }, [location.search]);

  const fetchPage = (p: number) => (q.trim() ? tmdb.search(q.trim(), p) : genre ? tmdb.byGenre(genre, p) : Promise.resolve([]));

  // new search (debounced)
  useEffect(() => {
    const id = ++reqId.current;
    if (!q.trim() && !genre) {
      setResults([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const r = await fetchPage(1);
        if (id !== reqId.current) return;
        setResults(r);
        setPage(1);
        setDone(r.length === 0);
      } catch {
        if (id === reqId.current) setResults([]);
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [q, genre, lang]);

  const loadMore = async (e: CustomEvent<void>) => {
    try {
      const r = await fetchPage(page + 1);
      setResults((cur) => [...cur, ...r.filter((m) => !cur.some((c) => c.id === m.id))]);
      setPage((p) => p + 1);
      if (!r.length) setDone(true);
    } finally {
      (e.target as HTMLIonInfiniteScrollElement).complete();
    }
  };

  // admin-added movies that match the query or the genre
  const manual = useMemo(() => {
    const s = q.trim().toLowerCase();
    return catalog.filter(
      (m) => m.source === 'manual' && ((s && m.title.toLowerCase().includes(s)) || (!s && genre && m.genreIds.includes(genre)))
    );
  }, [catalog, q, genre]);

  const all = [...manual, ...results];

  return (
    <IonPage>
      <IonHeader className="ion-no-border glass-header">
        <IonToolbar>
          <IonTitle>{t('search')}</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar
            className="cm-search"
            value={q}
            debounce={0}
            placeholder={t('searchPh')}
            onIonInput={(e) => {
              setQ(String(e.detail.value ?? ''));
              if (e.detail.value) setGenre(null);
            }}
          />
        </IonToolbar>
        <div className="chip-scroller">
          {GENRES.map((g) => (
            <button
              key={g.id}
              className={`chip ${genre === g.id ? 'on' : ''}`}
              onClick={() => {
                setQ('');
                setGenre(genre === g.id ? null : g.id);
              }}
            >
              {g.emoji} {g[lang]}
            </button>
          ))}
        </div>
      </IonHeader>
      <IonContent fullscreen>
        {!q && !genre ? (
          <EmptyState emoji="🔎" title={t('searchEmpty')} />
        ) : loading && !results.length ? (
          <div className="grid">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="movie-card movie-card-sm skeleton" />
            ))}
          </div>
        ) : !all.length ? (
          <EmptyState emoji="🫥" title={t('noResults')} />
        ) : (
          <div className="grid">
            {all.map((m, i) => (
              <Reveal key={m.id} effect="flip" delay={(i % 3) * 70}>
                <MovieCard movie={m} size="sm" />
              </Reveal>
            ))}
          </div>
        )}
        <IonInfiniteScroll disabled={done || !all.length} onIonInfinite={loadMore}>
          <IonInfiniteScrollContent />
        </IonInfiniteScroll>
      </IonContent>
    </IonPage>
  );
};

export default Search;
