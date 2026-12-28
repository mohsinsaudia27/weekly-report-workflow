/**
 * Users module - Employee management functions
 * Handles user CRUD operations and profile management
 */

 // Cache for user data
 let userCache = null;

/**
 * Get all users from the spreadsheet
 * @returns {Array} Array of user objects
 */
function getAllUsers() {
  const ssId = getSpreadsheetId();
  if (!ssId) return [];

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();

    const result = [];
    for (let i = 1; i < users.length; i++) { // Skip header
      result.push({
        email: users[i][0],
        name: users[i][1],
        role: users[i][6],
        company: users[i][3],
        department: users[i][4],
        managerEmail: users[i][5]
      });
    }
    return result;
  } catch (e) {
    Logger.log('Error getting all users: ' + e.message);
    return [];
  }
}

/**
 * Get a specific user by email
 * @param {string} email - The user's email address
 * @returns {Object|null} User object or null if not found
 */
function getUserByEmail(email) {
  const ssId = getSpreadsheetId();
  if (!ssId) return null;

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();

    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === email) {
        return {
          email: users[i][0],
          name: users[i][1],
          role: users[i][6],
          company: users[i][3],
          department: users[i][4],
          managerEmail: users[i][5]
        };
      }
    }
    return null;
  } catch (e) {
    Logger.log('Error getting user by email: ' + e.message);
    return null;
  }
}

/**
 * Create a new user
 * @param {Object} userData - User data {email, name, role, company, department, managerEmail}
 * @returns {Object} Result with success status and user ID
 */
function createUser(userData) {
  if (!checkPermission('admin')) {
    return { success: false, error: 'Unauthorized - Administrator permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');

    // Generate unique user ID
    const userId = 'EMP-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');
    const email = userData.email;
    const name = userData.name;
    const role = userData.role || 'employee';
    const company = userData.company || '';
    const department = userData.department || '';
    const managerEmail = userData.managerEmail || '';

    // Check for duplicate email
    const existingUser = getUserByEmail(email);
    if (existingUser) {
      return { success: false, error: 'User with this email already exists' };
    }

    // Add user to spreadsheet
    usersSheet.appendRow([
      email,
      name,
      role,
      company,
      department,
      managerEmail,
      role
    ]);

    // Log action
    const adminEmail = getAdminEmail();
    logAction(adminEmail || 'system', 'user_create', userId, `Created user: ${email} (${name})`);

    return { success: true, userId, email };
  } catch (e) {
    Logger.log('Error creating user: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Update an existing user
 * @param {Object} userData - Updated user data
 * @returns {Object} Result with success status
 */
function updateUser(userData) {
  if (!checkPermission('admin')) {
    return { success: false, error: 'Unauthorized - Administrator permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();

    const targetEmail = userData.email;

    // Find the user row
    let foundRow = -1;
    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === targetEmail) {
        foundRow = i + 1; // 1-indexed + header
        break;
      }
    }

    if (foundRow === -1) {
      return { success: false, error: 'User not found' };
    }

    // Update user fields
    const row = foundRow;
    usersSheet.getRange(row, 1).setValue(userData.name || ''); // Name
    usersSheet.getRange(row, 4).setValue(userData.company || ''); // Company
    usersSheet.getRange(row, 5).setValue(userData.department || ''); // Department
    usersSheet.getRange(row, 6).setValue(userData.managerEmail || ''); // Manager Email
    usersSheet.getRange(row, 7).setValue(userData.role || ''); // Role

    // Log action
    const adminEmail = getAdminEmail();
    logAction(adminEmail || 'system', 'user_update', targetEmail, `Updated user: ${targetEmail}`);

    return { success: true };
  } catch (e) {
    Logger.log('Error updating user: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Deactivate a user (soft delete)
 * @param {string} email - The user's email to deactivate
 * @returns {Object} Result with success status
 */
function deactivateUser(email) {
  if (!checkPermission('admin')) {
    return { success: false, error: 'Unauthorized - Administrator permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();

    // Find the user row
    let foundRow = -1;
    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === email) {
        foundRow = i + 1; // 1-indexed + header
        break;
      }
    }

    if (foundRow === -1) {
      return { success: false, error: 'User not found' };
    }

    // Soft deactivate by setting role to 'deactivated'
    usersSheet.getRange(foundRow, 7).setValue('deactivated');

    // Log action
    logAction('admin@system', 'user_deactivate', email, `Deactivated user: ${email}`);

    return { success: true };
  } catch (e) {
    Logger.log('Error deactivating user: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Get admin email from settings or first admin user
 * @returns {string} Admin email
 */
function getAdminEmail() {
  const users = getAllUsers();
  for (const user of users) {
    if (user.role === 'admin') {
      return user.email;
    }
  }
  // Return first user if no admin found
  if (users.length > 0) return users[0].email;
  return '';
}

/**
 * Get employees reporting to a specific manager
 * @param {string} managerEmail - The manager's email
 * @returns {Array} Array of employee emails
 */
function getEmployeesByManager(managerEmail) {
  const users = getAllUsers();
  return users.filter(user => user.managerEmail === managerEmail && user.role !== 'deactivated');
}

/**
 * Get employees by department
 * @param {string} department - The department name or ID
 * @returns {Array} Array of employee emails
 */
function getEmployeesByDepartment(department) {
  const users = getAllUsers();
  return users.filter(user => user.department === department && user.role !== 'deactivated');
}

/**
 * Get employee count by role
 * @returns {Object} Count of employees by role
 */
function getEmployeeCountByRole() {
  const users = getAllUsers();
  const counts = { employee: 0, manager: 0, admin: 0, deactivated: 0 };

  users.forEach(user => {
    if (user.role in counts) {
      counts[user.role]++;
    } else {
      counts.deactivated++;
    }
  });

  return counts;
}