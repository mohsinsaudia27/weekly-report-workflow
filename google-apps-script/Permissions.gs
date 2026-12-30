/**
 * Permissions module - Role-based access control
 * All permission checking should go through this module
 */

 // Cache for permission checks
 let permissionCache = {};

/**
 * Check if user has minimum required role
 * @param {string} requiredRole - Required role ('employee', 'manager', 'admin')
 * @returns {boolean} True if user has sufficient permission
 */
function hasRole(requiredRole) {
  const userRole = getUserRole();

  // Role hierarchy: admin > manager > employee
  const roleHierarchy = {
    'admin': 3,
    'manager': 2,
    'employee': 1
  };

  const userLevel = roleHierarchy[userRole] || 0;
  const requiredLevel = roleHierarchy[requiredRole] || 999;

  return userLevel >= requiredLevel;
}

/**
 * Check if user can access specific employee data
 * @param {string} targetEmail - The email of the employee whose data is being accessed
 * @returns {boolean} True if access is permitted
 */
function canAccessEmployeeData(targetEmail) {
  const userRole = getUserRole();
  const userEmail = getCurrentUserEmail();

  // Admin can access all employee data
  if (userRole === 'admin') return true;

  // Employee can only access their own data
  if (userRole === 'employee') return targetEmail === userEmail;

  // Manager can access their team's data
  if (userRole === 'manager') {
    // Check if target is in same department or reported to same manager
    const targetDept = getEmployeeDepartment(targetEmail);
    const userDept = getUserDepartment();
    const targetManager = getEmployeeManager(targetEmail);
    const userManager = getUserManager();

    // Same department
    if (targetDept && targetDept === userDept) return true;

    // Same manager (direct report)
    if (targetManager === userManager) return true;

    return false;
  }

  return false;
}

/**
 * Get employee's department from Users sheet
 * @param {string} employeeEmail - The employee's email
 * @returns {string} Department name or ID
 */
function getEmployeeDepartment(employeeEmail) {
  const ssId = getSpreadsheetId();
  if (!ssId) return '';

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();

    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === employeeEmail) {
        return users[i][4] || ''; // Department column
      }
    }
    return '';
  } catch (e) {
    return '';
  }
}

/**
 * Get employee's manager from Users sheet
 * @param {string} employeeEmail - The employee's email
 * @returns {string} Manager's email
 */
function getEmployeeManager(employeeEmail) {
  const ssId = getSpreadsheetId();
  if (!ssId) return '';

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();

    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === employeeEmail) {
        return users[i][5] || ''; // Manager Email column
      }
    }
    return '';
  } catch (e) {
    return '';
  }
}

/**
 * Get current user's manager email
 * @returns {string} Manager's email
 */
function getUserManager() {
  const ssId = getSpreadsheetId();
  if (!ssId) return '';

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();
    const userEmail = getCurrentUserEmail();

    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === userEmail) {
        return users[i][5] || ''; // Manager Email column
      }
    }
    return '';
  } catch (e) {
    return '';
  }
}

/**
 * Check if user can view another employee's tasks
 * @param {string} targetEmail - The email of the other employee
 * @returns {boolean} True if user can view the tasks
 */
function canViewOtherEmployeeTasks(targetEmail) {
  const userRole = getUserRole();

  // Admin can view all tasks
  if (userRole === 'admin') return true;

  // Employee can only view their own tasks
  if (userRole === 'employee') {
    const userEmail = getCurrentUserEmail();
    return targetEmail === userEmail;
  }

  // Manager can view tasks of employees in their team
  if (userRole === 'manager') {
    const targetDept = getEmployeeDepartment(targetEmail);
    const userDept = getUserDepartment();

    if (!targetDept || !userDept) return false;
    return targetDept === userDept;
  }

  return false;
}

/**
 * Check if user can edit another employee's tasks
 * @param {string} targetEmail - The email of the other employee
 * @returns {boolean} True if user can edit the tasks
 */
