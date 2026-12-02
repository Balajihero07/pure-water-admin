
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Droplets, ShieldCheck } from 'lucide-react';

import { loginAdmin } from '../services/adminAuthService';

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);

      await loginAdmin(email, password);

      navigate('/dashboard', { replace: true });

    } catch (err) {
      if (err.code === 'auth/invalid-credential') {
        setError('Incorrect email or password.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many attempts. Please try again later.');
      } else if (err.message === 'Admin profile not found.') {
        setError('Administrator profile not found in Firestore.');
      } else if (err.message.includes('Access denied')) {
        setError('Access denied. Only administrators can log in here.');
      } else {
        setError(err.message || 'Unable to log in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand">
          <div className="brand-icon">
            <Droplets size={30} />
          </div>
          <h1>PURE WATER</h1>
          <span>ADMINISTRATION PORTAL</span>
        </div>

        <div className="login-heading">
          <div className="security-icon">
            <ShieldCheck size={23} />
          </div>
          <h2>Welcome Back</h2>
          <p>Sign in to manage your Pure Water platform.</p>
        </div>

        <form onSubmit={handleLogin}>
          <label htmlFor="email">Admin Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="password">Password</label>
          <div className="password-field">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Login to Admin Portal'}
          </button>
        </form>

        <div className="login-footer">
          <ShieldCheck size={15} />
          <span>Secure administrator access</span>
        </div>
      </div>

      <p className="copyright">
        © {new Date().getFullYear()} Pure Water. All rights reserved.
      </p>
    </div>
  );
}
