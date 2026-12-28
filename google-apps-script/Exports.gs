/**
 * Exports module - Report generation and Excel/PDF export functionality
 * Handles generating reports in various formats
 */

 /**
  * Generate a report based on the specified type and filters
  * @param {Object} options - Report options
  * @param {string} options.type - Report type ('individual', 'team', 'company', 'pending', 'overdue', 'completed')
  * @param {Object} options.filters - Filter options {week, company, department, employee, status, priority}
  * @param {string} options.format - Output format ('excel', 'pdf')
  * @returns {Object} Report generation result with data or download URL
  */
 function generateReport(options) {
   const userRole = getUserRole();
   const userEmail = getCurrentUserEmail();
   const ssId = getSpreadsheetId();

   if (!ssId) {
     return { success: false, error: 'Spreadsheet not configured' };
   }

   try {
     const ss = SpreadsheetApp.openByKey(ssId);
     const tasksSheet = ss.getSheetByName('TASKS');
     const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');
     const usersSheet = ss.getSheetByName('USERS');

     const tasks = tasksSheet.getDataRange().getValues();
     const submissions = submissionsSheet.getDataRange().getValues();
     const users = usersSheet.getDataRange().getValues();

     // Apply role-based filtering
     const filteredTasks = applyTaskFilters(tasks, options.filters, userRole, userEmail);
     const filteredSubmissions = applySubmissionFilters(submissions, options.filters, userRole, userEmail);
     const filteredUsers = applyUserFilters(users, options.filters, userRole, userEmail);

     const reportType = options.type || 'weekly';
     const format = options.format || 'excel';

     switch (reportType) {
       case 'individual':
         return generateIndividualReport(filteredUsers, filteredTasks, filteredSubmissions, format);
       case 'team':
         return generateTeamReport(filteredUsers, filteredTasks, filteredSubmissions, format);
       case 'company':
         return generateCompanyReport(filteredTasks, filteredSubmissions, format);
       case 'pending':
         return generatePendingReport(filteredTasks, format);
       case 'overdue':
         return generateOverdueReport(filteredTasks, format);
       case 'completed':
         return generateCompletedReport(filteredTasks, filteredSubmissions, format);
       default:
         return generateWeeklyReport(filteredUsers, filteredTasks, filteredSubmissions, format);
     }
   } catch (e) {
     Logger.log('Error generating report: ' + e.message);
     return { success: false, error: e.message };
   }
 }

 /**
  * Apply task filters based on role and options
  * @param {Array} tasks - Raw tasks from spreadsheet
  * @param {Object} filters - Filter options
  * @param {string} userRole - Current user role
  * @param {string} userEmail - Current user email
  * @returns {Array} Filtered tasks
  */
 function applyTaskFilters(tasks, filters, userRole, userEmail) {
   let result = [];

   for (let i = 1; i < tasks.length; i++) { // Skip header
     if (!tasks[i]) continue;

     const task = {
       id: tasks[i][0],
       employeeEmail: tasks[i][1],
       employeeName: tasks[i][2],
       company: tasks[i][3],
       department: tasks[i][4],
       title: tasks[i][5],
       description: tasks[i][6],
       priority: tasks[i][7],
       status: tasks[i][8],
       startDate: tasks[i][9],
       targetDate: tasks[i][10],
       progress: parseInt(tasks[i][12]) || 0
     };

     // Filter by week (if specified)
     if (filters.week) {
       // Weekly filter would need to match against weekly updates
       // For tasks, we skip week filtering or handle differently
     }

     // Filter by company
     if (filters.company && task.company !== filters.company) {
       continue;
     }

     // Filter by department
     if (filters.department && task.department !== filters.department) {
       continue;
     }

     // Filter by employee
     if (filters.employee) {
       if (userRole === 'employee' && task.employeeEmail !== userEmail) {
         continue;
       }
       if (userRole === 'manager') {
         // Check if employee is in manager's team
         if (!isEmployeeInTeam(task.employeeEmail, userEmail)) {
           continue;
         }
       }
     }

     // Filter by status
     if (filters.status && task.status !== filters.status) {
       continue;
     }

     // Filter by priority
     if (filters.priority && task.priority !== filters.priority) {
       continue;
     }

     result.push(task);
   }

   return result;
 }

 /**
  * Apply submission filters based on role and options
  * @param {Array} submissions - Raw submissions from spreadsheet
  * @param {Object} filters - Filter options
  * @param {string} userRole - Current user role
  * @param {string} userEmail - Current user email
  * @returns {Array} Filtered submissions
  */
 function applySubmissionFilters(submissions, filters, userRole, userEmail) {
   let result = [];

   for (let i = 1; i < submissions.length; i++) { // Skip header
     if (!submissions[i]) continue;

     const submission = {
       id: submissions[i][0],
       taskId: submissions[i][1],
       employeeEmail: submissions[i][2],
       employeeName: submissions[i][3],
       reportingWeek: submissions[i][4],
       progressPercentage: parseInt(submissions[i][5]) || 0,
       workCompleted: submissions[i][6] || '',
       workRemaining: submissions[i][7] || '',
       challengesOrBlockers: submissions[i][8] || '',
       nextWeekPlan: submissions[i][9] || '',
       submissionDate: submissions[i][10],
       status: submissions[i][11] || 'Submitted'
     };

     // Filter by week
     if (filters.week && submission.reportingWeek !== filters.week) {
       continue;
     }

     // Filter by status
     if (filters.status && submission.status !== filters.status) {
       continue;
     }

     // Filter by employee (permissions apply)
     if (filters.employee) {
       if (userRole === 'employee' && submission.employeeEmail !== userEmail) {
         continue;
       }
       if (userRole === 'manager') {
         if (!isEmployeeInTeam(submission.employeeEmail, userEmail)) {
           continue;
         }
       }
     }

     // Filter by task ID
     if (filters.taskId && submission.taskId !== filters.taskId) {
       continue;
     }

     result.push(submission);
   }

   return result;
 }

 /**
  * Check if an employee is in the current user's team
  * @param {string} employeeEmail - The employee's email
  * @param {string} userEmail - The current user's email
  * @returns {boolean} True if employee is in user's team
  */
 function isEmployeeInTeam(employeeEmail, userEmail) {
  const ssId = getSpreadsheetId();
  if (!ssId) return false;

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');

    const users = usersSheet.getDataRange().getValues();
    const depts = deptsSheet ? deptsSheet.getDataRange().getValues() : [];

    // Find employee's department and manager
    let empDept = '';
    let empManager = '';

    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === employeeEmail) {
        empDept = users[i][4] || ''; // Department
        empManager = users[i][5] || ''; // Manager Email
        break;
      }
    }

    // Find user's department and manager
    let userDept = '';
    let userManager = '';

    for (let i = 1; i < users.length; i++) {
      if (users[i][0] === userEmail) {
        userDept = users[i][4] || ''; // Department
        userManager = users[i][5] || ''; // Manager Email
        break;
      }
    }

    // Same department
    if (empDept && userDept && empDept === userDept) {
      return true;
    }

    // Same manager (direct report)
    if (empManager === userManager) {
      return true;
    }

    // Check if employee is under user's departments
    for (let i = 1; i < depts.length; i++) {
      if (depts[i] && depts[i][0] === userEmail) {
        // depts[i][1] is department name, depts[i][2] is company ID
        // We need to check if employee's department matches any of user's departments
      }
    }

    return false;
  } catch (e) {
    return false;
  }
 }

 /**
  * Generate individual employee report
  * @param {Array} users - Filtered users
  * @param {Array} tasks - Filtered tasks
  * @param {Array} submissions - Filtered submissions
  * @param {string} format - Output format
  * @returns {Object} Report result
  */
 function generateIndividualReport(users, tasks, submissions, format) {
   if (users.length === 0) {
     return { success: false, error: 'No users found matching criteria' };
   }

   const user = users[0]; // First (and likely only) user
   const userTasks = tasks.filter(t => t.employeeEmail === user.email);
   const userSubmissions = submissions.filter(s => s.employeeEmail === user.email);

   // Calculate statistics
   const totalTasks = userTasks.length;
   const completedTasks = userTasks.filter(t => t.status === 'Completed').length;
   const inProgressTasks = userTasks.filter(t => t.status === 'In Progress').length;
   const pendingTasks = userTasks.filter(t => t.status === 'Pending').length;

   // Calculate progress percentage
   const overallProgress = totalTasks > 0
     ? Math.round((completedTasks / totalTasks) * 100)
     : 0;

   // Recent submissions
   const recentSubmissions = userSubmissions
     .sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate))
     .slice(0, 5);

   const reportData = {
     employee: {
       email: user.email,
       name: user.name,
       role: user.role,
       company: user.company,
       department: user.department
     },
     statistics: {
       totalTasks,
       completedTasks,
       inProgressTasks,
       pendingTasks,
       overallProgress
     },
     recentSubmissions,
     taskDetails: userTasks.map(t => ({
       id: t.id,
       title: t.title,
       description: t.description,
       priority: t.priority,
       status: t.status,
       progress: t.progress,
       targetDate: t.targetDate
     }))
   };

   if (format === 'excel') {
     return {
       success: true,
       type: 'individual',
       format: 'excel',
       data: reportData,
       message: 'Individual report generated successfully for Excel export'
     };
   } else {
     return {
       success: true,
       type: 'individual',
       format: 'pdf',
       data: reportData,
       message: 'Individual report generated successfully for PDF export'
     };
   }
 }

 /**
  * Generate team report
  * @param {Array} users - Filtered users
  * @param {Array} tasks - Filtered tasks
  * @param {Array} submissions - Filtered submissions
  * @param {string} format - Output format
  * @returns {Object} Report result
  */
 function generateTeamReport(users, tasks, submissions, format) {
   // Group tasks by manager/department
   const teamMembers = users.filter(u => u.role === 'employee');

   const teamStats = {
     totalEmployees: teamMembers.length,
     totalTasks: tasks.length,
     completedTasks: tasks.filter(t => t.status === 'Completed').length,
     inProgressTasks: tasks.filter(t => t.status === 'In Progress').length,
     pendingTasks: tasks.filter(t => t.status === 'Pending').length,
     overallProgress: tasks.length > 0
       ? Math.round((tasks.filter(t => t.status === 'Completed').length / tasks.length) * 100)
       : 0
   };

   // Employee-wise progress
   const employeeProgress = teamMembers.map(member => {
     const memberTasks = tasks.filter(t => t.employeeEmail === member.email);
     const completed = memberTasks.filter(t => t.status === 'Completed').length;
     const total = memberTasks.length;
     const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

     // Get recent submissions
     const memberSubmissions = submissions.filter(s => s.employeeEmail === member.email);

     return {
       employee: {
         email: member.email,
         name: member.name,
         department: member.department
       },
       statistics: {
         totalTasks: total,
         completed: completed,
         progress: progress
       },
       recentSubmissions: memberSubmissions.length
     };
   });

   const reportData = {
     reportType: 'team',
     teamInfo: {
       managerEmail: userRole === 'manager' ? userEmail : '',
       department: users.length > 0 ? users[0].department : ''
     },
     statistics: teamStats,
     employeeProgress,
     totalEmployees: teamMembers.length
   };

   if (format === 'excel') {
     return {
       success: true,
       type: 'team',
       format: 'excel',
       data: reportData,
       message: 'Team report generated successfully for Excel export'
     };
   } else {
     return {
       success: true,
       type: 'team',
       format: 'pdf',
       data: reportData,
       message: 'Team report generated successfully for PDF export'
     };
   }
 }

 /**
  * Generate company-wide report
  * @param {Array} tasks - Filtered tasks
  * @param {Array} submissions - Filtered submissions
  * @param {string} format - Output format
  * @returns {Object} Report result
  */
 function generateCompanyReport(tasks, submissions, format) {
   const totalTasks = tasks.length;
   const totalSubmissions = submissions.length;

   const statusCounts = { Completed: 0, 'In Progress': 0, Pending: 0, 'On Hold': 0, 'Not Started': 0 };
   for (const task of tasks) {
     const status = task.status;
     if (status in statusCounts) {
       statusCounts[status]++;
     }
   }

   const submissionStatusCounts = { Draft: 0, Submitted: 0, 'Under Review': 0, Returned: 0, Approved: 0 };
   for (const submission of submissions) {
     const status = submission.status || 'Draft';
     if (status in submissionStatusCounts) {
       submissionStatusCounts[status]++;
     }
   }

   const reportData = {
     reportType: 'company',
     statistics: {
       totalTasks,
       totalSubmissions,
       ...statusCounts,
       ...submissionStatusCounts
     },
     taskDistributionByStatus: statusCounts,
     submissionDistributionByStatus: submissionStatusCounts
   };

   if (format === 'excel') {
     return {
       success: true,
       type: 'company',
       format: 'excel',
       data: reportData,
       message: 'Company-wide report generated successfully for Excel export'
     };
   } else {
     return {
       success: true,
       type: 'company',
       format: 'pdf',
       data: reportData,
       message: 'Company-wide report generated successfully for PDF export'
     };
   }
 }

 /**
  * Generate pending tasks report
  * @param {Array} tasks - Filtered tasks
  * @param {string} format - Output format
  * @returns {Object} Report result
  */
 function generatePendingReport(tasks, format) {
   const pendingTasks = tasks.filter(t => t.status === 'Pending' || t.status === 'In Progress');

   const reportData = {
     reportType: 'pending',
     statistics: {
       totalTasks: tasks.length,
       pendingTasks: pendingTasks.length,
       completedTasks: tasks.filter(t => t.status === 'Completed').length
     },
     pendingTasks: pendingTasks.map(t => ({
       id: t.id,
       title: t.title,
       employeeEmail: t.employeeEmail,
       employeeName: t.employeeName,
       priority: t.priority,
       targetDate: t.targetDate,
       progress: t.progress
     }))
   };

   if (format === 'excel') {
     return {
       success: true,
       type: 'pending',
       format: 'excel',
       data: reportData,
       message: 'Pending tasks report generated successfully for Excel export'
     };
   } else {
     return {
       success: true,
       type: 'pending',
       format: 'pdf',
       data: reportData,
       message: 'Pending tasks report generated successfully for PDF export'
     };
   }
 }

 /**
  * Generate overdue tasks report
  * @param {Array} tasks - Filtered tasks
  * @param {string} format - Output format
  * @returns {Object} Report result
  */
 function generateOverdueReport(tasks, format) {
   const today = new Date();
   today.setHours(0, 0, 0, 0);

   const overdueTasks = tasks.filter(t => {
     if (t.status === 'Completed' || t.status === 'On Hold') return false;
     if (!t.targetDate) return false;
     const targetDate = new Date(t.targetDate);
     targetDate.setHours(0, 0, 0, 0);
     return targetDate < today;
   });

   const reportData = {
     reportType: 'overdue',
     statistics: {
       totalTasks: tasks.length,
       overdueTasks: overdueTasks.length
     },
     overdueTasks: overdueTasks.map(t => ({
       id: t.id,
       title: t.title,
       employeeEmail: t.employeeEmail,
       employeeName: t.employeeName,
       priority: t.priority,
       targetDate: t.targetDate,
       progress: t.progress
     }))
   };

   if (format === 'excel') {
     return {
       success: true,
       type: 'overdue',
       format: 'excel',
       data: reportData,
       message: 'Overdue tasks report generated successfully for Excel export'
     };
   } else {
     return {
       success: true,
       type: 'overdue',
       format: 'pdf',
       data: reportData,
       message: 'Overdue tasks report generated successfully for PDF export'
     };
   }
 }

 /**
  * Generate completed tasks report
  * @param {Array} tasks - Filtered tasks
  * @param {Array} submissions - Filtered submissions
  * @param {string} format - Output format
  * @returns {Object} Report result
  */
 function generateCompletedReport(tasks, submissions, format) {
   const completedTasks = tasks.filter(t => t.status === 'Completed');

   const reportData = {
     reportType: 'completed',
     statistics: {
       totalTasks: tasks.length,
       completedTasks: completedTasks.length,
       completionRate: tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0
     },
     completedTasks: completedTasks.map(t => ({
       id: t.id,
       title: t.title,
       employeeEmail: t.employeeEmail,
       employeeName: t.employeeName,
       priority: t.priority,
       progress: t.progress,
       completedDate: t.actualCompletionDate
     }))
   };

   if (format === 'excel') {
     return {
       success: true,
       type: 'completed',
       format: 'excel',
       data: reportData,
       message: 'Completed tasks report generated successfully for Excel export'
     };
   } else {
     return {
       success: true,
       type: 'completed',
       format: 'pdf',
       data: reportData,
       message: 'Completed tasks report generated successfully for PDF export'
     };
   }
 }