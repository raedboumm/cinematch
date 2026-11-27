import { collection, deleteDoc, doc, getDocs, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { tmdb } from '../lib/tmdb';
import type { CastMember, FavoriteMovie, MovieLite, Taste } from '../types';

const favCol = (uid: string) => collection(db(), 'users', uid, 'favorites');

/** Build the taste profile used by the matching algorithm from a user's favorites. */
export function computeTaste(favs: FavoriteMovie[], preferredGenres: number[]): Taste {
  const genreCounts: Record<string, number> = {};
  const actorCount: Record<string, number> = {};
  const actorNames: Record<string, string> = {};
  let ySum = 0, yN = 0, rSum = 0, rN = 0;

  for (const f of favs) {
    f.genreIds.forEach((g) => (genreCounts[g] = (genreCounts[g] ?? 0) + 1));
    f.cast.slice(0, 6).forEach((c) => {
      actorCount[c.id] = (actorCount[c.id] ?? 0) + 1;
      actorNames[c.id] = c.name;
    });
    if (f.year) { ySum += f.year; yN++; }
    if (f.rating) { rSum += f.rating; rN++; }
  }

  // preferred genres declared at sign-up + the 3 genres the user adds most often
  const fromFavs = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g]) => Number(g));
  const topGenres = Array.from(new Set([...preferredGenres, ...fromFavs]));

  // keep the 40 most frequent actors so the user doc stays small
  const actorIds = Object.entries(actorCount).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([id]) => id);
  const keptNames: Record<string, string> = {};
  actorIds.forEach((id) => (keptNames[id] = actorNames[id]));

  return {
    favoriteIds: favs.map((f) => f.id),
    genreCounts,
    topGenres,
    actorIds,
    actorNames: keptNames,
    avgYear: yN ? Math.round(ySum / yN) : null,
    avgRating: rN ? Math.round((rSum / rN) * 10) / 10 : null,
    count: favs.length,
  };
}

async function refreshTaste(uid: string, preferredGenres: number[]) {
  const snap = await getDocs(favCol(uid));
  const favs = snap.docs.map((d) => d.data() as FavoriteMovie);
  await updateDoc(doc(db(), 'users', uid), { taste: computeTaste(favs, preferredGenres) });
}

export async function addFavorite(uid: string, preferredGenres: number[], movie: MovieLite, knownCast?: CastMember[]) {
  let cast: CastMember[] = knownCast ?? [];
  if (!knownCast && movie.source === 'tmdb') {
    try { cast = (await tmdb.details(movie.id)).cast; } catch { cast = []; }
  }
  const fav: FavoriteMovie = {
    id: movie.id,
    title: movie.title,
    poster: movie.poster,
    backdrop: movie.backdrop,
    year: movie.year,
    rating: movie.rating,
    genreIds: movie.genreIds,
    overview: (movie.overview ?? '').slice(0, 400),
    source: movie.source,
    cast: cast.slice(0, 8).map((c) => ({ id: c.id, name: c.name, profile: c.profile })),
    addedAt: Date.now(),
  };
  await setDoc(doc(favCol(uid), movie.id), fav);
  await refreshTaste(uid, preferredGenres);
}

export async function removeFavorite(uid: string, preferredGenres: number[], movieId: string) {
  await deleteDoc(doc(favCol(uid), movieId));
  await refreshTaste(uid, preferredGenres);
}

export function watchFavorites(uid: string, cb: (f: FavoriteMovie[]) => void) {
  return onSnapshot(favCol(uid), (snap) =>
    cb(snap.docs.map((d) => d.data() as FavoriteMovie).sort((a, b) => b.addedAt - a.addedAt))
  );
}

export async function getFavorites(uid: string) {
  const snap = await getDocs(favCol(uid));
  return snap.docs.map((d) => d.data() as FavoriteMovie).sort((a, b) => b.addedAt - a.addedAt);
}

export { refreshTaste };
