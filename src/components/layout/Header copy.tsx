// Header.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/Header.css';
import logo from '../../assets/logo.png';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-content">
          {/* Logo and Brand */}
          <Link to="/" className="logo-section">
            <div className="logo-icon">
              <img src={logo} alt="Logo" />
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="desktop-nav">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/about" className="nav-link">About</Link>
            <Link to="/courses" className="nav-link">Courses</Link>
            <Link to="/contact" className="nav-link">Contact</Link>
            
            {/* Auth Buttons Container */}
            <div className="auth-buttons">
              <Link to="/login" className="nav-link login-btn">Login</Link>
              <Link to="/register" className="nav-link register-btn">Sign Up</Link>
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="mobile-menu-btn"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <svg className="menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="mobile-nav">
            <Link to="/" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
              Home
            </Link>
            <Link to="/about" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
              About
            </Link>
            <Link to="/courses" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
              Courses
            </Link>
            <Link to="/contact" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
              Contact
            </Link>
            
            {/* Mobile Auth Buttons */}
            <div className="mobile-auth-buttons">
              <Link to="/login" className="mobile-nav-link mobile-login-btn" onClick={() => setIsMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="mobile-nav-link mobile-register-btn" onClick={() => setIsMenuOpen(false)}>
                Sign Up
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;