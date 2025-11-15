import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

const Navbar = ({ isAuthenticated, user, onLogin, onLogout }) => {
  const { theme, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const dropdownRef = useRef(null);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);

  return (
    <nav className="navbar navbar-expand-lg shadow-sm">
      <div className="container">
        {/* Logo Section */}
        <div className="navbar-brand d-flex align-items-center">
          {/* <img 
            src="./public/logofeelflow.jpg" 
            alt="" 
            className="me-2 rounded-3"
            style={{ width: '40px', height: '40px' }}
          /> */}
          
          <i className="fas fa-heart text-primary me-2"></i>
          <span className="fw-bold text-primary fs-4">FeelFlow</span>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="navbar-toggler" 
          type="button" 
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation Menu */}
        <div className={`collapse navbar-collapse navbar-options p-2 ${isMenuOpen ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link d-flex align-items-center" to="/dashboard" onClick={() => setIsMenuOpen(false)}>
                Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link d-flex align-items-center" to="/tasks" onClick={() => setIsMenuOpen(false)}>
                Task Management
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link d-flex align-items-center" to="/news" onClick={() => setIsMenuOpen(false)}>
                Current News
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link d-flex align-items-center" to="/assistant" onClick={() => setIsMenuOpen(false)}>
                AI assistance
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link d-flex align-items-center" to="/workouts" onClick={() => setIsMenuOpen(false)}>
                Workout Management
              </Link>
            </li>
          </ul>

          {/* User Profile Section */}
          <div className="d-flex align-items-center gap-2">
            {/* Theme Toggle Button */}
            <button
              className="btn btn-outline-secondary rounded-circle theme-toggle-btn"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              style={{
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0
              }}
            >
              {theme === 'light' ? (
                <i className="fas fa-moon"></i>
              ) : (
                <i className="fas fa-sun"></i>
              )}
            </button>

            {isAuthenticated ? (
              <div className="user-profile-section p-2 ">
                
                <div className="dropdown" ref={dropdownRef}>
                  <button
                    className="btn btn-outline-primary rounded-circle user-avatar-btn"
                    onClick={toggleUserMenu}
                    aria-expanded={showUserMenu}
                  >
                    {user?.avatar ? (
                      <img 
                        src={user.avatar} 
                        alt="User Avatar" 
                        className="user-avatar"
                      />
                    ) : (
                      <i className="fas fa-user"></i>
                    )}
                  </button>
                  
                  {showUserMenu && (
                    <div className="user-dropdown-menu show rounded-5">
                      <div className="dropdown-header p-2">
                        <div className="user-info">
                          <div className="user-name">{user?.name || 'User'}</div>
                          <div className="user-email">{user?.email}</div>
                        </div>
                        {/* Close button for mobile */}
                        <button 
                          className="btn-close btn-close-white d-md-none position-absolute p-2" 
                          style={{ top: '0.5rem', right: '0.5rem' }}
                          onClick={() => setShowUserMenu(false)}
                          aria-label="Close menu"
                        ></button>
                      </div>
                      <div className="dropdown-divider mb-2"></div>
                      <div className='p-4'>
                      <a className="dropdown-item" href="#profile" onClick={() => setShowUserMenu(false)}>
                        <i className="fas fa-user me-2"></i>
                        Profile
                      </a>
                      <a className="dropdown-item" href="#settings" onClick={() => setShowUserMenu(false)}>
                        <i className="fas fa-cog me-2"></i>
                        Settings
                      </a>
                      <a className="dropdown-item" href="#help" onClick={() => setShowUserMenu(false)}>
                        <i className="fas fa-question-circle me-2"></i>
                        Help & Support
                      </a>
                      <div className="dropdown-divider"></div>
                      <button 
                        className="dropdown-item logout-btn"
                        onClick={() => {
                          setShowUserMenu(false);
                          onLogout();
                        }}
                      >
                        <i className="fas fa-sign-out-alt me-2"></i>
                        Logout
                      </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="auth-buttons">
                <button 
                  className="btn btn-outline-primary me-2"
                  onClick={onLogin}
                >
                  <i className="fas fa-sign-in-alt me-2"></i>
                  Login
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={onLogin}
                >
                  <i className="fas fa-user-plus me-2"></i>
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
