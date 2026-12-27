import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="footer-imv py-4 mt-5">
    <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 text-secondary small">
      <div>
        <strong className="text-light">IMovies</strong> — Seamless Online Movie Ticket Booking Platform
      </div>
      <div className="d-flex gap-3">
        <Link to="/" className="text-secondary text-decoration-none">
          Movies
        </Link>
        <Link to="/my-bookings" className="text-secondary text-decoration-none">
          Bookings
        </Link>
        <span>Built with React, Express, MongoDB &amp; Bootstrap</span>
      </div>
    </div>
  </footer>
);

export default Footer;
