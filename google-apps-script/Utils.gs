/**
 * Utils module - Utility functions used across the application
 * Helper functions for date formatting, data validation, etc.
 */

/**
 * Format a date to string
 * @param {Date} date - The date to format
 * @param {string} format - The format string (default: yyyy-MM-dd)
 * @returns {string} Formatted date string
 */
function formatDate(date, format = 'yyyy-MM-dd') {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  const formats = {
    'yyyy-MM-dd': `${year}-${month}-${day}`,
    'yyyy-MM-dd HH:mm:ss': `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
    'MM/dd/yyyy': `${month}/${day}/${year}`,
    'dd-MMM-yyyy': `${day}-${getMonthName(d.getMonth())}-${year}`,
    'yyyy-ww': `${year}-W${weekNumber(d)}`
  };

  return formats[format] || `${year}-${month}-${day}`;
}

/**
 * Get week number for a date
 * @param {Date} date - The date
 * @returns {number} Week number
 */
function weekNumber(date) {
  const oneJan = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - oneJan) / 86400000);
  return Math.ceil((days + oneJan.getDay() + 1) / 7);
}

/**
 * Get month name from month index (0-11)
 * @param {number} monthIndex - 0-based month index
 * @returns {string} Month name
 */
function getMonthName(monthIndex) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return months[monthIndex];
}

/**
 * Validate email format
 * @param {string} email - The email to validate
 * @returns {boolean} True if email format is valid
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate task status
 * @param {string} status - The status to validate
 * @returns {boolean} True if status is valid
 */
function isValidTaskStatus(status) {
  const validStatuses = ['Not Started', 'In Progress', 'Pending', 'Completed', 'On Hold'];
  return validStatuses.includes(status);
}

/**
 * Validate task priority
 * @param {string} priority - The priority to validate
 * @returns {boolean} True if priority is valid
 */
function isValidTaskPriority(priority) {
  const validPriorities = ['Low', 'Medium', 'High', 'Critical'];
  return validPriorities.includes(priority);
}

/**
 * Validate submission status
 * @param {string} status - The status to validate
 * @returns {boolean} True if status is valid
 */
function isValidSubmissionStatus(status) {
  const validStatuses = ['Draft', 'Submitted', 'Under Review', 'Returned', 'Approved'];
  return validStatuses.includes(status);
}

/**
 * Get today's date at start of day
 * @returns {Date} Today's date at midnight
 */
function getTodayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Check if a date is overdue
 * @param {Date|string} targetDate - The target completion date
 * @returns {boolean} True if the date is overdue
 */
function isDateOverdue(targetDate) {
  if (!targetDate) return false;
  const today = getTodayStart();
  const target = targetDate instanceof Date ? targetDate : new Date(targetDate);
  return target < today;
}

/**
 * Sanitize string input (remove potentially harmful characters)
 * @param {string} input - The input string
 * @returns {string} Sanitized string
 */
function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input.replace(/[<>'"&]/g, '');
}

/**
 * Generate a unique ID
 * @param {string} prefix - Optional prefix (e.g., 'TASK-', 'SUB-')
 * @returns {string} Unique ID
 */
function generateUniqueId(prefix = '') {
  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');
  return prefix + timestamp;
}

/**
 * Check if spreadsheet is configured and accessible
 * @returns {boolean} True if spreadsheet is configured
 */
function isSpreadsheetReady() {
  try {
    const ssId = (typeof getSpreadsheetId === 'function') ? getSpreadsheetId() : null;
    return !!ssId;
  } catch (e) {
    return false;
  }
}

/**
 * Get script properties safely
 * @param {string} key - The property key
 * @returns {string} The property value or empty string
 */
function getProperty(key) {
  try {
    return PropertiesService.getScriptProperties().getProperty(key) || '';
  } catch (e) {
    return '';
  }
}

/**
 * Set script property
 * @param {string} key - The property key
 * @param {string} value - The property value
 */
function setProperty(key, value) {
  try {
    PropertiesService.getScriptProperties().setProperty(key, value);
  } catch (e) {
    Logger.log('Error setting property: ' + e.message);
  }
}

/**
 * Deep clone an object
 * @param {*} obj - The object to clone
 * @returns {*} Cloned object
 */
function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }

  if (obj instanceof Array) {
    return obj.map(item => deepClone(item));
  }

  const cloned = {};
  for (const key of Object.keys(obj)) {
    cloned[key] = deepClone(obj[key]);
  }
  return cloned;
}

/**
 * Wait for a short period (for async operations)
 * @param {number} ms - Milliseconds to wait
 * @returns {Promise} Promise that resolves after the wait
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}