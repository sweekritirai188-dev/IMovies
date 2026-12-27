import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Sign in failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="imv-panel p-4 p-md-5">
            <h1 className="h3 fw-bold mb-1 text-center">Welcome Back</h1>
            <p className="text-secondary small text-center mb-4">
              Sign in to manage bookings and reserve seats
            </p>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small text-secondary">Email Address</label>
                <input
                  type="email"
                  className="form-control bg-dark border-secondary text-light"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                />
              </div>
              <div className="mb-4">
                <label className="form-label small text-secondary">Password</label>
                <input
                  type="password"
                  className="form-control bg-dark border-secondary text-light"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                />
              </div>
              <button type="submit" className="btn btn-imv w-100 py-2" disabled={submitting}>
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-4 pt-3 border-top border-secondary-subtle small text-secondary text-center">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-danger text-decoration-none fw-semibold">
                Create Account
              </Link>
              <div className="mt-3 p-2 rounded bg-dark border border-secondary-subtle text-start">
                <div className="fw-semibold text-light mb-1">Demo Credentials (after seeding):</div>
                <div>User: <code>alex@imovies.com</code> / <code>password123</code></div>
                <div>Admin: <code>admin@imovies.com</code> / <code>password123</code></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
