/**
 * UTILITY FUNCTIONS - Global helper functions for the dashboard
 * 
 * This module provides reusable utility functions for:
 * - ID generation with unique timestamps
 * - URL validation
 * - String trimming and manipulation
 * - DOM element selection
 * - Time-based calculations
 */

// ============================================================================
// ID GENERATION UTILITIES
// ============================================================================

/**
 * Generates a unique identifier with optional prefix
 * @param {string} prefix - Optional prefix for the ID (default: 'id')
 * @returns {string} - Unique ID formatted as "prefix-{timestamp}{random}"
 */
function generateUniqueId(prefix = 'id') {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `${prefix}-${timestamp}${random}`;
}

// ============================================================================
// URL VALIDATION UTILITIES
// ============================================================================

/**
 * Validates if a string is a valid URL
 * Basic validation: must contain "://" or start with "www."
 * @param {*} url - Value to validate
 * @returns {boolean} - True if valid URL format
 */
function validateUrl(url) {
  // Type check
  if (typeof url !== 'string') {
    return false;
  }
  
  // Trim whitespace
  const trimmed = url.trim();
  
  // Check for empty string
  if (trimmed.length === 0) {
    return false;
  }
  
  // Valid if contains :// or starts with www.
  return trimmed.includes('://') || trimmed.startsWith('www.');
}

// ============================================================================
// STRING MANIPULATION UTILITIES
// ============================================================================

/**
 * Trims leading and trailing whitespace from a string
 * Returns empty string for non-string inputs
 * @param {*} str - Value to trim
 * @returns {string} - Trimmed string or empty string
 */
function trimString(str) {
  if (typeof str !== 'string') {
    return '';
  }
  return str.trim();
}

// ============================================================================
// TIME UTILITIES
// ============================================================================

/**
 * Gets the current hour (0-23)
 * @returns {number} - Current hour in 24-hour format
 */
function getCurrentHour() {
  return new Date().getHours();
}

// ============================================================================
// DOM QUERY UTILITIES
// ============================================================================

/**
 * Safely queries for a single DOM element
 * Returns null for invalid inputs or if element not found
 * @param {string} selector - CSS selector string
 * @returns {Element|null} - Found element or null
 */
function querySelector(selector) {
  if (typeof selector !== 'string') {
    return null;
  }
  
  try {
    return document.querySelector(selector);
  } catch (error) {
    console.error('querySelector error:', error);
    return null;
  }
}

/**
 * Safely queries for multiple DOM elements
 * Returns empty NodeList for invalid inputs
 * @param {string} selector - CSS selector string
 * @returns {NodeList} - Found elements or empty NodeList
 */
function querySelectorAll(selector) {
  if (typeof selector !== 'string') {
    return document.querySelectorAll(null);
  }
  
  try {
    return document.querySelectorAll(selector);
  } catch (error) {
    console.error('querySelectorAll error:', error);
    return document.querySelectorAll(null);
  }
}
