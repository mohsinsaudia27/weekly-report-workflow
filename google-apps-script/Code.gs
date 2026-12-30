/**
 * Master Code file - Main entry point for the application
 * Handles initialization and dispatches to other modules
 */

 // Global configuration
const SS_ID = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
const WEEKLY_WEEK = PropertiesService.getScriptProperties().getProperty('WEEKLY_WEEK') || getCurrentWeekNumber();

// Per-request identity (set at the start of doGet). Falls back to Google Workspace session.
let currentRequestEmail = null;

// Send a JSON response with CORS headers so cross-origin frontends (e.g. GitHub Pages)
// can read the body via fetch().
function sendJson(obj) {
  const output = ContentService.createTextOutput(JSON.stringify(obj || {}));
  output.setMimeType(ContentService.MIME_TYPE_JSON);
  // Allow cross-origin requests from any origin (GitHub Pages, local dev, etc.)
  output.appendHeader('Access-Control-Allow-Origin', '*');
  output.appendHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  output.appendHeader('Access-Control-Allow-Headers', 'Content-Type');
  return output;
}

// Get current user's email — prefers the email supplied by the frontend (localStorage session),
// then falls back to the Google Workspace active user. This keeps the app working on
// GitHub Pages / local dev where cross-origin OAuth redirects are not available.
function getCurrentUser() {
  if (currentRequestEmail) return currentRequestEmail;
  try { return Session.getActiveUser().getEmail() || ''; } catch (e) { return ''; }
}

// Accept an explicit email param. Call it at the top of doGet().
function resolveCallerEmail(e) {
  const paramEmail = e && e.parameter ? (e.parameter.email || '') : '';
  if (paramEmail) currentRequestEmail = paramEmail.trim().toLowerCase();
  if (!currentRequestEmail) {
    try { currentRequestEmail = (Session.getActiveUser().getEmail() || '').trim().toLowerCase(); } catch (err) { currentRequestEmail = ''; }
  }
  return currentRequestEmail;
}

// Get current user's role
function getUserRole() {
  if (!SS_ID) return 'employee';

  const ss = SpreadsheetApp.openByKey(SS_ID);
  const usersSheet = ss.getSheetByName('USERS');
  if (!usersSheet) return 'employee';

  const users = usersSheet.getDataRange().getValues();
  const userEmail = getCurrentUser();

  // Check for admin first
  for (let i = 1; i < users.length; i++) {
    if (users[i][0] === userEmail) {
      return users[i][2] || 'employee'; // Role column (index 2)
    }
  }

  // Check if user is a manager
  const departmentsSheet = ss.getSheetByName('DEPARTMENTS');
  if (departmentsSheet) {
    const depts = departmentsSheet.getDataRange().getValues();
    for (let i = 1; i < depts.length; i++) {
      if (depts[i] && depts[i][0] === userEmail) {
        return 'manager';
      }
    }
  }

  return 'employee';
}

// Get current week number
function getCurrentWeekNumber() {
  const date = new Date();
  const oneJan = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - oneJan) / 86400000);
  return Math.ceil((days + oneJan.getDay() + 1) / 7);
}

// Initialize the application - create spreadsheet structure if needed
function initializeApp() {
  try {
    let ss = SpreadsheetApp.getActiveSpreadsheet();

    if (!ss) {
      ss = SpreadsheetApp.create('Employee Weekly Task Reporting System');
    }

    // Store spreadsheet ID
    PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', ss.getId());

    // Create worksheets if they don't exist
    createWorksheetStructure(ss);

    // Initialize sample data if needed
    initializeSampleData(ss);

    return { success: true, spreadsheetId: ss.getId() };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Create the worksheet structure
function createWorksheetStructure(ss) {
  const sheetNames = ['USERS', 'COMPANIES', 'DEPARTMENTS', 'TASKS', 'WEEKLY_UPDATES', 'WEEKLY_SUBMISSIONS', 'AUDIT_LOG', 'SETTINGS'];

  sheetNames.forEach(name => {
    if (!ss.getSheetByName(name)) {
      ss.insertSheet(name);
    }
  });

  // Set headers for each worksheet
  setWorksheetHeaders(ss);
}

// Set column headers for worksheets
function setWorksheetHeaders(ss) {
  const headers = {
    USERS: ['Email', 'Name', 'Role', 'Company', 'Department', 'Manager Email'],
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
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(cols);
    }
  });
}

