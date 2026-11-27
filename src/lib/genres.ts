import type { Lang } from './i18n';

/** TMDB movie genres with labels in the three app languages. */
export const GENRES: { id: number; en: string; fr: string; ar: string; emoji: string }[] = [
  { id: 28, en: 'Action', fr: 'Action', ar: 'أكشن', emoji: '💥' },
  { id: 12, en: 'Adventure', fr: 'Aventure', ar: 'مغامرة', emoji: '🧭' },
  { id: 16, en: 'Animation', fr: 'Animation', ar: 'رسوم متحركة', emoji: '🎨' },
  { id: 35, en: 'Comedy', fr: 'Comédie', ar: 'كوميديا', emoji: '😂' },
  { id: 80, en: 'Crime', fr: 'Crime', ar: 'جريمة', emoji: '🕵️' },
  { id: 99, en: 'Documentary', fr: 'Documentaire', ar: 'وثائقي', emoji: '🎥' },
  { id: 18, en: 'Drama', fr: 'Drame', ar: 'دراما', emoji: '🎭' },
  { id: 10751, en: 'Family', fr: 'Familial', ar: 'عائلي', emoji: '👨‍👩‍👧' },
  { id: 14, en: 'Fantasy', fr: 'Fantastique', ar: 'فانتازيا', emoji: '🐉' },
  { id: 36, en: 'History', fr: 'Histoire', ar: 'تاريخ', emoji: '🏛️' },
  { id: 27, en: 'Horror', fr: 'Horreur', ar: 'رعب', emoji: '👻' },
  { id: 10402, en: 'Music', fr: 'Musique', ar: 'موسيقى', emoji: '🎵' },
  { id: 9648, en: 'Mystery', fr: 'Mystère', ar: 'غموض', emoji: '🔍' },
  { id: 10749, en: 'Romance', fr: 'Romance', ar: 'رومانسي', emoji: '💖' },
  { id: 878, en: 'Sci-Fi', fr: 'Science-fiction', ar: 'خيال علمي', emoji: '🚀' },
  { id: 53, en: 'Thriller', fr: 'Thriller', ar: 'إثارة', emoji: '⚡' },
  { id: 10752, en: 'War', fr: 'Guerre', ar: 'حرب', emoji: '⚔️' },
  { id: 37, en: 'Western', fr: 'Western', ar: 'غربي', emoji: '🤠' },
];

export const genreName = (id: number, lang: Lang) => {
  const g = GENRES.find((x) => x.id === id);
  return g ? g[lang] : '';
};

export const genreEmoji = (id: number) => GENRES.find((x) => x.id === id)?.emoji ?? '🎬';
