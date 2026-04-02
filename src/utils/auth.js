// utils/auth.js
// Authentication utility functions

/**
 * Store authentication token
 * @param {string} token - JWT token from backend
 */
export const setAuthToken = (token) => {
  localStorage.setItem('auth_token', token);
};

/**
 * Get authentication token
 * @returns {string|null} - JWT token or null
 */
export const getAuthToken = () => {
  return localStorage.getItem('auth_token');
};

/**
 * Remove authentication token
 */
export const removeAuthToken = () => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');
};

/**
 * Store user data
 * @param {object} user - User object from backend
 */
export const setUser = (user) => {
  localStorage.setItem('user', JSON.stringify(user));
};

/**
 * Get user data
 * @returns {object|null} - User object or null
 */
export const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

/**
 * Check if user is authenticated
 * @returns {boolean} - True if authenticated, false otherwise
 */
export const isAuthenticated = () => {
  const token = getAuthToken();
  const user = getUser();
  
  // Check if both token and user exist
  return !!(token && user);
};

/**
 * Logout user - Clear all auth data
 */
export const logout = () => {
  removeAuthToken();
  // Redirect to login
  window.location.href = '/login';
};

/**
 * Get user role (if applicable)
 * @returns {string|null} - User role or null
 */
export const getUserRole = () => {
  const user = getUser();
  return user?.role || null;
};

/**
 * Check if user has specific role
 * @param {string} role - Role to check
 * @returns {boolean} - True if user has role, false otherwise
 */
export const hasRole = (role) => {
  const userRole = getUserRole();
  return userRole === role;
};