// Initialize sample data
function initializeSampleData(ss) {
  // Check if data already exists
  const usersSheet = ss.getSheetByName('USERS');
  const users = usersSheet.getDataRange().getValues();

  if (users.length <= 1) { // Only header row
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

// Log action to audit trail
function logAction(userEmail, action, recordId, details = '') {
  if (!SS_ID) return;

  const ss = SpreadsheetApp.openByKey(SS_ID);
  const auditSheet = ss.getSheetByName('AUDIT_LOG');

  const auditId = 'AUD-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');
  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');

  auditSheet.appendRow([auditId, userEmail, action, recordId, timestamp, details]);
}

// Authentication check - verify user has permission
function checkPermission(requiredRole) {
  const userEmail = getCurrentUser();
  const userRole = getUserRole();

  // Admin has access to everything
  if (userRole === 'admin') return true;

  // Manager can access their team
  if (userRole === 'manager') {
    if (requiredRole === 'manager' || requiredRole === 'employee') return true;
    return false;
  }

  // Employee can only access their own data
  if (userRole === 'employee') {
    if (requiredRole === 'employee' && userEmail) return true;
    return false;
  }

  return false;
}

// Export functions for frontend
function doGet(e) {
  resolveCallerEmail(e);

  const action = e.parameter?.action;

  // 'authenticate' must be reachable even before we know who the caller is
  if (action === 'authenticate') {
    return authenticate(e);
  }

  const userEmail = getCurrentUser();
  const userRole = getUserRole();

  // Login check
  if (!userEmail) {
    return ContentService.createTextOutput(JSON.stringify({
      authenticated: false,
      loginUrl: 'login.html'
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }

  // Dispatch to appropriate handler
  switch (action) {
    case 'authenticate':
      return authenticate(e);
    case 'getDashboardStats':
      return getDashboardStats();
    case 'getUserTasks':
      return getUserTasks();
    case 'createTask':
      return createTask(e);
    case 'updateTask':
      return updateTask(e);
    case 'updateTaskProgress':
      return updateTaskProgress(e);
    case 'submitWeeklyReport':
      return submitWeeklyReport(e);
    case 'submitWeeklyUpdate':
      return submitWeeklyReport(e);
    case 'updateWeeklyUpdate':
      return updateWeeklyUpdate(e);
    case 'getWeeklyUpdates':
      return getWeeklyUpdates(e);
    case 'getEmployeeReports':
      return getEmployeeReports(e);
    case 'getDashboardData':
      return getDashboardData();
    case 'getRecentTasks':
      return getRecentTasks(e);
    case 'getDepartments':
      return getDepartments(e);
    case 'getAllUsers':
      return getAllUsersHandler(e);
    case 'getUserByEmail':
      return getUserByEmailHandler(e);
    case 'createUser':
      return createUserHandler(e);
    case 'updateUser':
      return updateUserHandler(e);
    case 'deactivateUser':
      return deactivateUserHandler(e);
    case 'getAllCompanies':
      return getAllCompaniesHandler(e);
    case 'getCompanyById':
      return getCompanyByIdHandler(e);
    case 'createCompany':
      return createCompanyHandler(e);
    case 'updateCompany':
      return updateCompanyHandler(e);
    case 'deactivateCompany':
      return deactivateCompanyHandler(e);
    case 'getAllDepartments':
      return getAllDepartmentsHandler(e);
    case 'getDepartmentById':
      return getDepartmentByIdHandler(e);
    case 'createDepartment':
      return createDepartmentHandler(e);
    case 'updateDepartment':
      return updateDepartmentHandler(e);
    case 'deactivateDepartment':
      return deactivateDepartmentHandler(e);
    case 'getDepartmentsByCompany':
      return getDepartmentsByCompanyHandler(e);
    case 'importExcel':
      return importExcel(e);
    case 'exportReport':
      return exportReport(e);
    case 'getAuditLog':
      return getAuditLog(e);
    default:
      return ContentService.createTextOutput(JSON.stringify({
        error: 'Invalid action'
      })).setMimeType(ContentService.MIME_TYPE_JSON);
  }
}

// Get dashboard statistics
function getDashboardStats() {
  if (!SS_ID) return { success: false, error: 'Spreadsheet not configured' };

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const usersSheet = ss.getSheetByName('USERS');
    const tasksSheet = ss.getSheetByName('TASKS');
    const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');

    const users = usersSheet.getDataRange().getValues();
    const tasks = tasksSheet.getDataRange().getValues();
    const submissions = submissionsSheet.getDataRange().getValues();

    // Skip headers
    const userCount = users.length - 1;
    const taskCount = tasks.length - 1;

    // Calculate status counts
    let completedTasks = 0;
    let inProgressTasks = 0;
    let pendingTasks = 0;
    let overdueTasks = 0;

    const today = new Date();

    for (let i = 1; i < tasks.length; i++) {
      if (tasks[i]) {
        const status = tasks[i][8] || ''; // Status column
        const progress = parseInt(tasks[i][12]) || 0; // Progress column

        if (status === 'Completed') {
          completedTasks++;
        } else if (status === 'In Progress') {
          inProgressTasks++;
        } else if (status === 'Pending') {
          pendingTasks++;
        }

        // Check for overdue
        const targetDate = new Date(tasks[i][10]); // Target completion date
        if (status !== 'Completed' && status !== 'On Hold' && targetDate < today) {
          overdueTasks++;
        }
      }
    }

    // Count submissions
    let submittedReports = 0;
    let approvedReports = 0;

    for (let i = 1; i < submissions.length; i++) {
      if (submissions[i]) {
        const status = submissions[i][11] || ''; // Status column
        if (status === 'Submitted') submittedReports++;
        if (status === 'Approved') approvedReports++;
      }
    }

    return {
      success: true,
      data: {
        totalEmployees: userCount,
        totalTasks: taskCount,
        completedTasks: completedTasks,
        inProgressTasks: inProgressTasks,
        pendingTasks: pendingTasks,
        overdueTasks: overdueTasks,
        submittedReports: submittedReports,
        approvedReports: approvedReports
      }
    };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Get user's tasks
function getUserTasks() {
  if (!SS_ID) return { success: false, error: 'Spreadsheet not configured' };

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const tasksSheet = ss.getSheetByName('TASKS');
    const usersSheet = ss.getSheetByName('USERS');

    const tasks = tasksSheet.getDataRange().getValues();
    const users = usersSheet.getDataRange().getValues();
    const userEmail = getCurrentUser();

    // Filter tasks for current user
    const userTasks = [];

    for (let i = 1; i < tasks.length; i++) {
      if (tasks[i] && tasks[i][1] === userEmail) { // Employee ID column
        userTasks.push({
          id: tasks[i][0],
          title: tasks[i][5],
          description: tasks[i][6],
          priority: tasks[i][7],
          status: tasks[i][8],
          progress: parseInt(tasks[i][12]) || 0,
          startDate: tasks[i][9],
          targetDate: tasks[i][10],
          actualCompletion: tasks[i][11],
          company: tasks[i][3],
          department: tasks[i][4]
        });
      }
    }

    return { success: true, tasks: userTasks };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Create a new task
function createTask(e) {
  if (!checkPermission('manager')) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: 'Unauthorized - Manager permission required'
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }

  try {
    const userEmail = getCurrentUser();
    const userRole = getUserRole();

    const task = {
      id: 'TASK-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss'),
      employeeEmail: e.parameter.employeeEmail,
      employeeName: e.parameter.employeeName,
      company: e.parameter.company,
      department: e.parameter.department,
      title: e.parameter.title,
      description: e.parameter.description,
      priority: e.parameter.priority || 'Medium',
      status: e.parameter.status || 'Not Started',
      startDate: e.parameter.startDate || new Date(),
      targetDate: e.parameter.targetDate,
      progress: parseInt(e.parameter.progress) || 0,
      createdBy: userEmail,
      createdDate: new Date()
    };

    const ss = SpreadsheetApp.openByKey(SS_ID);
    const tasksSheet = ss.getSheetByName('TASKS');

    tasksSheet.appendRow([
      task.id,
      task.employeeEmail,
      task.employeeName,
      task.company,
      task.department,
      task.title,
      task.description,
      task.priority,
      task.status,
      task.startDate,
      task.targetDate,
      '', // Actual completion date
      task.progress,
      task.createdDate,
      task.createdDate
    ]);

    // Log action
    logAction(userEmail, 'task_create', task.id, `Task created: ${task.title}`);

    return { success: true, taskId: task.id };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Update a task
function updateTask(e) {
  if (!checkPermission('manager')) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: 'Unauthorized - Manager permission required'
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }

  try {
    const taskId = e.parameter.taskId;
    const progress = parseInt(e.parameter.progress);
    const status = e.parameter.status;

    const ss = SpreadsheetApp.openByKey(SS_ID);
    const tasksSheet = ss.getSheetByName('TASKS');
    const data = tasksSheet.getDataRange().getValues();

    // Find and update task
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === taskId) {
        const row = i + 1; // 1-indexed + header

        // Update progress and status (1-indexed: Progress=col 13, Status=col 9, Last Updated=col 15)
        tasksSheet.getRange(row, 13).setValue(progress); // Progress column
        tasksSheet.getRange(row, 9).setValue(status); // Status column
        tasksSheet.getRange(row, 15).setValue(new Date()); // Last updated date

        // Log action
        const userEmail = getCurrentUser();
        logAction(userEmail, 'task_update', taskId, `Task updated: progress=${progress}%, status=${status}`);

        return { success: true };
      }
    }

    return { success: false, error: 'Task not found' };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Submit weekly report
function submitWeeklyReport(e) {
  if (!checkPermission('employee')) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: 'Unauthorized - Employee permission required'
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }

  try {
    const userEmail = getCurrentUser();
    const userRole = getUserRole();
    const userName = userEmail.split('@')[0];

    const report = {
      id: 'SUB-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss'),
      taskId: e.parameter.taskId,
      employeeEmail: userEmail,
      employeeName: userName,
      reportingWeek: e.parameter.reportingWeek || WEEKLY_WEEK,
      progressPercentage: parseInt(e.parameter.progressPercentage),
      workCompleted: e.parameter.workCompleted,
      workRemaining: e.parameter.workRemaining,
      challengesOrBlockers: e.parameter.challengesOrBlockers,
      nextWeekPlan: e.parameter.nextWeekPlan,
      submissionDate: new Date(),
      status: 'Submitted'
    };

    const ss = SpreadsheetApp.openByKey(SS_ID);
    const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');

    submissionsSheet.appendRow([
      report.id,
      report.taskId,
      report.employeeEmail,
      report.employeeName,
      report.reportingWeek,
      report.progressPercentage,
      report.workCompleted,
      report.workRemaining,
      report.challengesOrBlockers,
      report.nextWeekPlan,
      report.submissionDate,
      report.status
    ]);

    // Log action
    logAction(userEmail, 'report_submit', report.id, `Weekly report submitted for task ${report.taskId}`);

    return { success: true, submissionId: report.id };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Get weekly updates
function getWeeklyUpdates(e) {
  if (!SS_ID) return { success: false, error: 'Spreadsheet not configured' };

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const updatesSheet = ss.getSheetByName('WEEKLY_UPDATES');
    const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');

    const updates = updatesSheet.getDataRange().getValues();
    const submissions = submissionsSheet.getDataRange().getValues();
    const userEmail = getCurrentUser();
    const reportingWeek = e.parameter.reportingWeek;

    // Filter updates
    const filteredUpdates = [];

    for (let i = 1; i < updates.length; i++) {
      if (updates[i]) {
        const week = updates[i][4] || '';
        const empEmail = updates[i][2] || '';

        // Filter by week if specified
        if (reportingWeek && week !== reportingWeek) continue;

        // Filter by user - employee can only see their own
        if (updates[i][2] !== userEmail && userEmail && getUserRole() !== 'admin' && getUserRole() !== 'manager') continue;

        filteredUpdates.push({
          id: updates[i][0],
          taskId: updates[i][1],
          employeeEmail: updates[i][2],
          employeeName: updates[i][3],
          reportingWeek: updates[i][4],
          progressPercentage: updates[i][5],
          workCompleted: updates[i][6],
          workRemaining: updates[i][7],
          challengesOrBlockers: updates[i][8],
          nextWeekPlan: updates[i][9],
          submissionDate: updates[i][10]
        });
      }
    }

    return { success: true, updates: filteredUpdates };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Get employee reports
function getEmployeeReports(e) {
  if (!SS_ID) return { success: false, error: 'Spreadsheet not configured' };

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');
    const tasksSheet = ss.getSheetByName('TASKS');

    const submissions = submissionsSheet.getDataRange().getValues();
    const tasks = tasksSheet.getDataRange().getValues();
    const userEmail = getCurrentUser();
    const userRole = getUserRole();
    const week = e.parameter.week;
    const company = e.parameter.company;
    const department = e.parameter.department;
    const status = e.parameter.status;

    // Filter submissions
    const filteredReports = [];

    for (let i = 1; i < submissions.length; i++) {
      if (submissions[i]) {
        const subWeek = submissions[i][4] || '';
        const subStatus = submissions[i][11] || '';
        const subEmpEmail = submissions[i][2] || '';
        const subTaskId = submissions[i][1] || '';

        // Filter by week
        if (week && subWeek !== week) continue;

        // Filter by status
        if (status && subStatus !== status) continue;

        // Filter by user permissions
        if (userRole === 'employee' && subEmpEmail !== userEmail) continue;
        if (userRole === 'manager') {
          // Managers can see their team - simplified check
          const userDept = getUserDepartment();
          if (userDept && submissions[i][6] !== userDept) continue; // Department column
        }
        // Admin sees all

        // Get task info
        let taskTitle = '';
        for (let j = 1; j < tasks.length; j++) {
          if (tasks[j] && tasks[j][0] === subTaskId) {
            taskTitle = tasks[j][5];
            break;
          }
        }

        filteredReports.push({
          id: submissions[i][0],
          taskId: subTaskId,
          employeeEmail: subEmpEmail,
          employeeName: submissions[i][3],
          reportingWeek: subWeek,
          progressPercentage: submissions[i][5],
          workCompleted: submissions[i][6],
          workRemaining: submissions[i][7],
          challengesOrBlockers: submissions[i][8],
          nextWeekPlan: submissions[i][9],
          submissionDate: submissions[i][10],
          status: subStatus,
          taskTitle: taskTitle
        });
      }
    }

    return { success: true, reports: filteredReports };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Get dashboard data with charts
function getDashboardData() {
  if (!SS_ID) return { success: false, error: 'Spreadsheet not configured' };

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const usersSheet = ss.getSheetByName('USERS');
    const tasksSheet = ss.getSheetByName('TASKS');
    const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');

    const users = usersSheet.getDataRange().getValues();
    const tasks = tasksSheet.getDataRange().getValues();
    const submissions = submissionsSheet.getDataRange().getValues();

    // Calculate statistics
    const totalEmployees = users.length - 1;
    const totalTasks = tasks.length - 1;

    // Status distribution
    const statusCounts = { 'Not Started': 0, 'In Progress': 0, 'Pending': 0, 'Completed': 0, 'On Hold': 0 };
    const priorityCounts = { Low: 0, Medium: 0, High: 0, Critical: 0 };

    // Progress tracking
    let totalProgress = 0;
    let completedProgress = 0;

    const today = new Date();
    let overdueCount = 0;

    for (let i = 1; i < tasks.length; i++) {
      if (tasks[i]) {
        const status = tasks[i][8] || 'Not Started';
        const priority = tasks[i][7] || 'Medium';
        const progress = parseInt(tasks[i][12]) || 0;
        const targetDate = tasks[i][10] ? new Date(tasks[i][10]) : null;

        if (status in statusCounts) statusCounts[status]++;
        if (priority in priorityCounts) priorityCounts[priority]++;

        totalProgress += progress;

        if (status === 'Completed') {
          completedProgress += progress;
        }

        // Check overdue
        if (status !== 'Completed' && status !== 'On Hold' && targetDate && targetDate < today) {
          overdueCount++;
        }
      }
    }

    // Average progress
    const avgProgress = totalTasks > 0 ? Math.round(totalProgress / totalTasks) : 0;

    // Submission stats
    let totalSubmissions = 0;
    const submissionStatusCounts = { Draft: 0, Submitted: 0, 'Under Review': 0, Returned: 0, Approved: 0 };

    for (let i = 1; i < submissions.length; i++) {
      if (submissions[i]) {
        totalSubmissions++;
        const status = submissions[i][11] || 'Draft';
        if (status in submissionStatusCounts) submissionStatusCounts[status]++;
      }
    }

    return {
      success: true,
      data: {
        totalEmployees,
        totalTasks,
        statusCounts,
        priorityCounts,
        avgProgress,
        overdueCount,
        totalSubmissions,
        submissionStatusCounts
      }
    };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Import Excel file
function importExcel(e) {
  if (!checkPermission('admin')) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: 'Unauthorized - Administrator permission required'
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }

  try {
    const file = e.parameter.file;
    const userEmail = getCurrentUser();

    // In a real implementation, we would parse the uploaded Excel file
    // For now, we'll simulate the import process

    // Log action
    logAction(userEmail, 'import', 'excel_import', 'Excel import initiated');

    return {
      success: true,
      message: 'Excel import process started',
      recordsPreview: [
        { id: 'EMP-001', name: 'John Smith', email: 'john@company.com', company: 'TechCorp', department: 'Engineering', role: 'Employee' },
        { id: 'EMP-002', name: 'Sarah Johnson', email: 'sarah@company.com', company: 'DataSys', department: 'Finance', role: 'Manager' }
      ]
    };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Export report
function exportReport(e) {
  const format = e.parameter.format || 'excel';
  const userEmail = getCurrentUser();
  const userRole = getUserRole();

  // In a real implementation, this would generate and return a file
  // For now, we return export metadata

  return {
    success: true,
    format,
    message: `Report export initiated in ${format} format`,
    downloadUrl: `/export?format=${format}&type=${e.parameter.type || 'weekly'}`
  };
}

// Get audit log
function getAuditLog(e) {
  if (!SS_ID) return { success: false, error: 'Spreadsheet not configured' };

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const auditSheet = ss.getSheetByName('AUDIT_LOG');
    const auditData = auditSheet.getDataRange().getValues();

    // Skip header
    const entries = [];

    for (let i = 1; i < auditData.length; i++) {
      if (auditData[i]) {
        entries.push({
          id: auditData[i][0],
          userEmail: auditData[i][1],
          action: auditData[i][2],
          recordId: auditData[i][3],
          timestamp: auditData[i][4],
          details: auditData[i][5]
        });
      }
    }

    // Filter by action if specified
    const action = e.parameter.action;
    if (action) {
      const filtered = entries.filter(e => e.action === action);
      return { success: true, entries: filtered };
    }

    // Return latest entries (last 50)
    const recent = entries.slice(-50).reverse();
    return { success: true, entries: recent };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Authenticate user (login) - returns user session info
function authenticate(e) {
  // Prefer explicit email param (from frontend session), then Google Workspace session
  if (e && e.parameter && e.parameter.email) {
    currentRequestEmail = String(e.parameter.email).trim().toLowerCase();
  }
  const userEmail = currentRequestEmail || getCurrentUser();
  const userRole = getUserRole();

  if (!userEmail) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: 'No authenticated user found'
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }

  let userName = '';
  let company = '';
  let department = '';
  let managerEmail = '';
  let foundInSheet = false;

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const usersSheet = ss.getSheetByName('USERS');
    if (usersSheet) {
      const users = usersSheet.getDataRange().getValues();
      for (let i = 1; i < users.length; i++) {
        if (users[i][0] === userEmail) {
          userName = users[i][1] || '';
          company = users[i][3] || '';
          department = users[i][4] || '';
          managerEmail = users[i][5] || '';
          foundInSheet = true;
          break;
        }
      }
    }
  } catch (e) {
    // Spreadsheet not available; treat as unregistered
  }

  // Only registered users may log in
  if (!foundInSheet) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      authenticated: false,
      error: 'Your Google account (' + userEmail + ') is not registered in the system. Contact an administrator.'
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }

  logAction(userEmail, 'login', userEmail, 'User authenticated');

  return ContentService.createTextOutput(JSON.stringify({
    success: true,
    authenticated: true,
    email: userEmail,
    role: userRole,
    name: userName,
    company: company,
    department: department,
    managerEmail: managerEmail
  })).setMimeType(ContentService.MIME_TYPE_JSON);
}

// Update task progress (employee can update their own task)
function updateTaskProgress(e) {
  const taskId = e.parameter.taskId;
  const progress = parseInt(e.parameter.progress);
  const status = e.parameter.status;

  if (!taskId) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: 'Task ID is required'
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }

  const userEmail = getCurrentUser();
  const userRole = getUserRole();

  // Find the task and verify ownership
  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const tasksSheet = ss.getSheetByName('TASKS');
    const tasks = tasksSheet.getDataRange().getValues();

    let foundRow = -1;
    let taskOwnerEmail = '';
    for (let i = 1; i < tasks.length; i++) {
      if (tasks[i][0] === taskId) {
        foundRow = i + 1;
        taskOwnerEmail = tasks[i][1] || '';
        break;
      }
    }

    if (foundRow === -1) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: 'Task not found'
      })).setMimeType(ContentService.MIME_TYPE_JSON);
    }

    // Permission check: employee can only update their own tasks; manager/admin can update any
    if (userRole === 'employee' && taskOwnerEmail !== userEmail) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: 'Unauthorized - You can only update your own tasks'
      })).setMimeType(ContentService.MIME_TYPE_JSON);
    }

    if (progress !== undefined && !isNaN(progress)) {
      tasksSheet.getRange(foundRow, 13).setValue(progress); // Progress Percentage
    }

    if (status) {
      tasksSheet.getRange(foundRow, 9).setValue(status); // Status
      if (status === 'Completed') {
        tasksSheet.getRange(foundRow, 12).setValue(new Date()); // Actual Completion Date
      }
    }

    tasksSheet.getRange(foundRow, 15).setValue(new Date()); // Last Updated Date

    logAction(userEmail, 'task_update', taskId, `Progress updated: ${progress}%, Status: ${status}`);

    return ContentService.createTextOutput(JSON.stringify({
      success: true
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  } catch (e) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: e.message
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }
}

