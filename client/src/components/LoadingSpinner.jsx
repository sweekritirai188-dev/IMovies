import React from 'react';

const LoadingSpinner = ({ text = 'Loading...' }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-5 text-secondary">
    <div className="spinner-border text-danger mb-3" role="status">
      <span className="visually-hidden">{text}</span>
    </div>
    <p className="mb-0 small">{text}</p>
  </div>
);

export default LoadingSpinner;
