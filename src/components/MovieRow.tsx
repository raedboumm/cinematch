import React from 'react';
import Coverflow from './Coverflow';
import MovieCard from './MovieCard';
import Reveal from './Reveal';
import type { MovieLite } from '../types';

interface Props {
  title: string;
  icon?: string;
  movies: MovieLite[];
  loading?: boolean;
}

const MovieRow: React.FC<Props> = ({ title, icon, movies, loading }) => {
  if (!loading && !movies.length) return null;
  return (
    <Reveal effect="flip" className="movie-row">
      <h2 className="row-title">
        {icon && <span className="row-icon">{icon}</span>}
        {title}
      </h2>
      <Coverflow>
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="movie-card movie-card-md skeleton" />)
          : movies.map((m) => <MovieCard key={m.id} movie={m} />)}
      </Coverflow>
    </Reveal>
  );
};

export default MovieRow;
