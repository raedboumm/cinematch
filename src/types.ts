export type MovieSource = 'tmdb' | 'manual';

/** Light movie shape used everywhere in the UI. `id` is the TMDB id as a string, or "m_xxx" for admin-made movies. */
export interface MovieLite {
  id: string;
  title: string;
  poster: string | null;
  backdrop: string | null;
  year: number | null;
  rating: number; // 0..10 (TMDB vote_average)
  genreIds: number[];
  overview?: string;
  source: MovieSource;
}

export interface CastMember {
  id: string;
  name: string;
  character?: string;
  profile: string | null;
}

export interface MovieFull extends MovieLite {
  runtime: number | null;
  tagline?: string;
  cast: CastMember[];
  trailerKey: string | null;
  similar: MovieLite[];
}

export interface FavoriteMovie extends MovieLite {
  cast: CastMember[];
  addedAt: number;
}

/** Denormalised "taste profile" stored on each user doc so matching is one query. */
export interface Taste {
  favoriteIds: string[];
  genreCounts: Record<string, number>;
  topGenres: number[];
  actorIds: string[];
  actorNames: Record<string, string>;
  avgYear: number | null;
  avgRating: number | null;
  count: number;
}

export type Role = 'user' | 'admin';

export interface AppUser {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  age: number;
  photo: string | null; // small JPEG data URL
  bio: string;
  role: Role;
  active: boolean;
  preferredGenres: number[];
  createdAt: number;
  taste: Taste;
}

export interface MatchBreakdown {
  favorites: number; // 0..1
  genres: number;
  actors: number;
  year: number;
  rating: number;
}

export interface MatchResult {
  user: AppUser;
  score: number; // 0..100
  breakdown: MatchBreakdown;
  commonMovies: string[];
  commonGenres: number[];
  commonActors: string[];
}

export interface Review {
  id: string;
  movieId: string;
  movieTitle: string;
  uid: string;
  name: string;
  photo: string | null;
  rating: number; // 1..5
  text: string;
  createdAt: number;
}

export interface Chat {
  id: string;
  members: string[];
  profiles: Record<string, { name: string; photo: string | null }>;
  lastMessage: string;
  updatedAt: number;
  unread: Record<string, number>;
}

export interface Message {
  id: string;
  from: string;
  text: string;
  movie?: { id: string; title: string; poster: string | null } | null;
  createdAt: number;
}

export const emptyTaste = (): Taste => ({
  favoriteIds: [],
  genreCounts: {},
  topGenres: [],
  actorIds: [],
  actorNames: {},
  avgYear: null,
  avgRating: null,
  count: 0,
});
