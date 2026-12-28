/**
 * Tasks module - Task creation, updates, and management
 * Handles all task-related operations with permission enforcement
 */

 // Cache for tasks
 let tasksCache = null;

/**
 * Get all tasks from the spreadsheet
 * @returns {Array} Array of task objects
 */
function getAllTasks() {
  const ssId = getSpreadsheetId();
  if (!ssId) return [];

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const tasksSheet = ss.getSheetByName('TASKS');
    const tasks = tasksSheet.getDataRange().getValues();

    const result = [];
    for (let i = 1; i < tasks.length; i++) { // Skip header
      result.push({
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
        targetCompletionDate: tasks[i][10],
        actualCompletionDate: tasks[i][11],
        progressPercentage: parseInt(tasks[i][12]) || 0,
        createdDate: tasks[i][13],
        lastUpdatedDate: tasks[i][14]
      });
    }
    return result;
  } catch (e) {
    Logger.log('Error getting all tasks: ' + e.message);
    return [];
  }
}

/**
 * Get tasks for a specific employee
 * @param {string} employeeEmail - The employee's email
 * @returns {Array} Array of task objects
 */
function getTasksByEmployee(employeeEmail) {
  const allTasks = getAllTasks();
  return allTasks.filter(task => task.employeeEmail === employeeEmail);
}

/**
 * Get a specific task by ID
 * @param {string} taskId - The task ID
 * @returns {Object|null} Task object or null if not found
 */
function getTaskById(taskId) {
  const allTasks = getAllTasks();
  return allTasks.find(task => task.id === taskId) || null;
}

/**
 * Create a new task
 * @param {Object} taskData - Task data {employeeEmail, employeeName, company, department, title, description, priority, status, startDate, targetDate}
 * @returns {Object} Result with success status and task ID
 */
function createTask(taskData) {
  if (!checkPermission('manager')) {
    return { success: false, error: 'Unauthorized - Manager permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const tasksSheet = ss.getSheetByName('TASKS');

    // Generate unique task ID
    const taskId = 'TASK-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');
    const employeeEmail = taskData.employeeEmail;
    const employeeName = taskData.employeeName;
    const company = taskData.company;
    const department = taskData.department;
    const title = taskData.title;
    const description = taskData.description || '';
    const priority = taskData.priority || 'Medium';
    const status = taskData.status || 'Not Started';
    const startDate = taskData.startDate || new Date();
    const targetDate = taskData.targetDate;
    const progress = taskData.progressPercentage || 0;

    // Validate required fields
    if (!employeeEmail || !title) {
      return { success: false, error: 'Employee email and task title are required' };
    }

    // Add task to spreadsheet
    tasksSheet.appendRow([
      taskId,
      employeeEmail,
      employeeName,
      company,
      department,
      title,
      description,
      priority,
      status,
      startDate,
      targetDate,
      '', // Actual completion date
      progress,
      new Date(),
      new Date()
    ]);

    // Log action
    logAction('admin@system', 'task_create', taskId, `Created task: ${title} for ${employeeName}`);

    return { success: true, taskId };
  } catch (e) {
    Logger.log('Error creating task: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Update a task's progress and/or status
 * @param {Object} updateData - Update data {taskId, progressPercentage, status}
 * @returns {Object} Result with success status
 */
function updateTask(updateData) {
  if (!checkPermission('manager')) {
    return { success: false, error: 'Unauthorized - Manager permission required' };
  }

  try {
    const taskId = updateData.taskId;
    const progress = updateData.progressPercentage;
    const status = updateData.status;

    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const tasksSheet = ss.getSheetByName('TASKS');
    const tasks = tasksSheet.getDataRange().getValues();

    // Find the task row
    let foundRow = -1;
    for (let i = 1; i < tasks.length; i++) {
      if (tasks[i][0] === taskId) {
        foundRow = i + 1; // 1-indexed + header
        break;
      }
    }

    if (foundRow === -1) {
      return { success: false, error: 'Task not found' };
    }

    // Update task fields
    const row = foundRow;

    if (progress !== undefined) {
      tasksSheet.getRange(row, 13).setValue(progress); // Progress Percentage
    }

    if (status !== undefined) {
      tasksSheet.getRange(row, 9).setValue(status); // Status
    }

    // Update last modified date
    tasksSheet.getRange(row, 15).setValue(new Date()); // Last Updated Date

    // Log action
    logAction('admin@system', 'task_update', taskId, `Updated task: ${taskId} - Progress: ${progress}%, Status: ${status}`);

    return { success: true };
  } catch (e) {
    Logger.log('Error updating task: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Update task actual completion date when status is Completed
 * @param {Object} updateData - Update data {taskId, status}
 * @returns {Object} Result with success status
 */
function completeTask(updateData) {
  if (!checkPermission('manager')) {
    return { success: false, error: 'Unauthorized - Manager permission required' };
  }

  try {
    const taskId = updateData.taskId;
    const status = updateData.status;

    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const tasksSheet = ss.getSheetByName('TASKS');
    const tasks = tasksSheet.getDataRange().getValues();

    // Find the task row
    let foundRow = -1;
    for (let i = 1; i < tasks.length; i++) {
      if (tasks[i][0] === taskId) {
        foundRow = i + 1; // 1-indexed + header
        break;
      }
    }

    if (foundRow === -1) {
      return { success: false, error: 'Task not found' };
    }

    // Update status and actual completion date
    const row = foundRow;
    tasksSheet.getRange(row, 9).setValue(status); // Status

    if (status === 'Completed') {
      tasksSheet.getRange(row, 12).setValue(new Date()); // Actual Completion Date
    }

    // Update last modified date
    tasksSheet.getRange(row, 15).setValue(new Date()); // Last Updated Date

    // Log action
    logAction('admin@system', 'task_complete', taskId, `Task completed: ${taskId}`);

    return { success: true };
  } catch (e) {
    Logger.log('Error completing task: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Get tasks by status
 * @param {string} status - The status filter ('Not Started', 'In Progress', 'Pending', 'Completed', 'On Hold')
 * @returns {Array} Array of tasks with the given status
 */
function getTasksByStatus(status) {
  const allTasks = getAllTasks();
  return allTasks.filter(task => task.status === status);
}

/**
 * Get tasks by priority
 * @param {string} priority - The priority filter ('Low', 'Medium', 'High', 'Critical')
 * @returns {Array} Array of tasks with the given priority
 */
function getTasksByPriority(priority) {
  const allTasks = getAllTasks();
  return allTasks.filter(task => task.priority === priority);
}

/**
 * Get overdue tasks (not completed, with target date in the past)
 * @returns {Array} Array of overdue tasks
 */
function getOverdueTasks() {
  const allTasks = getAllTasks();
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  return allTasks.filter(task => {
    if (task.status === 'Completed' || task.status === 'On Hold') return false;
    if (!task.targetCompletionDate) return false;
    const targetDate = new Date(task.targetCompletionDate);
    return targetDate < startOfDay;
  });
}

/**
 * Get tasks by company
 * @param {string} company - The company name or ID
 * @returns {Array} Array of tasks for the given company
 */
function getTasksByCompany(company) {
  const allTasks = getAllTasks();
  return allTasks.filter(task => task.company === company);
}

/**
 * Get tasks by department
 * @param {string} department - The department name or ID
 * @returns {Array} Array of tasks for the given department
 */
function getTasksByDepartment(department) {
  const allTasks = getAllTasks();
  return allTasks.filter(task => task.department === department);
}