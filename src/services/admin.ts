import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { AppUser, FavoriteMovie, MovieLite } from '../types';

/* ---------- users ---------- */
export function watchAllUsers(cb: (u: AppUser[]) => void) {
  return onSnapshot(collection(db(), 'users'), (snap) =>
    cb(snap.docs.map((d) => d.data() as AppUser).sort((a, b) => b.createdAt - a.createdAt))
  );
}

/** Admins never delete users — they deactivate them (requirement from the brief). */
export const setUserActive = (uid: string, active: boolean) => updateDoc(doc(db(), 'users', uid), { active });

/* ---------- catalog (movies added by admins) ---------- */
export function watchCatalog(cb: (m: (MovieLite & { addedAt: number })[]) => void) {
  return onSnapshot(collection(db(), 'movies'), (snap) =>
    cb(snap.docs.map((d) => d.data() as MovieLite & { addedAt: number }).sort((a, b) => b.addedAt - a.addedAt))
  );
}

export async function addCatalogMovie(movie: MovieLite) {
  await setDoc(doc(db(), 'movies', movie.id), { ...movie, addedAt: Date.now() });
}

export async function getCatalogMovie(id: string): Promise<MovieLite | null> {
  const s = await getDoc(doc(db(), 'movies', id));
  return s.exists() ? (s.data() as MovieLite) : null;
}

export const removeCatalogMovie = (id: string) => deleteDoc(doc(db(), 'movies', id));

export const newManualId = () => `m_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/* ---------- stats ---------- */
export interface AdminStats {
  topMovies: { id: string; title: string; poster: string | null; count: number }[];
  totalFavorites: number;
  totalReviews: number;
}

export async function loadStats(): Promise<AdminStats> {
  const [favSnap, reviews] = await Promise.all([
    getDocs(collectionGroup(db(), 'favorites')),
    getCountFromServer(collection(db(), 'reviews')),
  ]);
  const counter = new Map<string, { id: string; title: string; poster: string | null; count: number }>();
  favSnap.docs.forEach((d) => {
    const f = d.data() as FavoriteMovie;
    const cur = counter.get(f.id) ?? { id: f.id, title: f.title, poster: f.poster, count: 0 };
    cur.count++;
    counter.set(f.id, cur);
  });
  return {
    topMovies: Array.from(counter.values()).sort((a, b) => b.count - a.count).slice(0, 8),
    totalFavorites: favSnap.size,
    totalReviews: reviews.data().count,
  };
}
