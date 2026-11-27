import React from 'react';
import { useHistory } from 'react-router-dom';
import { IonIcon } from '@ionic/react';
import { star } from 'ionicons/icons';
import Tilt3D from './Tilt3D';
import type { MovieLite } from '../types';

interface Props {
  movie: MovieLite;
  size?: 'sm' | 'md' | 'lg';
  badge?: React.ReactNode;
}

const MovieCard: React.FC<Props> = ({ movie, size = 'md', badge }) => {
  const history = useHistory();
  const open = () => {
    sessionStorage.setItem(`cm.movie.${movie.id}`, JSON.stringify(movie));
    history.push(`/movie/${movie.id}`);
  };
  return (
    <Tilt3D className={`movie-card movie-card-${size}`} onClick={open} role="button" aria-label={movie.title}>
      <div className="poster">
        {movie.poster ? <img src={movie.poster} alt={movie.title} loading="lazy" /> : <div className="poster-fallback">🎬</div>}
        <div className="poster-shade" />
        {movie.rating > 0 && (
          <span className="rating-chip">
            <IonIcon icon={star} /> {movie.rating.toFixed(1)}
          </span>
        )}
        {badge}
      </div>
      <div className="movie-card-title">{movie.title}</div>
      {movie.year && <div className="movie-card-year">{movie.year}</div>}
    </Tilt3D>
  );
};

export default MovieCard;
