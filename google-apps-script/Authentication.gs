/**
 * Authentication module - Google Workspace authentication and session management
 */

 // Track logged-in user
 let cachedUserEmail = null;
 let cachedUserRole = null;

/**
 * Get the current user's email from Google Workspace
 * @returns {string} The user's email address
 */
function getCurrentUserEmail() {
  // Return cached value if available
  if (cachedUserEmail) return cachedUserEmail;

  // Get email from active session
  const email = Session.getActiveUser().getEmail();
  cachedUserEmail = email;
  return email;
}

/**
 * Get the current user's role
 * @returns {string} The user's role (employee, manager, admin)
 */
function getUserRole() {
  // Return cached value if available
  if (cachedUserRole) return cachedUserRole;

  const userEmail = getCurrentUserEmail();
  if (!userEmail) return 'employee';

  // Check if spreadsheet is configured
  const ssId = getSpreadsheetId();
  if (!ssId) {
    // If no spreadsheet, use simple role detection
    // Employee role by default
    cachedUserRole = 'employee';
    return cachedUserRole;
  }

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    if (!usersSheet) {
      cachedUserRole = 'employee';
      return cachedUserRole;
    }

    const users = usersSheet.getDataRange().getValues();

    // Check for admin
    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === userEmail) {
        cachedUserRole = users[i][2] || 'employee'; // Role column (index 2)
        return cachedUserRole;
      }
    }

    // Check if user is a manager (by department assignment)
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    if (deptsSheet) {
      const depts = deptsSheet.getDataRange().getValues();
      for (let i = 1; i < depts.length; i++) {
        if (depts[i] && depts[i][0] === userEmail) {
          cachedUserRole = 'manager';
          return cachedUserRole;
        }
      }
    }

    // Default to employee
    cachedUserRole = 'employee';
    return cachedUserRole;
  } catch (e) {
    Logger.log('Error getting user role: ' + e.message);
    cachedUserRole = 'employee';
    return cachedUserRole;
  }
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if user is logged in
 */
function isAuthenticated() {
  try {
    const email = getCurrentUserEmail();
    return !!email && email !== '';
  } catch (e) {
    return false;
  }
}

/**
 * Check user permission for a specific role level
 * @param {string} requiredRole - Required role ('employee', 'manager', 'admin')
 * @returns {boolean} True if user has sufficient permission
 */
function checkPermission(requiredRole) {
  const userRole = getUserRole();

  // Admin has access to everything
  if (userRole === 'admin') return true;

  // Manager can access manager and employee data
  if (userRole === 'manager') {
    return requiredRole !== 'admin';
  }

  // Employee can only access employee data
  if (userRole === 'employee') {
    return requiredRole === 'employee';
  }

  return false;
}

/**
 * Login handler - verify Google Workspace authentication
 * @returns {Object} Authentication result
 */
function doLogin() {
  const userEmail = getCurrentUserEmail();

  if (!userEmail) {
    return {
      authenticated: false,
      message: 'No user email found. Please use a Google Workspace account.',
      role: 'employee'
    };
  }

  // Determine role
  const role = getUserRole();

  // Log login action
  logAction(userEmail, 'login', 'user_session', `User logged in: ${userEmail} as ${role}`);

  return {
    authenticated: true,
    email: userEmail,
    role: role,
    message: `Welcome back, ${userEmail.split('@')[0]}!`
  };
}

/**
 * Log action to audit trail
 * @param {string} userEmail - The user's email
 * @param {string} action - The action performed
 * @param {string} recordId - The record ID affected
 * @param {string} details - Additional details about the action
 */
function logAction(userEmail, action, recordId, details = '') {
  const ssId = getSpreadsheetId();
  if (!ssId) {
    Logger.log('Audit log skipped - no spreadsheet configured');
    return;
  }

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const auditSheet = ss.getSheetByName('AUDIT_LOG');

    // Ensure headers exist
    if (auditSheet.getLastRow() === 0) {
      auditSheet.appendRow(['Audit ID', 'User Email', 'Action', 'Record ID', 'Timestamp', 'Details']);
    }

    const auditId = 'AUD-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');
    const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');

    auditSheet.appendRow([auditId, userEmail, action, recordId, timestamp, details]);
    Logger.log('Audit logged: ' + auditId);
  } catch (e) {
    Logger.log('Error logging action: ' + e.message);
  }
}

/**
 * Logout handler - clear session
 */
function doLogout() {
  cachedUserEmail = null;
  cachedUserRole = null;

  // Log logout action
  const userEmail = getCurrentUserEmail();
  if (userEmail) {
    logAction(userEmail, 'logout', 'user_session', 'User logged out');
  }

  return { success: true };
}

/**
 * Verify that the current user has permission to access specific data
 * @param {string} dataType - Type of data being accessed ('tasks', 'reports', 'users', etc.)
 * @returns {boolean} True if user has permission
 */
function verifyDataAccess(dataType) {
  const userRole = getUserRole();
  const userEmail = getCurrentUserEmail();

  // Admin can access everything
  if (userRole === 'admin') return true;

  // Employee can only access their own data
  if (userRole === 'employee') {
    return dataType === 'own-data';
  }

  // Manager can access their team's data
  if (userRole === 'manager') {
    // Check if it's team-related data
    if (dataType === 'team-data' || dataType === 'own-data') return true;

    // For other data types, check department assignment
    const deptsSheet = SpreadsheetApp.getActiveSpreadsheet()
      .getSheetByName('DEPARTMENTS');
    if (deptsSheet) {
      const depts = deptsSheet.getDataRange().getValues();
      for (let i = 1; i < depts.length; i++) {
        if (depts[i] && depts[i][0] === userEmail) {
          return true; // User is a department manager
        }
      }
    }

    return false;
  }

  return false;
}

/**
 * Get user's department from the Users sheet
 * @returns {string} Department name or ID
 */
function getUserDepartment() {
  const ssId = getSpreadsheetId();
  if (!ssId) return '';

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();
    const userEmail = getCurrentUserEmail();

    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === userEmail) {
        return users[i][4] || ''; // Department column
      }
    }
    return '';
  } catch (e) {
    return '';
  }
}

/**
 * Get user's company from the Users sheet
 * @returns {string} Company name or ID
 */
function getUserCompany() {
  const ssId = getSpreadsheetId();
  if (!ssId) return '';

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();
    const userEmail = getCurrentUserEmail();

    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === userEmail) {
        return users[i][3] || ''; // Company column
      }
    }
    return '';
  } catch (e) {
    return '';
  }
}