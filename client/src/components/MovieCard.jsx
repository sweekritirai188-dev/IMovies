import React from 'react';
import { Link } from 'react-router-dom';

const MovieCard = ({ movie }) => (
  <div className="card imv-card h-100">
    <Link to={`/movies/${movie._id}`} className="text-decoration-none">
      <div className="movie-poster-wrap">
        <img src={movie.posterUrl} alt={movie.title} loading="lazy" />
        <div className="rating-pill">
          <i className="bi bi-star-fill me-1"></i>
          {Number(movie.rating).toFixed(1)}
        </div>
      </div>
    </Link>
    <div className="card-body d-flex flex-column">
      <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
        <h5 className="card-title h6 fw-bold mb-0 text-light">{movie.title}</h5>
        <span className="badge bg-secondary-subtle text-light border border-secondary-subtle">
          {movie.certificate}
        </span>
      </div>
      <p className="text-secondary small mb-2">
        {movie.genre?.slice(0, 2).join(' • ')} &middot; {movie.duration} min
      </p>
      <div className="mt-auto pt-2">
        <Link to={`/movies/${movie._id}`} className="btn btn-imv btn-sm w-100">
          {movie.status === 'now_showing' ? (
            <>
              <i className="bi bi-ticket-perforated me-1"></i>Book Tickets
            </>
          ) : (
            <>
              <i className="bi bi-info-circle me-1"></i>View Details
            </>
          )}
        </Link>
      </div>
    </div>
  </div>
);

export default MovieCard;
