/**
 * Weekly Reports module - Weekly update submission and management
 * Handles weekly report submissions, reviews, and history
 */

 // Cache for weekly updates
 let weeklyUpdatesCache = null;

/**
 * Get all weekly updates from the spreadsheet
 * @returns {Array} Array of weekly update objects
 */
function getAllWeeklyUpdates() {
  const ssId = getSpreadsheetId();
  if (!ssId) return [];

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const updatesSheet = ss.getSheetByName('WEEKLY_UPDATES');
    const updates = updatesSheet.getDataRange().getValues();

    const result = [];
    for (let i = 1; i < updates.length; i++) { // Skip header
      result.push({
        id: updates[i][0],
        taskId: updates[i][1],
        employeeEmail: updates[i][2],
        employeeName: updates[i][3],
        reportingWeek: updates[i][4],
        progressPercentage: parseInt(updates[i][5]) || 0,
        workCompleted: updates[i][6] || '',
        workRemaining: updates[i][7] || '',
        challengesOrBlockers: updates[i][8] || '',
        nextWeekPlan: updates[i][9] || '',
        submissionDate: updates[i][10],
        status: updates[i][11] || 'Submitted'
      });
    }
    return result;
  } catch (e) {
    Logger.log('Error getting all weekly updates: ' + e.message);
    return [];
  }
}

/**
 * Get weekly updates for a specific task
 * @param {string} taskId - The task ID
 * @returns {Array} Array of weekly updates for the task
 */
function getWeeklyUpdatesByTask(taskId) {
  const allUpdates = getAllWeeklyUpdates();
  return allUpdates.filter(update => update.taskId === taskId);
}

/**
 * Get weekly updates for an employee
 * @param {string} employeeEmail - The employee's email
 * @returns {Array} Array of weekly updates for the employee
 */
function getWeeklyUpdatesByEmployee(employeeEmail) {
  const allUpdates = getAllWeeklyUpdates();
  return allUpdates.filter(update => update.employeeEmail === employeeEmail);
}

/**
 * Get weekly updates by reporting week
 * @param {string} week - The reporting week (e.g., '2024-W1')
 * @returns {Array} Array of weekly updates for the given week
 */
function getWeeklyUpdatesByWeek(week) {
  const allUpdates = getAllWeeklyUpdates();
  return allUpdates.filter(update => update.reportingWeek === week);
}

/**
 * Submit a new weekly report
 * @param {Object} reportData - Report data {taskId, progressPercentage, workCompleted, workRemaining, challengesOrBlockers, nextWeekPlan, reportingWeek}
 * @returns {Object} Result with success status and submission ID
 */
