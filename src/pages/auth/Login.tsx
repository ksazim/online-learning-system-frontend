// pages/Login.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../../components/common/form/Input';
import Button from '../../components/common/form/Button';
import { apiClient } from '../../api/apiClient';
import './styles/Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    // Clear API error when user starts typing
    if (apiError) {
      setApiError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setErrors({});

    // Client-side validation
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const response = await apiClient.post(import.meta.env.VITE_API_BASE_URL+'/login', formData);
      
      // Check if login was successful
      if (response.data.status === 200 && response.data.token) {
        // Store token in localStorage
        localStorage.setItem('auth_token', response.data.token);
        
        // Store user data
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Optional: Store remember me preference
        if (rememberMe) {
          localStorage.setItem('remember_email', formData.email);
        } else {
          localStorage.removeItem('remember_email');
        }
        
        // Redirect to dashboard
        navigate('/dashboard');
      } 
      // Handle case where status is 400 in the response body
      else if (response.data.status === 400) {
        setApiError(response.data.message || 'Invalid email or password');
      }
    } catch (error) {
      // Handle network errors or other exceptions
      if (error.response?.data) {
        // Check for status in response data
        if (error.response.data.status === 400) {
          setApiError(error.response.data.message || 'Invalid email or password');
        }
        // Handle validation errors from backend
        else if (error.response.data.errors) {
          const backendErrors = {};
          Object.keys(error.response.data.errors).forEach(key => {
            backendErrors[key] = error.response.data.errors[key][0];
          });
          setErrors(backendErrors);
        } 
        // Handle general error message
        else if (error.response.data.message) {
          setApiError(error.response.data.message);
        }
      } else {
        setApiError('Something went wrong. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Left Side - Login Form */}
        <div className="login-card">
          {/* Logo/Brand */}
          <div className="login-brand">
            <div className="brand-logo">
              <div className="logo-circle">
                <span>L</span>
              </div>
            </div>
            <h1 className="brand-title">Welcome Back</h1>
            <p className="brand-subtitle">
              Sign in to continue your learning journey
            </p>
          </div>

          {/* API Error Alert */}
          {apiError && (
            <div className="alert alert-error">
              <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{apiError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="login-form" noValidate>
            <Input
              label="Email Address"
              type="email"
              name="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              error={errors.email}
              required
              autoComplete="email"
            />

            <Input
              label="Password"
              type="password"
              name="password"
              id="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              error={errors.password}
              required
              autoComplete="current-password"
            />

            {/* Remember Me & Forgot Password */}
            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="form-checkbox"
                />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="forgot-link">
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="large"
              fullWidth
              loading={loading}
            >
              Sign In
            </Button>
          </form>

          {/* Divider */}
          <div className="divider">
            <span className="divider-text">or</span>
          </div>

          {/* Social Login Buttons */}
          <div className="social-login">
            <button type="button" className="social-btn">
              <svg viewBox="0 0 24 24" className="social-icon">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
          </div>

          {/* Footer */}
          <div className="login-footer">
            <p className="footer-text">
              Don't have an account?{' '}
              <Link to="/register" className="footer-link">
                Sign up
              </Link>
            </p>
          </div>
        </div>

        {/* Right Side - Info Section */}
        <div className="login-info">
          <div className="info-content">
            <div className="info-illustration">
              <svg viewBox="0 0 400 300" fill="none">
                <circle cx="200" cy="150" r="100" fill="url(#grad1)" opacity="0.3"/>
                <circle cx="150" cy="120" r="60" fill="url(#grad2)" opacity="0.5"/>
                <circle cx="250" cy="180" r="70" fill="url(#grad3)" opacity="0.4"/>
                <defs>
                  <linearGradient id="grad1" x1="200" y1="50" x2="200" y2="250">
                    <stop offset="0%" stopColor="#667eea"/>
                    <stop offset="100%" stopColor="#764ba2"/>
                  </linearGradient>
                  <linearGradient id="grad2" x1="150" y1="60" x2="150" y2="180">
                    <stop offset="0%" stopColor="#f093fb"/>
                    <stop offset="100%" stopColor="#f5576c"/>
                  </linearGradient>
                  <linearGradient id="grad3" x1="250" y1="110" x2="250" y2="250">
                    <stop offset="0%" stopColor="#4facfe"/>
                    <stop offset="100%" stopColor="#00f2fe"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <h2 className="info-title">Start Your Learning Adventure</h2>
            <p className="info-description">
              Access thousands of courses, connect with expert instructors, and achieve your learning goals with our comprehensive platform.
            </p>
            <ul className="info-features">
              <li className="feature-item">
                <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Unlimited course access</span>
              </li>
              <li className="feature-item">
                <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Expert instructors</span>
              </li>
              <li className="feature-item">
                <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Lifetime certificates</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;