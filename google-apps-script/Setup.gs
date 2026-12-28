/**
 * Setup.gs - Spreadsheet initialization and configuration
 * Handles creation of the spreadsheet structure and required headers
 */

/**
 * Initialize the spreadsheet - create structure if it doesn't exist
 * This should be run once per spreadsheet
 */
function initializeSpreadsheet() {
  let ss = SpreadsheetApp.getActiveSpreadsheet();

  // If no spreadsheet is open, create one
  if (!ss) {
    ss = SpreadsheetApp.create('Employee Weekly Task Reporting System');
  }

  // Store the spreadsheet ID in script properties
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', ss.getId());

  // Create worksheet structure
  createWorksheetStructure(ss);

  // Initialize sample data if needed
  initializeSampleData(ss);

  // Return success
  return { success: true, spreadsheetId: ss.getId() };
}

/**
 * Create the worksheet structure with all 8 sheets
 * @param {Spreadsheet} ss - The spreadsheet to add sheets to
 */
function createWorksheetStructure(ss) {
  const sheetNames = ['USERS', 'COMPANIES', 'DEPARTMENTS', 'TASKS', 'WEEKLY_UPDATES', 'WEEKLY_SUBMISSIONS', 'AUDIT_LOG', 'SETTINGS'];

  sheetNames.forEach(name => {
    // Only add sheet if it doesn't already exist
    if (!ss.getSheetByName(name)) {
      ss.insertSheet(name);
    }
  });

  // Set headers for all worksheets
  setWorksheetHeaders(ss);
}

/**
 * Set column headers for all worksheets
 * Only sets headers if the sheet is empty (no data yet)
 * @param {Spreadsheet} ss - The spreadsheet containing the sheets
 */
function setWorksheetHeaders(ss) {
  const headers = {
    USERS: ['Email', 'Name', 'Role', 'Company', 'Department', 'Manager Email', 'Role'],
    COMPANIES: ['Company ID', 'Company Name', 'Description', 'Created Date'],
    DEPARTMENTS: ['Department ID', 'Department Name', 'Company ID', 'Manager Email', 'Created Date'],
    TASKS: ['Task ID', 'Employee ID', 'Employee Name', 'Company', 'Department', 'Task Title', 'Task Description', 'Priority', 'Status', 'Start Date', 'Target Completion Date', 'Actual Completion Date', 'Progress Percentage', 'Created Date', 'Last Updated Date'],
    WEEKLY_UPDATES: ['Update ID', 'Task ID', 'Employee ID', 'Employee Name', 'Reporting Week', 'Progress Percentage', 'Work Completed', 'Work Remaining', 'Challenges or Blockers', 'Next Week Plan', 'Submission Date'],
    WEEKLY_SUBMISSIONS: ['Submission ID', 'Task ID', 'Employee ID', 'Employee Name', 'Reporting Week', 'Progress Percentage', 'Work Completed', 'Work Remaining', 'Challenges or Blockers', 'Next Week Plan', 'Submission Date', 'Status'],
    AUDIT_LOG: ['Audit ID', 'User Email', 'Action', 'Record ID', 'Timestamp', 'Details'],
    SETTINGS: ['Setting Key', 'Setting Value']
  };

  Object.entries(headers).forEach(([sheetName, cols]) => {
    const sheet = ss.getSheetByName(sheetName);
    // Only set headers if sheet is empty (last row is 0 or has only header check)
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(cols);
    }
  });
}

/**
 * Initialize sample data for testing and development
 * Only runs if no data exists in the USERS worksheet
 * @param {Spreadsheet} ss - The spreadsheet to initialize data in
 */
function initializeSampleData(ss) {
  // Check if data already exists
  const usersSheet = ss.getSheetByName('USERS');
  const users = usersSheet.getDataRange().getValues();

  // If only header row exists (or less), initialize sample data
  if (users.length <= 1) {
    // Add sample companies
    const companiesSheet = ss.getSheetByName('COMPANIES');
    if (companiesSheet.getLastRow() <= 1) {
      companiesSheet.appendRow(['CO-001', 'TechCorp', 'Technology company']);
      companiesSheet.appendRow(['CO-002', 'DataSys', 'Data systems company']);
    }

    // Add sample departments
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    if (deptsSheet.getLastRow() <= 1) {
      deptsSheet.appendRow(['DEPT-001', 'Engineering', 'CO-001', '']);
      deptsSheet.appendRow(['DEPT-002', 'Finance', 'CO-002', '']);
    }

    // Add sample users
    usersSheet.appendRow(['john.smith@company.com', 'John Smith', 'manager', 'TechCorp', 'Engineering', '', 'manager']);
    usersSheet.appendRow(['sarah.johnson@company.com', 'Sarah Johnson', 'employee', 'TechCorp', 'Engineering', 'john.smith@company.com', 'employee']);
    usersSheet.appendRow(['mike.brown@company.com', 'Mike Brown', 'employee', 'DataSys', 'Finance', 'john.smith@company.com', 'employee']);

    // Add sample tasks
    const tasksSheet = ss.getSheetByName('TASKS');
    if (tasksSheet.getLastRow() <= 1) {
      const today = new Date();
      tasksSheet.appendRow(['TASK-001', 'EMP-001', 'John Smith', 'TechCorp', 'Engineering', 'Update company website', 'Update the landing page with new branding', 'High', 'In Progress', today, '', '', 45, today, today]);
      tasksSheet.appendRow(['TASK-002', 'EMP-002', 'Sarah Johnson', 'TechCorp', 'Engineering', 'Prepare quarterly report', 'Compile Q4 financial metrics and analysis', 'Critical', 'Not Started', today, '', '', 0, today, today]);
    }
  }
}

/**
 * Get the current spreadsheet ID
 * @returns {string} The spreadsheet ID, or null if not configured
 */
function getSpreadsheetId() {
  return PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
}

/**
 * Validate that the spreadsheet structure is correct
 * Checks that all 8 worksheets exist and have proper headers
 * @returns {object} Validation result with success/failure and details
 */
function validateSpreadsheetStructure() {
  const ssId = getSpreadsheetId();
  if (!ssId) {
    return { success: false, error: 'No spreadsheet ID configured' };
  }

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const sheetNames = ['USERS', 'COMPANIES', 'DEPARTMENTS', 'TASKS', 'WEEKLY_UPDATES', 'WEEKLY_SUBMISSIONS', 'AUDIT_LOG', 'SETTINGS'];

    const missingSheets = [];
    sheetNames.forEach(name => {
      if (!ss.getSheetByName(name)) {
        missingSheets.push(name);
      }
    });

    if (missingSheets.length > 0) {
      return { success: false, error: `Missing worksheets: ${missingSheets.join(', ')}` };
    }

    // Check that USERS sheet has headers
    const usersSheet = ss.getSheetByName('USERS');
    const usersData = usersSheet.getDataRange().getValues();
    if (usersData.length === 0 || usersData[0][0] !== 'Email') {
      return { success: false, error: 'USERS worksheet missing proper headers' };
    }

    return { success: true, message: 'Spreadsheet structure validated successfully' };
  } catch (e) {
    return { success: false, error: e.message };
  }
}