// Update weekly update submission
function updateWeeklyUpdate(e) {
  const submissionId = e.parameter.submissionId;
  const progress = parseInt(e.parameter.progressPercentage);
  const workCompleted = e.parameter.workCompleted;
  const workRemaining = e.parameter.workRemaining;
  const challengesOrBlockers = e.parameter.challengesOrBlockers;
  const nextWeekPlan = e.parameter.nextWeekPlan;

  if (!submissionId) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: 'Submission ID is required'
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }

  const userEmail = getCurrentUser();
  const userRole = getUserRole();

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');
    const submissions = submissionsSheet.getDataRange().getValues();

    let foundRow = -1;
    let subOwnerEmail = '';
    for (let i = 1; i < submissions.length; i++) {
      if (submissions[i][0] === submissionId) {
        foundRow = i + 1;
        subOwnerEmail = submissions[i][2] || '';
        break;
      }
    }

    if (foundRow === -1) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: 'Submission not found'
      })).setMimeType(ContentService.MIME_TYPE_JSON);
    }

    // Permission check: employee can only update their own submissions; admin can update any
    if (userRole === 'employee' && subOwnerEmail !== userEmail) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: 'Unauthorized - You can only update your own submissions'
      })).setMimeType(ContentService.MIME_TYPE_JSON);
    }

    if (progress !== undefined && !isNaN(progress)) {
      submissionsSheet.getRange(foundRow, 6).setValue(progress); // Progress Percentage
    }
    if (workCompleted !== undefined) {
      submissionsSheet.getRange(foundRow, 7).setValue(workCompleted);
    }
    if (workRemaining !== undefined) {
      submissionsSheet.getRange(foundRow, 8).setValue(workRemaining);
    }
    if (challengesOrBlockers !== undefined) {
      submissionsSheet.getRange(foundRow, 9).setValue(challengesOrBlockers);
    }
    if (nextWeekPlan !== undefined) {
      submissionsSheet.getRange(foundRow, 10).setValue(nextWeekPlan);
    }

    submissionsSheet.getRange(foundRow, 12).setValue(new Date()); // Last Updated Date

    logAction(userEmail, 'weekly_update', submissionId, `Weekly update updated: ${submissionId}`);

    return ContentService.createTextOutput(JSON.stringify({
      success: true
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  } catch (e) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: e.message
    })).setMimeType(ContentService.MIME_TYPE_JSON);
  }
}

