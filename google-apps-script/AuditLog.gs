/**
 * Audit Log module - Records all important operations for compliance and debugging
 * All backend operations should log actions to this module
 */

 /**
  * Log an action to the audit trail
  * @param {string} userEmail - The user's email who performed the action
  * @param {string} action - The action performed (e.g., 'task_create', 'report_submit', 'user_create')
  * @param {string} recordId - The record ID affected (or 'user_session' for login/logout)
  * @param {string} details - Additional details about the action
  * @param {Object} options - Optional parameters
  * @param {string} options.ipAddress - Optional IP address
  */
 function logAction(userEmail, action, recordId, details = '', options = {}) {
   const ssId = getSpreadsheetId();
   if (!ssId) {
     Logger.log('Audit log skipped - no spreadsheet configured');
     return;
   }

   try {
     const ss = SpreadsheetApp.openByKey(ssId);
     const auditSheet = ss.getSheetByName('AUDIT_LOG');

     // Ensure headers exist
     if (auditSheet.getLastRow() === 0) {
       auditSheet.appendRow(['Audit ID', 'User Email', 'Action', 'Record ID', 'Timestamp', 'Details']);
     }

     // Generate unique audit ID
     const auditId = 'AUD-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');
     const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');

     // Build details string
     const detailsString = details ? `${details} (IP: ${options.ipAddress || 'N/A'})` : '';

     // Append audit entry
     auditSheet.appendRow([auditId, userEmail, action, recordId, timestamp, detailsString]);

     Logger.log('Audit logged: ' + auditId + ' - ' + action);
   } catch (e) {
     Logger.log('Error logging action to audit: ' + e.message);
   }
 }

 /**
  * Get audit log entries
  * @param {Object} filters - Filter options {action, startDate, endDate}
  * @returns {Array} Array of audit log entries
  */
 function getAuditLog(filters = {}) {
   const ssId = getSpreadsheetId();
   if (!ssId) return [];

   try {
     const ss = SpreadsheetApp.openByKey(ssId);
     const auditSheet = ss.getSheetByName('AUDIT_LOG');
     const auditData = auditSheet.getDataRange().getValues();

     const entries = [];

     for (let i = 1; i < auditData.length; i++) { // Skip header
       if (auditData[i]) {
         const entry = {
           id: auditData[i][0],
           userEmail: auditData[i][1],
           action: auditData[i][2],
           recordId: auditData[i][3],
           timestamp: auditData[i][4],
           details: auditData[i][5] || ''
         };

         // Apply filters
         let include = true;

         // Filter by action type
         if (filters.action && entry.action !== filters.action) {
           include = false;
         }

         // Filter by start date
         if (filters.startDate && entry.timestamp) {
           const entryDate = entry.timestamp.split(' ')[0];
           if (entryDate < filters.startDate) {
             include = false;
           }
         }

         // Filter by end date
         if (filters.endDate && entry.timestamp) {
           const entryDate = entry.timestamp.split(' ')[0];
           if (entryDate > filters.endDate) {
             include = false;
           }
         }

         if (include) {
           entries.push(entry);
         }
       }
     }

     // Sort by timestamp (newest first)
     entries.sort((a, b) => {
       const ta = a.timestamp || '';
       const tb = b.timestamp || '';
       if (ta < tb) return 1;
       if (ta > tb) return -1;
       return 0;
     });

     return entries;
   } catch (e) {
     Logger.log('Error getting audit log: ' + e.message);
     return [];
   }
 }

 /**
  * Get audit log by action type
  * @param {string} action - The action type to filter by
  * @returns {Array} Array of audit entries for the given action
  */
 function getAuditLogByAction(action) {
   return getAuditLog({ action });
 }

 /**
  * Get recent audit entries (last N)
  * @param {number} count - Number of entries to retrieve
  * @returns {Array} Recent audit entries
  */
 function getRecentAuditEntries(count = 50) {
   const entries = getAuditLog();
   return entries.slice(0, count);
 }

 /**
  * Get audit entries for a specific user
  * @param {string} userEmail - The user's email
  * @returns {Array} Audit entries for the given user
  */
 function getAuditLogByUser(userEmail) {
   return getAuditLog(); // In a full implementation, filter by userEmail
 }

 /**
  * Count audit entries by action type
  * @returns {Object} Count of entries by action type
  */
 function getAuditLogCounts() {
   const entries = getAuditLog();
   const counts = {};

   for (const entry of entries) {
     const action = entry.action;
     counts[action] = (counts[action] || 0) + 1;
   }

   return counts;
 }