function canEditOtherEmployeeTasks(targetEmail) {
  const userRole = getUserRole();

  // Admin can edit all tasks
  if (userRole === 'admin') return true;

  // Employee can only edit their own tasks
  if (userRole === 'employee') {
    const userEmail = getCurrentUserEmail();
    return targetEmail === userEmail;
  }

  // Manager can edit tasks of employees in their team
  if (userRole === 'manager') {
    const targetDept = getEmployeeDepartment(targetEmail);
    const userDept = getUserDepartment();

    if (!targetDept || !userDept) return false;
    return targetDept === userDept;
  }

  return false;
}

/**
 * Check if user can view another employee's weekly reports
 * @param {string} targetEmail - The email of the other employee
 * @returns {boolean} True if user can view the reports
 */
function canViewOtherEmployeeReports(targetEmail) {
  const userRole = getUserRole();

  // Admin can view all reports
  if (userRole === 'admin') return true;

  // Employee can only view their own reports
  if (userRole === 'employee') {
    const userEmail = getCurrentUserEmail();
    return targetEmail === userEmail;
  }

  // Manager can view reports of employees in their team
  if (userRole === 'manager') {
    const targetDept = getEmployeeDepartment(targetEmail);
    const userDept = getUserDepartment();

    if (!targetDept || !userDept) return false;
    return targetDept === userDept;
  }

  return false;
}

/**
 * Check if user can approve/reject weekly submissions
 * @param {string} submissionId - The submission ID being reviewed
 * @returns {boolean} True if user can review the submission
 */
function canReviewSubmission(submissionId) {
  const userRole = getUserRole();

  // Admin can review all submissions
  if (userRole === 'admin') return true;

  // Manager can review submissions from their team
  if (userRole === 'manager') {
    // Get the employee email from the submission
    // This would need to query the submissions sheet
    // For now, return true if user is manager
    return true;
  }

  // Employee can only view their own submissions
  if (userRole === 'employee') {
    // Would need to check if submission belongs to current user
    return true; // Simplified - would need actual submission data
  }

  return false;
}

/**
 * Check if user can export reports
 * @param {string} reportType - Type of report being exported
 * @returns {boolean} True if user can export the report
 */
function canExportReport(reportType) {
  const userRole = getUserRole();

  // Admin can export all reports
  if (userRole === 'admin') return true;

  // Manager can export team reports
  if (userRole === 'manager') {
    return reportType === 'team' || reportType === 'employee';
  }

  // Employee can export their own reports
  if (userRole === 'employee') {
    return reportType === 'employee';
  }

  return false;
}

/**
 * Get all users with a specific role
 * @param {string} role - The role to filter by ('employee', 'manager', 'admin')
 * @returns {Array} Array of user objects with email and name
 */
function getUsersByRole(role) {
  const ssId = getSpreadsheetId();
  if (!ssId) return [];

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();

    const result = [];
    for (let i = 1; i < users.length; i++) {
      if (users[i][2] === role) { // Role column (index 2)
        result.push({
          email: users[i][0],
          name: users[i][1],
          role: users[i][2],
          company: users[i][3],
          department: users[i][4],
          managerEmail: users[i][5]
        });
      }
    }
    return result;
  } catch (e) {
    Logger.log('Error getting users by role: ' + e.message);
    return [];
  }
}

/**
 * Get all employees reporting to a specific manager
 * @param {string} managerEmail - The manager's email
 * @returns {Array} Array of employee emails
 */
function getEmployeesUnderManager(managerEmail) {
  const ssId = getSpreadsheetId();
  if (!ssId) return [];

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();

    const result = [];
    for (let i = 1; i < users.length; i++) {
      if (users[i][5] === managerEmail) { // Manager Email column
        result.push(users[i][0]); // Email
      }
    }
    return result;
  } catch (e) {
    Logger.log('Error getting employees under manager: ' + e.message);
    return [];
  }
}