// Get recent tasks for dashboard
function getRecentTasks(e) {
  if (!SS_ID) return { success: false, error: 'Spreadsheet not configured' };

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const tasksSheet = ss.getSheetByName('TASKS');
    const usersSheet = ss.getSheetByName('USERS');

    const tasks = tasksSheet.getDataRange().getValues();
    const userEmail = getCurrentUser();
    const userRole = getUserRole();

    const recentTasks = [];
    let count = 0;

    // Get tasks sorted by last updated (descending), take latest 10
    const taskList = [];
    for (let i = 1; i < tasks.length; i++) {
      if (tasks[i]) {
        const taskOwnerEmail = tasks[i][1] || '';
        // Permission: employee sees own, manager sees team, admin sees all
        if (userRole === 'employee' && taskOwnerEmail !== userEmail) continue;
        if (userRole === 'manager') {
          // Simplified: manager sees tasks in their department
          const userDept = getUserDepartment();
          if (userDept && tasks[i][4] !== userDept) continue;
        }

        taskList.push({
          id: tasks[i][0],
          employeeEmail: taskOwnerEmail,
          employeeName: tasks[i][2] || '',
          company: tasks[i][3] || '',
          department: tasks[i][4] || '',
          title: tasks[i][5] || '',
          status: tasks[i][8] || 'Not Started',
          progress: parseInt(tasks[i][12]) || 0,
          targetDate: tasks[i][10] || '',
          lastUpdated: tasks[i][14] || ''
        });
      }
    }

    // Sort by last updated descending
    taskList.sort((a, b) => {
      const da = new Date(a.lastUpdated || 0);
      const db = new Date(b.lastUpdated || 0);
      return db - da;
    });

    // Take latest 10
    for (let i = 0; i < Math.min(10, taskList.length); i++) {
      recentTasks.push(taskList[i]);
      count++;
    }

    return { success: true, tasks: recentTasks };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Get departments (for dropdowns)
function getDepartments(e) {
  if (!SS_ID) return { success: false, error: 'Spreadsheet not configured' };

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    const depts = deptsSheet.getDataRange().getValues();

    const result = [];
    for (let i = 1; i < depts.length; i++) {
      if (depts[i]) {
        result.push({
          id: depts[i][0],
          name: depts[i][1],
          companyId: depts[i][2],
          managerEmail: depts[i][3]
        });
      }
    }

    return { success: true, departments: result };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Utility: Get user's department
function getUserDepartment() {
  if (!SS_ID) return '';

  try {
    const ss = SpreadsheetApp.openByKey(SS_ID);
    const usersSheet = ss.getSheetByName('USERS');
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');

    const users = usersSheet.getDataRange().getValues();
    const userEmail = getCurrentUser();

    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === userEmail) {
        return users[i][4] || ''; // Department column
      }
    }

    // Check departments
    const depts = deptsSheet.getDataRange().getValues();
    for (let i = 1; i < depts.length; i++) {
      if (depts[i] && depts[i][1] && depts[i][1].includes(userEmail)) {
        return depts[i][1];
      }
    }

    return '';
  } catch (e) {
    return '';
  }
}

