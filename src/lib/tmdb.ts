import type { CastMember, MovieFull, MovieLite } from '../types';
import type { Lang } from './i18n';

const KEY = import.meta.env.VITE_TMDB_API_KEY as string | undefined;
const BASE = 'https://api.themoviedb.org/3';
export const IMG = (path: string | null | undefined, size: 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w500') =>
  path ? (path.startsWith('http') || path.startsWith('data:') ? path : `https://image.tmdb.org/t/p/${size}${path}`) : null;

let lang: Lang = 'en';
export const setTmdbLang = (l: Lang) => (lang = l);
const tmdbLang = () => ({ en: 'en-US', fr: 'fr-FR', ar: 'ar-SA' })[lang];

const cache = new Map<string, unknown>();

async function get<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  if (!KEY) throw new Error('TMDB_KEY_MISSING');
  const qs = new URLSearchParams({ api_key: KEY, language: tmdbLang(), ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])) });
  const url = `${BASE}${path}?${qs}`;
  if (cache.has(url)) return cache.get(url) as T;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  const json = (await res.json()) as T;
  cache.set(url, json);
  return json;
}

interface RawMovie {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  vote_average?: number;
  genre_ids?: number[];
  genres?: { id: number }[];
  overview?: string;
}

export const mapMovie = (m: RawMovie): MovieLite => ({
  id: String(m.id),
  title: m.title ?? m.name ?? '—',
  poster: IMG(m.poster_path, 'w500'),
  backdrop: IMG(m.backdrop_path, 'w780'),
  year: m.release_date ? Number(m.release_date.slice(0, 4)) || null : null,
  rating: Math.round((m.vote_average ?? 0) * 10) / 10,
  genreIds: m.genre_ids ?? m.genres?.map((g) => g.id) ?? [],
  overview: m.overview ?? '',
  source: 'tmdb',
});

type Page = { results: RawMovie[] };
const list = async (path: string, params: Record<string, string | number> = {}) =>
  (await get<Page>(path, params)).results.filter((m) => m.poster_path).map(mapMovie);

export const tmdb = {
  trending: () => list('/trending/movie/week'),
  popular: () => list('/movie/popular'),
  topRated: () => list('/movie/top_rated'),
  upcoming: () => list('/movie/upcoming'),
  nowPlaying: () => list('/movie/now_playing'),
  byGenre: (genreId: number, page = 1) => list('/discover/movie', { with_genres: genreId, sort_by: 'popularity.desc', page }),
  search: (q: string, page = 1) => list('/search/movie', { query: q, page, include_adult: 'false' }),
  async details(id: string): Promise<MovieFull> {
    type Full = RawMovie & {
      runtime: number | null;
      tagline?: string;
      credits?: { cast: { id: number; name: string; character: string; profile_path: string | null }[] };
      videos?: { results: { key: string; site: string; type: string; official?: boolean }[] };
      similar?: Page;
    };
    const m = await get<Full>(`/movie/${id}`, { append_to_response: 'credits,videos,similar' });
    let videos = m.videos?.results ?? [];
    if (!videos.some((v) => v.site === 'YouTube')) {
      // fall back to English trailers if none exist in the current language
      try {
        videos = (await get<{ results: typeof videos }>(`/movie/${id}/videos`, { language: 'en-US' })).results;
      } catch { /* ignore */ }
    }
    const trailer =
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ??
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ??
      videos.find((v) => v.site === 'YouTube');
    const cast: CastMember[] = (m.credits?.cast ?? []).slice(0, 15).map((c) => ({
      id: String(c.id),
      name: c.name,
      character: c.character,
      profile: IMG(c.profile_path, 'w185'),
    }));
    return {
      ...mapMovie(m),
      runtime: m.runtime ?? null,
      tagline: m.tagline,
      cast,
      trailerKey: trailer?.key ?? null,
      similar: (m.similar?.results ?? []).filter((s) => s.poster_path).slice(0, 12).map(mapMovie),
    };
  },
};
