import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { AppUser, MatchBreakdown, MatchResult } from '../types';

/**
 * CinéMatch matching algorithm (see "Matching Algorithm" in the project brief):
 *
 *   Identical favorite movies ...... 35 %
 *   Common preferred genres ........ 25 %
 *   Common actors .................. 20 %
 *   Release year proximity ......... 10 %
 *   TMDB rating proximity .......... 10 %
 *
 * A pair of users is a "match" when the total is strictly greater than 75 %.
 */
export const WEIGHTS = { favorites: 0.35, genres: 0.25, actors: 0.2, year: 0.1, rating: 0.1 } as const;
export const MATCH_THRESHOLD = 75;

/** Overlap coefficient |A∩B| / min(|A|,|B|) — fair when one user has a much longer list than the other. */
export function overlap<T>(a: T[], b: T[]): { score: number; common: T[] } {
  if (!a.length || !b.length) return { score: 0, common: [] };
  const setB = new Set(b);
  const common = Array.from(new Set(a)).filter((x) => setB.has(x));
  return { score: common.length / Math.min(new Set(a).size, setB.size), common };
}

/** 1 when equal, falling linearly to 0 at `range` apart. */
export const proximity = (a: number | null, b: number | null, range: number) =>
  a == null || b == null ? 0 : Math.max(0, 1 - Math.abs(a - b) / range);

export function computeMatch(me: AppUser, other: AppUser): MatchResult {
  const fav = overlap(me.taste.favoriteIds, other.taste.favoriteIds);
  const gen = overlap(
    me.taste.topGenres.length ? me.taste.topGenres : me.preferredGenres,
    other.taste.topGenres.length ? other.taste.topGenres : other.preferredGenres
  );
  const act = overlap(me.taste.actorIds, other.taste.actorIds);
  // actors: sharing 3+ actors is already a strong signal, so we scale up and cap at 1
  const actorScore = Math.min(1, act.score * 2.5);

  const breakdown: MatchBreakdown = {
    favorites: fav.score,
    genres: gen.score,
    actors: actorScore,
    year: proximity(me.taste.avgYear, other.taste.avgYear, 25),
    rating: proximity(me.taste.avgRating, other.taste.avgRating, 3),
  };

  const score =
    100 *
    (breakdown.favorites * WEIGHTS.favorites +
      breakdown.genres * WEIGHTS.genres +
      breakdown.actors * WEIGHTS.actors +
      breakdown.year * WEIGHTS.year +
      breakdown.rating * WEIGHTS.rating);

  return {
    user: other,
    score: Math.round(score),
    breakdown,
    commonMovies: fav.common,
    commonGenres: gen.common,
    commonActors: act.common.map((id) => me.taste.actorNames[id] ?? other.taste.actorNames[id] ?? '').filter(Boolean),
  };
}

export async function findMatches(me: AppUser): Promise<MatchResult[]> {
  const snap = await getDocs(query(collection(db(), 'users'), where('active', '==', true)));
  return snap.docs
    .map((d) => d.data() as AppUser)
    .filter((u) => u.uid !== me.uid)
    .map((u) => computeMatch(me, u))
    .sort((a, b) => b.score - a.score);
}