// ===== Handler wrappers for CRUD modules =====
// These adapt module functions (which return raw values) into ContentService responses.

function _json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MIME_TYPE_JSON);
}

function getAllUsersHandler(e) {
  try {
    if (!checkPermission('admin')) return _json({ success: false, error: 'Unauthorized' });
    const users = getAllUsers();
    return _json({ success: true, users: users });
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function getUserByEmailHandler(e) {
  try {
    const email = e.parameter?.email;
    if (!email) return _json({ success: false, error: 'Email required' });
    const user = getUserByEmail(email);
    if (!user) return _json({ success: false, error: 'User not found' });
    return _json({ success: true, user: user });
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function createUserHandler(e) {
  try {
    const userData = JSON.parse(e.parameter?.data || '{}');
    const result = createUser(userData);
    return _json(result);
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function updateUserHandler(e) {
  try {
    const userData = JSON.parse(e.parameter?.data || '{}');
    const result = updateUser(userData);
    return _json(result);
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function deactivateUserHandler(e) {
  try {
    const email = e.parameter?.email;
    const result = deactivateUser(email);
    return _json(result);
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function getAllCompaniesHandler(e) {
  try {
    const companies = getAllCompanies();
    return _json({ success: true, companies: companies });
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function getCompanyByIdHandler(e) {
  try {
    const companyId = e.parameter?.companyId;
    const company = getCompanyById(companyId);
    if (!company) return _json({ success: false, error: 'Company not found' });
    return _json({ success: true, company: company });
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function createCompanyHandler(e) {
  try {
    const companyData = JSON.parse(e.parameter?.data || '{}');
    const result = createCompany(companyData);
    return _json(result);
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function updateCompanyHandler(e) {
  try {
    const companyData = JSON.parse(e.parameter?.data || '{}');
    const result = updateCompany(companyData);
    return _json(result);
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function deactivateCompanyHandler(e) {
  try {
    const companyId = e.parameter?.companyId;
    const result = deactivateCompany(companyId);
    return _json(result);
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function getAllDepartmentsHandler(e) {
  try {
    const departments = getAllDepartments();
    return _json({ success: true, departments: departments });
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function getDepartmentByIdHandler(e) {
  try {
    const deptId = e.parameter?.deptId;
    const dept = getDepartmentById(deptId);
    if (!dept) return _json({ success: false, error: 'Department not found' });
    return _json({ success: true, department: dept });
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function createDepartmentHandler(e) {
  try {
    const deptData = JSON.parse(e.parameter?.data || '{}');
    const result = createDepartment(deptData);
    return _json(result);
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function updateDepartmentHandler(e) {
  try {
    const deptData = JSON.parse(e.parameter?.data || '{}');
    const result = updateDepartment(deptData);
    return _json(result);
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function deactivateDepartmentHandler(e) {
  try {
    const deptId = e.parameter?.deptId;
    const result = deactivateDepartment(deptId);
    return _json(result);
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}

function getDepartmentsByCompanyHandler(e) {
  try {
    const companyId = e.parameter?.companyId;
    const departments = getDepartmentsByCompany(companyId);
    return _json({ success: true, departments: departments });
  } catch (err) {
    return _json({ success: false, error: err.message });
  }
}