/**
 * Configuration module - Spreadsheet and app settings
 */

 // Spreadsheet ID - set this after creating the Google Spreadsheet
 // To set: Run initializeApp() once, then update this value
const SPREADSHEET_ID = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');

// Default weekly week number (can be overridden)
const DEFAULT_WEEK_NUMBER = 1;

// Application settings
const APP_SETTINGS = {
  // Date format: yyyy-MM-dd
  DATE_FORMAT: 'yyyy-MM-dd',
  // Date time format: yyyy-MM-dd HH:mm:ss
  DATETIME_FORMAT: 'yyyy-MM-dd HH:mm:ss',
  // Week format: WW-YEAR
  WEEK_FORMAT: 'yyyy-ww',
  // Priority values
  PRIORITY_LEVELS: ['Low', 'Medium', 'High', 'Critical'],
  // Status values for tasks
  TASK_STATUSES: ['Not Started', 'In Progress', 'Pending', 'Completed', 'On Hold'],
  // Status values for weekly submissions
  SUBMISSION_STATUSES: ['Draft', 'Submitted', 'Under Review', 'Returned', 'Approved'],
  // User roles
  USER_ROLES: ['employee', 'manager', 'admin']
};

/**
 * Initialize the application - create spreadsheet if needed
 * This should be run once after setting up the script
 */
function initializeApp() {
  try {
    // Get or create spreadsheet
    let ss = SpreadsheetApp.getActiveSpreadsheet();

    if (!ss) {
      // Create new spreadsheet
      ss = SpreadsheetApp.create('Employee Weekly Task Reporting System');
      Logger.log('Created new spreadsheet: ' + ss.getId());
    }

    // Store spreadsheet ID
    PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', ss.getId());

    // Create worksheet structure
    createWorksheetStructure(ss);

    // Initialize sample data if needed
    initializeSampleData(ss);

    Logger.log('Application initialized successfully');
    return ss.getId();
  } catch (e) {
    Logger.log('Error initializing app: ' + e.message);
    throw e;
  }
}

/**
 * Create the worksheet structure with headers
 * @param {Spreadsheet} ss - The spreadsheet to modify
 */
function createWorksheetStructure(ss) {
  const sheetNames = ['USERS', 'COMPANIES', 'DEPARTMENTS', 'TASKS', 'WEEKLY_UPDATES', 'WEEKLY_SUBMISSIONS', 'AUDIT_LOG', 'SETTINGS'];

  sheetNames.forEach(name => {
    if (!ss.getSheetByName(name)) {
      ss.insertSheet(name);
      Logger.log('Created sheet: ' + name);
    }
  });

  // Set headers for each worksheet
  setWorksheetHeaders(ss);
}

/**
 * Set column headers for all worksheets
 * @param {Spreadsheet} ss - The spreadsheet to modify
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
    // Only set headers if sheet is empty (no data rows)
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(cols);
      Logger.log('Set headers for: ' + sheetName);
    }
  });
}

/**
 * Initialize sample data for testing
 * @param {Spreadsheet} ss - The spreadsheet to populate
 */
function initializeSampleData(ss) {
  // Check if data already exists
  const usersSheet = ss.getSheetByName('USERS');
  const users = usersSheet.getDataRange().getValues();

  if (users.length <= 1) { // Only header row
    // Add sample companies
    const companiesSheet = ss.getSheetByName('COMPANIES');
    if (companiesSheet.getLastRow() <= 1) {
      companiesSheet.appendRow(['CO-001', 'TechCorp', 'Technology company', new Date()]);
      companiesSheet.appendRow(['CO-002', 'DataSys', 'Data systems company', new Date()]);
    }

    // Add sample departments
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    if (deptsSheet.getLastRow() <= 1) {
      deptsSheet.appendRow(['DEPT-001', 'Engineering', 'CO-001', '', new Date()]);
      deptsSheet.appendRow(['DEPT-002', 'Finance', 'CO-002', '', new Date()]);
    }

    // Add sample users (include admin, manager, and employees)
    usersSheet.appendRow(['admin@company.com', 'Admin User', 'admin', 'TechCorp', 'Engineering', '', 'admin']);
    usersSheet.appendRow(['manager@company.com', 'Manager User', 'manager', 'TechCorp', 'Engineering', 'admin@company.com', 'manager']);
    usersSheet.appendRow(['john.smith@company.com', 'John Smith', 'employee', 'TechCorp', 'Engineering', 'manager@company.com', 'employee']);
    usersSheet.appendRow(['sarah.johnson@company.com', 'Sarah Johnson', 'employee', 'TechCorp', 'Engineering', 'manager@company.com', 'employee']);
    usersSheet.appendRow(['mike.brown@company.com', 'Mike Brown', 'employee', 'DataSys', 'Finance', 'manager@company.com', 'employee']);

    // Add sample tasks
    const tasksSheet = ss.getSheetByName('TASKS');
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    tasksSheet.appendRow(['TASK-001', 'john.smith@company.com', 'John Smith', 'TechCorp', 'Engineering', 'Update company website', 'Update the landing page with new branding', 'High', 'In Progress', today, '', '', 45, today, today]);
    tasksSheet.appendRow(['TASK-002', 'sarah.johnson@company.com', 'Sarah Johnson', 'TechCorp', 'Engineering', 'Prepare quarterly report', 'Compile Q4 financial metrics and analysis', 'Critical', 'Not Started', today, '', '', 0, today, today]);
    tasksSheet.appendRow(['TASK-003', 'mike.brown@company.com', 'Mike Brown', 'DataSys', 'Finance', 'Budget analysis', 'Analyze Q1 budget and prepare forecast', 'Medium', 'Pending', today, '', '', 0, today, today]);
  }
}

/**
 * Get the spreadsheet ID
 * @returns {string} The spreadsheet ID
 */
function getSpreadsheetId() {
  return SPREADSHEET_ID;
}

/**
 * Get application settings
 * @returns {Object} The application settings
 */
function getAppSettings() {
  return APP_SETTINGS;
}

/**
 * Validate that spreadsheet is configured
 * @returns {boolean} True if spreadsheet ID is set
 */
function isSpreadsheetConfigured() {
  return !!SPREADSHEET_ID;
}