function submitWeeklyReport(reportData) {
  if (!checkPermission('employee')) {
    return { success: false, error: 'Unauthorized - Employee permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');

    // Get current user info
    const userEmail = getCurrentUserEmail();
    const userName = userEmail.split('@')[0];
    const userRole = getUserRole();

    // Generate unique submission ID
    const submissionId = 'SUB-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');
    const reportingWeek = reportData.reportingWeek || getCurrentWeekNumber();

    // Create the submission record
    const submission = {
      id: submissionId,
      taskId: reportData.taskId,
      employeeEmail: userEmail,
      employeeName: userName,
      reportingWeek: reportingWeek,
      progressPercentage: reportData.progressPercentage || 0,
      workCompleted: reportData.workCompleted || '',
      workRemaining: reportData.workRemaining || '',
      challengesOrBlockers: reportData.challengesOrBlockers || '',
      nextWeekPlan: reportData.nextWeekPlan || '',
      submissionDate: new Date(),
      status: 'Submitted'
    };

    // Add to spreadsheet
    submissionsSheet.appendRow([
      submission.id,
      submission.taskId,
      submission.employeeEmail,
      submission.employeeName,
      submission.reportingWeek,
      submission.progressPercentage,
      submission.workCompleted,
      submission.workRemaining,
      submission.challengesOrBlockers,
      submission.nextWeekPlan,
      submission.submissionDate,
      submission.status
    ]);

    // Log action
    logAction(userEmail, 'report_submit', submissionId, `Weekly report submitted for task ${submission.taskId}`);

    return {
      success: true,
      submissionId: submission.id,
      reportingWeek: submission.reportingWeek
    };
  } catch (e) {
    Logger.log('Error submitting weekly report: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Get weekly submissions filtered by various criteria
 * @param {Object} filters - Filter options {week, status, employeeEmail, taskId}
 * @returns {Array} Array of filtered weekly submissions
 */
function getWeeklySubmissions(filters = {}) {
  const ssId = getSpreadsheetId();
  if (!ssId) return [];

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');
    const submissions = submissionsSheet.getDataRange().getValues();
    const userEmail = getCurrentUserEmail();
    const userRole = getUserRole();

    // Filter submissions
    const filtered = [];

    for (let i = 1; i < submissions.length; i++) { // Skip header
      const sub = submissions[i];

      // Apply filters
      let include = true;

      // Filter by week
      if (filters.week && sub[4] !== filters.week) {
        include = false;
      }

      // Filter by status
      if (filters.status && sub[11] !== filters.status) {
        include = false;
      }

      // Filter by employee (permissions apply)
      if (filters.employeeEmail) {
        if (userRole === 'employee' && sub[2] !== userEmail) {
          include = false;
        }
        if (userRole === 'manager' && sub[2] !== filters.employeeEmail && !isManagerOfEmployee(sub[2], userEmail)) {
          include = false;
        }
      }

      // Filter by task ID
      if (filters.taskId && sub[1] !== filters.taskId) {
        include = false;
      }

      if (include) {
        filtered.push({
          id: sub[0],
          taskId: sub[1],
          employeeEmail: sub[2],
          employeeName: sub[3],
          reportingWeek: sub[4],
          progressPercentage: parseInt(sub[5]) || 0,
          workCompleted: sub[6] || '',
          workRemaining: sub[7] || '',
          challengesOrBlockers: sub[8] || '',
          nextWeekPlan: sub[9] || '',
          submissionDate: sub[10],
          status: sub[11] || 'Submitted'
        });
      }
    }

    return filtered;
  } catch (e) {
    Logger.log('Error getting weekly submissions: ' + e.message);
    return [];
  }
}

/**
 * Check if current user is manager of a specific employee
 * @param {string} employeeEmail - The employee's email
 * @param {string} managerEmail - The potential manager's email
 * @returns {boolean} True if manager manages the employee
 */
function isManagerOfEmployee(employeeEmail, managerEmail) {
  const ssId = getSpreadsheetId();
  if (!ssId) return false;

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const users = usersSheet.getDataRange().getValues();

    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === employeeEmail) {
        return users[i][5] === managerEmail; // Manager Email column
      }
    }
    return false;
  } catch (e) {
    return false;
  }
}

/**
 * Review and approve a weekly submission
 * @param {Object} reviewData - Review data {submissionId, action, comments}
 * @returns {Object} Result with success status
 */
function reviewSubmission(reviewData) {
  if (!checkPermission('manager')) {
    return { success: false, error: 'Unauthorized - Manager permission required' };
  }

  try {
    const submissionId = reviewData.submissionId;
    const action = reviewData.action; // 'approve', 'return', 'reject'
    const comments = reviewData.comments || '';

    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');
    const submissions = submissionsSheet.getDataRange().getValues();

    // Find the submission row
    let foundRow = -1;
    for (let i = 1; i < submissions.length; i++) {
      if (submissions[i][0] === submissionId) {
        foundRow = i + 1; // 1-indexed + header
        break;
      }
    }

    if (foundRow === -1) {
      return { success: false, error: 'Submission not found' };
    }

    // Update submission status
    const row = foundRow;
    const statusMap = {
      'approve': 'Approved',
      'return': 'Returned',
      'reject': 'Returned'
    };

    const newStatus = statusMap[action] || 'Returned';
    submissionsSheet.getRange(row, 12).setValue(newStatus); // Status column

    if (comments) {
      // We could add comments to a separate column or log
      // For now, just log the action
    }

    // Log action
    const userEmail = getCurrentUserEmail();
    logAction(userEmail, 'report_' + action, submissionId, `Report ${action}: ${submissionId} - Comments: ${comments}`);

    return { success: true, newStatus };
  } catch (e) {
    Logger.log('Error reviewing submission: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Get submission status counts
 * @returns {Object} Count of submissions by status
 */
function getSubmissionStatusCounts() {
  const allSubmissions = getAllWeeklyUpdates(); // Using updates as proxy, or we need submissions

  // Actually, let's get from submissions sheet
  const ssId = getSpreadsheetId();
  if (!ssId) return {};

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');
    const submissions = submissionsSheet.getDataRange().getValues();

    const counts = { Draft: 0, Submitted: 0, 'Under Review': 0, Returned: 0, Approved: 0 };

    for (let i = 1; i < submissions.length; i++) {
      if (submissions[i]) {
        const status = submissions[i][11] || 'Draft';
        if (status in counts) {
          counts[status]++;
        }
      }
    }

    return counts;
  } catch (e) {
    Logger.log('Error getting submission status counts: ' + e.message);
    return {};
  }
}