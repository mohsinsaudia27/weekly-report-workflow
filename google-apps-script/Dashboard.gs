/**
 * Dashboard module - Dashboard statistics and charts data
 * Provides dashboard data for frontend visualization
 */

 /**
  * Get dashboard statistics for all roles
  * @returns {Object} Dashboard statistics data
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
     let completedProgress = 0;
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
           completedProgress += progress;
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

     return {
       success: true,
       data: {
         totalEmployees: userCount,
         totalTasks: taskCount,
         statusCounts,
         priorityCounts,
         avgProgress,
         overdueCount,
         inProgressCount,
         pendingCount,
         completedProgress,
         totalSubmissions,
         submissionStatusCounts,
         employeeCounts
       }
     };
   } catch (e) {
     Logger.log('Error getting dashboard stats: ' + e.message);
     return { success: false, error: e.message };
   }
 }

 /**
  * Normalize task status to consistent values
  * @param {string} status - The raw status value
  * @returns {string} Normalized status
  */
 function normalizeTaskStatus(status) {
   const lower = (status || '').toString().toLowerCase();
   if (lower.includes('completed')) return 'Completed';
   if (lower.includes('in progress') || lower.includes('progress')) return 'In Progress';
   if (lower.includes('pending')) return 'Pending';
   if (lower.includes('on hold')) return 'On Hold';
   return 'Not Started';
 }

 /**
  * Get department-wise task distribution
  * @returns {Array} Array of {department, taskCount, completed, inProgress, pending}
  */
 function getDepartmentTaskDistribution() {
   const ssId = getSpreadsheetId();
   if (!ssId) return [];

   try {
     const ss = SpreadsheetApp.openByKey(ssId);
     const tasksSheet = ss.getSheetByName('TASKS');
     const deptsSheet = ss.getSheetByName('DEPARTMENTS');

     const tasks = tasksSheet.getDataRange().getValues();
     const depts = deptsSheet.getDataRange().getValues();

     // Build department lookup from tasks
     const deptTaskMap = {};

     for (let i = 1; i < tasks.length; i++) {
       if (tasks[i]) {
         const deptName = tasks[i][4] || 'Unassigned';
         if (!deptTaskMap[deptName]) {
           deptTaskMap[deptName] = { taskCount: 0, completed: 0, inProgress: 0, pending: 0 };
         }
         deptTaskMap[deptName].taskCount++;

         const status = normalizeTaskStatus(tasks[i][8]);
         if (status === 'Completed') {
           deptTaskMap[deptName].completed++;
         } else if (status === 'In Progress') {
           deptTaskMap[deptName].inProgress++;
         } else if (status === 'Pending') {
           deptTaskMap[deptName].pending++;
         }
       }
     }

     // Also include departments from the DEPARTMENTS sheet
     const result = [];
     for (let i = 1; i < depts.length; i++) {
       if (depts[i] && depts[i][1]) {
         const deptName = depts[i][1];
         const deptData = deptTaskMap[deptName] || { taskCount: 0, completed: 0, inProgress: 0, pending: 0 };

         // Add company name
         const companyId = depts[i][2];
         let companyName = '';
         for (let j = 1; j < tasks.length; j++) { // Using tasks as proxy, or better to use companies sheet
           // Actually let's just include what we have
         }

         result.push({
           department: deptName,
           companyId: depts[i][2],
           taskCount: deptData.taskCount,
           completed: deptData.completed,
           inProgress: deptData.inProgress,
           pending: deptData.pending
         });
       }
     }

     return result;
   } catch (e) {
     Logger.log('Error getting department task distribution: ' + e.message);
     return [];
   }
 }

 /**
  * Get employee-wise performance data
  * @returns {Array} Array of {employeeEmail, employeeName, totalTasks, completed, progress}
  */
 function getEmployeePerformance() {
   const ssId = getSpreadsheetId();
   if (!ssId) return [];

   try {
     const ss = SpreadsheetApp.openByKey(ssId);
     const usersSheet = ss.getSheetByName('USERS');
     const tasksSheet = ss.getSheetByName('TASKS');

     const users = usersSheet.getDataRange().getValues();
     const tasks = tasksSheet.getDataRange().getValues();

     // Build employee task map
     const empTaskMap = {};

     for (let i = 1; i < users.length; i++) {
       if (users[i][0]) {
         const email = users[i][0];
         const name = users[i][1];
         empTaskMap[email] = {
           email,
           name,
           totalTasks: 0,
           completed: 0,
           inProgress: 0,
           pending: 0
         };
       }
     }

     // Count tasks per employee
     for (let i = 1; i < tasks.length; i++) {
       if (tasks[i]) {
         const empEmail = tasks[i][1];
         if (empTaskMap[empEmail]) {
           empTaskMap[empEmail].totalTasks++;
           const status = normalizeTaskStatus(tasks[i][8]);
           if (status === 'Completed') {
             empTaskMap[empEmail].completed++;
           } else if (status === 'In Progress') {
             empTaskMap[empEmail].inProgress++;
           } else if (status === 'Pending') {
             empTaskMap[empEmail].pending++;
           }
         }
       }
     }

     // Convert to array
     const result = [];
     for (const email in empTaskMap) {
       const data = empTaskMap[email];
       const total = data.totalTasks;
       const progress = total > 0 ? Math.round((data.completed / total) * 100) : 0;

       result.push({
         employeeEmail: email,
         employeeName: data.name,
         totalTasks: data.totalTasks,
         completed: data.completed,
         inProgress: data.inProgress,
         pending: data.pending,
         progress: progress
       });
     }

     // Sort by total tasks (descending)
     result.sort((a, b) => b.totalTasks - a.totalTasks);

     return result;
   } catch (e) {
     Logger.log('Error getting employee performance: ' + e.message);
     return [];
   }
 }

 /**
  * Get weekly reporting summary
  * @returns {Object} Weekly reporting summary data
  */
 function getWeeklyReportingSummary() {
   const ssId = getSpreadsheetId();
   if (!ssId) return {};

   try {
     const ss = SpreadsheetApp.openByKey(ssId);
     const submissionsSheet = ss.getSheetByName('WEEKLY_SUBMISSIONS');
     const updatesSheet = ss.getSheetByName('WEEKLY_UPDATES');

     const submissions = submissionsSheet.getDataRange().getValues();
     const updates = updatesSheet.getDataRange().getValues();

     // Count submissions by status
     const submissionCounts = { Draft: 0, Submitted: 0, 'Under Review': 0, Returned: 0, Approved: 0 };
     const weekCounts = {};

     // Process submissions
     for (let i = 1; i < submissions.length; i++) {
       if (submissions[i]) {
         const status = submissions[i][11] || 'Draft';
         if (status in submissionCounts) {
           submissionCounts[status]++;
         }
         const week = submissions[i][4] || 'Unknown';
         weekCounts[week] = (weekCounts[week] || 0) + 1;
       }
     }

     // Process updates
     let totalUpdates = 0;
     const updateWeekCounts = {};

     for (let i = 1; i < updates.length; i++) {
       if (updates[i]) {
         totalUpdates++;
         const week = updates[i][4] || 'Unknown';
         updateWeekCounts[week] = (updateWeekCounts[week] || 0) + 1;
       }
     }

     return {
       success: true,
       data: {
         totalSubmissions: submissions.length - 1,
         submissionCounts,
         totalUpdates,
         weeksWithUpdates: Object.keys(updateWeekCounts).length,
         reportsPerWeek: weekCounts
       }
     };
   } catch (e) {
     Logger.log('Error getting weekly reporting summary: ' + e.message);
     return {};
   }
 }