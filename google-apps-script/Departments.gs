/**
 * Departments module - Department management functions
 * Handles department CRUD operations and employee assignments
 */

 // Cache for departments
 let departmentsCache = null;

/**
 * Get all departments from the spreadsheet
 * @returns {Array} Array of department objects
 */
function getAllDepartments() {
  const ssId = getSpreadsheetId();
  if (!ssId) return [];

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    const depts = deptsSheet.getDataRange().getValues();

    const result = [];
    for (let i = 1; i < depts.length; i++) { // Skip header
      result.push({
        id: depts[i][0],
        name: depts[i][1],
        companyId: depts[i][2],
        managerEmail: depts[i][3],
        createdDate: depts[i][4]
      });
    }
    return result;
  } catch (e) {
    Logger.log('Error getting all departments: ' + e.message);
    return [];
  }
}

/**
 * Get a specific department by ID
 * @param {string} deptId - The department ID
 * @returns {Object|null} Department object or null if not found
 */
function getDepartmentById(deptId) {
  const ssId = getSpreadsheetId();
  if (!ssId) return null;

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    const depts = deptsSheet.getDataRange().getValues();

    for (let i = 1; i < depts.length; i++) {
      if (depts[i][0] === deptId) {
        return {
          id: depts[i][0],
          name: depts[i][1],
          companyId: depts[i][2],
          managerEmail: depts[i][3],
          createdDate: depts[i][4]
        };
      }
    }
    return null;
  } catch (e) {
    Logger.log('Error getting department by ID: ' + e.message);
    return null;
  }
}

/**
 * Get department by name
 * @param {string} deptName - The department name to search for
 * @returns {Object|null} Department object or null if not found
 */
function getDepartmentByName(deptName) {
  const ssId = getSpreadsheetId();
  if (!ssId) return null;

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    const depts = deptsSheet.getDataRange().getValues();

    const lowerName = deptName.toLowerCase();
    for (let i = 1; i < depts.length; i++) {
      if (depts[i][1].toLowerCase() === lowerName) {
        return {
          id: depts[i][0],
          name: depts[i][1],
          companyId: depts[i][2],
          managerEmail: depts[i][3],
          createdDate: depts[i][4]
        };
      }
    }
    return null;
  } catch (e) {
    Logger.log('Error getting department by name: ' + e.message);
    return null;
  }
}

/**
 * Create a new department
 * @param {Object} deptData - Department data {name, companyId, managerEmail}
 * @returns {Object} Result with success status and department ID
 */
function createDepartment(deptData) {
  if (!checkPermission('admin')) {
    return { success: false, error: 'Unauthorized - Administrator permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');

    // Generate unique department ID
    const deptId = 'DEPT-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');
    const name = deptData.name;
    const companyId = deptData.companyId || '';
    const managerEmail = deptData.managerEmail || '';

    // Check for duplicate department name
    const existingDept = getDepartmentByName(name);
    if (existingDept) {
      return { success: false, error: 'Department with this name already exists' };
    }

    // Add department to spreadsheet
    deptsSheet.appendRow([deptId, name, companyId, managerEmail, new Date()]);

    // Log action
    logAction('admin@system', 'department_create', deptId, `Created department: ${name}`);

    return { success: true, deptId, name };
  } catch (e) {
    Logger.log('Error creating department: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Update an existing department
 * @param {Object} deptData - Updated department data {id, name, companyId, managerEmail}
 * @returns {Object} Result with success status
 */
function updateDepartment(deptData) {
  if (!checkPermission('admin')) {
    return { success: false, error: 'Unauthorized - Administrator permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    const depts = deptsSheet.getDataRange().getValues();

    const targetId = deptData.id;

    // Find the department row
    let foundRow = -1;
    for (let i = 1; i < depts.length; i++) {
      if (depts[i][0] === targetId) {
        foundRow = i + 1; // 1-indexed + header
        break;
      }
    }

    if (foundRow === -1) {
      return { success: false, error: 'Department not found' };
    }

    // Update department fields
    const row = foundRow;
    deptsSheet.getRange(row, 2).setValue(deptData.name || ''); // Name
    deptsSheet.getRange(row, 3).setValue(deptData.companyId || ''); // Company ID
    deptsSheet.getRange(row, 4).setValue(deptData.managerEmail || ''); // Manager Email

    // Log action
    logAction('admin@system', 'department_update', targetId, `Updated department: ${targetId}`);

    return { success: true };
  } catch (e) {
    Logger.log('Error updating department: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Deactivate a department
 * @param {string} deptId - The department ID to deactivate
 * @returns {Object} Result with success status
 */
function deactivateDepartment(deptId) {
  if (!checkPermission('admin')) {
    return { success: false, error: 'Unauthorized - Administrator permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    const depts = deptsSheet.getDataRange().getValues();

    // Find the department row
    let foundRow = -1;
    for (let i = 1; i < depts.length; i++) {
      if (depts[i][0] === deptId) {
        foundRow = i + 1; // 1-indexed + header
        break;
      }
    }

    if (foundRow === -1) {
      return { success: false, error: 'Department not found' };
    }

    // Soft deactivate by description
    deptsSheet.getRange(foundRow, 2).setValue('Deactivated');

    // Log action
    logAction('admin@system', 'department_deactivate', deptId, `Deactivated department: ${deptId}`);

    return { success: true };
  } catch (e) {
    Logger.log('Error deactivating department: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Get employees count for a department
 * @param {string} deptId - The department ID
 * @returns {number} Number of employees
 */
function getEmployeesCountForDepartment(deptId) {
  const users = getAllUsers();
  return users.filter(user => user.department === deptId && user.role !== 'deactivated').length;
}

/**
 * Get company name for a department
 * @param {string} deptId - The department ID
 * @returns {string} Company name or empty string
 */
function getDepartmentCompanyName(deptId) {
  const ssId = getSpreadsheetId();
  if (!ssId) return '';

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    const companiesSheet = ss.getSheetByName('COMPANIES');
    const depts = deptsSheet.getDataRange().getValues();
    const companies = companiesSheet.getDataRange().getValues();

    // Find department
    let targetDept = null;
    for (let i = 1; i < depts.length; i++) {
      if (depts[i][0] === deptId) {
        targetDept = depts[i];
        break;
      }
    }

    if (!targetDept) return '';

    const companyId = targetDept[2];

    // Find company
    for (let i = 1; i < companies.length; i++) {
      if (companies[i][0] === companyId) {
        return companies[i][1];
      }
    }

    return '';
  } catch (e) {
    return '';
  }
}

/**
 * Get all departments under a company
 * @param {string} companyId - The company ID
 * @returns {Array} Array of department objects
 */
function getDepartmentsByCompany(companyId) {
  const allDepts = getAllDepartments();
  return allDepts.filter(dept => dept.companyId === companyId);
}