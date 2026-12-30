/**
 * Dashboard module - Dashboard statistics and charts data
 * Provides dashboard data for frontend visualization
 */

/**
 * Get dashboard statistics for all roles
 * @returns {Object} Dashboard statistics data with frontend-compatible field names
 */
function getDashboardStats() {
  const ssId = getSpreadsheetId();
  if (!ssId) {
    return {
      success: false,
      error: 'Spreadsheet not configured'
    };
  }

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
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
    const statusCounts = { 'Not Started': 0, 'In Progress': 0, 'Pending': 0, 'Completed': 0, 'On Hold': 0 };
    const priorityCounts = { Low: 0, Medium: 0, High: 0, Critical: 0 };

    let totalProgress = 0;
    let completedCount = 0;
    let inProgressCount = 0;
    let pendingCount = 0;
    let overdueCount = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 1; i < tasks.length; i++) {
      if (tasks[i]) {
        const status = tasks[i][8] || 'Not Started';
        const priority = tasks[i][7] || 'Medium';
        const progress = parseInt(tasks[i][12]) || 0;
        const targetDate = tasks[i][10] ? new Date(tasks[i][10]) : null;

        // Normalize status
        const normalizedStatus = normalizeTaskStatus(status);
        if (normalizedStatus in statusCounts) {
          statusCounts[normalizedStatus]++;
        }

        if (priority in priorityCounts) {
          priorityCounts[priority]++;
        }

        totalProgress += progress;

        if (normalizedStatus === 'Completed') {
          completedCount++;
        }

        if (normalizedStatus === 'In Progress') {
          inProgressCount++;
        }

        if (normalizedStatus === 'Pending') {
          pendingCount++;
        }

        // Check overdue (not completed, target date passed)
        if (normalizedStatus !== 'Completed' && normalizedStatus !== 'On Hold' && targetDate) {
          const targetStart = new Date(targetDate);
          targetStart.setHours(0, 0, 0, 0);
          if (targetStart < today) {
            overdueCount++;
          }
        }
      }
    }

    // Average progress
    const avgProgress = taskCount > 0 ? Math.round(totalProgress / taskCount) : 0;

    // Count submissions
    let totalSubmissions = 0;
    const submissionStatusCounts = { Draft: 0, Submitted: 0, 'Under Review': 0, Returned: 0, Approved: 0 };

    for (let i = 1; i < submissions.length; i++) {
      if (submissions[i]) {
        totalSubmissions++;
        const status = submissions[i][11] || 'Draft';
        if (status in submissionStatusCounts) {
          submissionStatusCounts[status]++;
        }
      }
    }

    // Employee count by role
    const employeeCounts = getEmployeeCountByRole();

    // Company and department distribution for charts
    const companyDistribution = getCompanyTaskDistribution(tasks);
    const teamStatus = getTeamTaskStatus(tasks);

    // Calculate current week updates for employee role
    let currentWeekUpdates = 0;
    if (taskCount > 0) {
      for (let i = 1; i < tasks.length; i++) {
        if (tasks[i] && tasks[i][8] && tasks[i][8] !== 'Completed' && tasks[i][8] !== 'On Hold') {
          currentWeekUpdates++;
        }
      }
    }

    return {
      success: true,
      data: {
        total_tasks: taskCount,
        completed_tasks: completedCount,
        in_progress_tasks: inProgressCount,
        pending_tasks: pendingCount,
        overdue_tasks: overdueCount,
        total_employees: userCount,
        total_companies: 0,
        total_departments: 0,
        current_week_updates: currentWeekUpdates,
        team_members: userCount,
        weekly_submissions: totalSubmissions,
        task_status: statusCounts,
        team_status: teamStatus,
        company_distribution: companyDistribution,
        weekly_submissions_data: getWeeklySubmissionTrend(submissions)
      }
    };
  } catch (e) {
    Logger.log('Error getting dashboard stats: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Get company-wise task distribution
 * @param {Array} tasks - Tasks data array
 * @returns {Object} Distribution by company
 */
function getCompanyTaskDistribution(tasks) {
  const companyTaskMap = {};

  for (let i = 1; i < tasks.length; i++) {
    if (tasks[i]) {
      const company = tasks[i][3] || 'Unknown';
      if (!companyTaskMap[company]) {
        companyTaskMap[company] = 0;
      }
      companyTaskMap[company]++;
    }
  }

  return companyTaskMap;
}

/**
 * Get team task status distribution
 * @param {Array} tasks - Tasks data array
 * @returns {Object} Status counts for team chart
 */
function getTeamTaskStatus(tasks) {
  const statusCounts = { 'Not Started': 0, 'In Progress': 0, 'Pending': 0, 'Completed': 0, 'On Hold': 0 };

  for (let i = 1; i < tasks.length; i++) {
    if (tasks[i]) {
      const status = normalizeTaskStatus(tasks[i][8]);
      if (status in statusCounts) {
        statusCounts[status]++;
      }
    }
  }

  return statusCounts;
}

/**
 * Get weekly submission trend data
 * @param {Array} submissions - Submissions data array
 * @returns {Object} Weekly submission data for chart
 */
function getWeeklySubmissionTrend(submissions) {
  const weekCounts = {};

  for (let i = 1; i < submissions.length; i++) {
    if (submissions[i]) {
      const week = submissions[i][4] || 'Unknown';
      weekCounts[week] = (weekCounts[week] || 0) + 1;
    }
  }

  // Sort by week and return ordered data
  const sortedWeeks = Object.keys(weekCounts).sort();
  return {
    labels: sortedWeeks,
    data: sortedWeeks.map(w => weekCounts[w])
  };
}