/**
 * Excel Import module - Import employee data from Excel/CSV files
 * Handles the complete import process: upload, parse, validate, and save
 */

 /**
  * Process an Excel/CSV file import
  * @param {Object} fileData - File data from frontend upload
  * @param {string} fileData.content - Base64 encoded file content
  * @param {string} fileData.name - Original file name
  * @returns {Object} Import result with preview, errors, and success status
  */
 function processExcelImport(fileData) {
   if (!checkPermission('admin')) {
     return { success: false, error: 'Unauthorized - Administrator permission required' };
   }

   try {
     const content = fileData.content;
     const filename = fileData.name || 'import.xlsx';
     const userEmail = getCurrentUserEmail();

     // Determine file type and parse
     let records = [];
     let errors = [];
     let validationErrors = [];

     if (filename.endsWith('.xlsx') || filename.endsWith('.xls')) {
       records = parseExcelFile(content);
     } else if (filename.endsWith('.csv')) {
       records = parseCsvFile(content);
     } else {
       return { success: false, error: 'Unsupported file format. Use .xlsx, .xls, or .csv' };
     }

     if (records.error) {
       return { success: false, error: records.error };
     }

     // Validate records
     const validationResult = validateImportRecords(records);

     if (!validationResult.valid) {
       validationErrors = validationResult.errors;
       return {
         success: true, // Still success, but with errors shown in preview
         records: validationResult.filteredRecords,
         errors: validationErrors,
         mode: 'preview'
       };
     }

     // Save valid records to Google Sheets
     const saveResult = saveRecordsToSheets(records, userEmail);

     // Log action
     logAction(userEmail, 'import', 'excel_import', `Imported ${saveResult.recordsSaved} records from Excel file`);

     return {
       success: true,
       recordsSaved: saveResult.recordsSaved,
       duplicatesSkipped: saveResult.duplicatesSkipped,
       mode: 'complete'
     };
   } catch (e) {
     Logger.log('Error processing Excel import: ' + e.message);
     return { success: false, error: e.message };
   }
 }

 /**
  * Parse Excel file content (simplified - in production would use Office API)
  * @param {string} content - Base64 encoded Excel content
  * @returns {Array} Array of record objects or error object
  */
 function parseExcelFile(content) {
   // In a full implementation, this would use the UrlFetchApp with
   // appropriate libraries to parse Excel files
   // For now, simulate parsing by returning sample data structure

   // Try to decode as base64 and process
   try {
     const decoded = Utilities.base64Decode(content);
     if (!decoded) {
       return { error: 'Could not decode file content' };
     }

     // For CSV-like Excel data, we'll treat it similarly
     // In production, use a proper Excel parsing library
     return parseCsvFile(content);
   } catch (e) {
     return { error: 'Error parsing Excel file: ' + e.message };
   }
 }

 /**
  * Parse CSV file content
  * @param {string} content - Base64 encoded CSV content
  * @returns {Array} Array of record objects
  */
 function parseCsvFile(content) {
   try {
     const decoded = Utilities.base64Decode(content);
     if (!decoded) {
       return { error: 'Could not decode file content' };
     }

     const text = decoded.toString('utf-8');
     const lines = text.split(/\r?\n/);

     if (lines.length < 2) {
       return { error: 'File appears empty or has no data rows' };
     }

     // Use first line as headers
     const headers = lines[0].split(',').map(h => h.trim());

     const records = [];
     for (let i = 1; i < lines.length; i++) {
       if (lines[i].trim()) {
         const values = lines[i].split(',').map(v => v.trim());
         const record = {};

         // Map values to headers
         for (let j = 0; j < headers.length; j++) {
           record[headers[j]] = j < values.length ? values[j] : '';
         }

         records.push(record);
       }
     }

     return records;
   } catch (e) {
     return { error: 'Error parsing CSV file: ' + e.message };
   }
 }

 /**
  * Validate imported records
  * @param {Array} records - Array of record objects from the file
  * @returns {Object} Validation result {valid, errors, filteredRecords}
  */
 function validateImportRecords(records) {
   const errors = [];
   const validRecords = [];
   const seenEmails = new Set();
   const seenIds = new Set();

   for (let i = 0; i < records.length; i++) {
     const record = records[i];
     const recordErrors = [];

     // Check mandatory fields
     const requiredFields = ['Email', 'Name', 'Company', 'Department', 'Role'];
     for (const field of requiredFields) {
       if (!record[field] || record[field].trim() === '') {
         recordErrors.push(`Missing required field: ${field}`);
       }
     }

     // Check for duplicate email
     const email = record.Email ? record.Email.trim().toLowerCase() : '';
     if (email && seenEmails.has(email)) {
       recordErrors.push(`Duplicate email: ${record.Email}`);
     }
     if (email) seenEmails.add(email);

     // Check for duplicate ID if present
     const id = record['Employee ID'] || record.ID || '';
     if (id && seenIds.has(id)) {
       recordErrors.push(`Duplicate ID: ${id}`);
     }
     if (id) seenIds.add(id);

     // Validate role
     const validRoles = ['employee', 'manager', 'admin'];
     const role = record.Role ? record.Role.trim().toLowerCase() : '';
     if (role && !validRoles.includes(role)) {
       recordErrors.push(`Invalid role: ${role}. Must be one of: ${validRoles.join(', ')}`);
     }

     // Validate company if present
     const company = record.Company ? record.Company.trim() : '';
     if (company) {
       const companies = getAllCompanies();
       const companyExists = companies.some(c => c.name.toLowerCase() === company.toLowerCase());
       if (!companyExists) {
         recordErrors.push(`Unknown company: ${company}`);
       }
     }

     // Validate department if present
     const department = record.Department ? record.Department.trim() : '';
     if (department) {
       const depts = getAllDepartments();
       const deptExists = depts.some(d => d.name.toLowerCase() === department.toLowerCase());
       if (!deptExists) {
         recordErrors.push(`Unknown department: ${department}`);
       }
     }

     if (recordErrors.length > 0) {
       errors.push({
         row: i + 1,
         record: record,
         errors: recordErrors
       });
     } else {
       validRecords.push(record);
     }
   }

   return {
     valid: errors.length === 0,
     errors: errors,
     filteredRecords: validRecords
   };
 }

 /**
  * Save valid records to Google Sheets
  * @param {Array} records - Array of validated record objects
  * @param {string} importedBy - Email of the user who imported
  * @returns {Object} Save result with counts
  */
 function saveRecordsToSheets(records, importedBy) {
  const ssId = getSpreadsheetId();
  if (!ssId) {
    return { error: 'Spreadsheet not configured', recordsSaved: 0, duplicatesSkipped: 0 };
  }

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const usersSheet = ss.getSheetByName('USERS');
    const existingUsers = usersSheet.getDataRange().getValues();

    let recordsSaved = 0;
    let duplicatesSkipped = 0;

    for (const record of records) {
      // Check if user already exists by email
      const email = record.Email ? record.Email.trim() : '';

      let found = false;
      for (let i = 1; i < existingUsers.length; i++) {
        if (existingUsers[i][0] === email) {
          found = true;
          break;
        }
      }

      if (found) {
        duplicatesSkipped++;
        continue;
      }

      // Generate unique employee ID
      const employeeId = 'EMP-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');

      // Determine role
      const role = record.Role ? record.Role.trim().toLowerCase() : 'employee';

      // Determine company
      const company = record.Company ? record.Company.trim() : 'TechCorp'; // Default

      // Determine department
      const department = record.Department ? record.Department.trim() : 'Engineering'; // Default

      // Determine manager
      const managerEmail = record.Manager ? record.Manager.trim() : '';

      // Add user to spreadsheet
      usersSheet.appendRow([
        email,
        record.Name || record['Full Name'] || record.name || 'Unknown',
        role,
        company,
        department,
        managerEmail,
        role
      ]);

      recordsSaved++;
    }

    return {
      recordsSaved,
      duplicatesSkipped,
      success: true
    };
  } catch (e) {
    Logger.log('Error saving records to sheets: ' + e.message);
    return { error: e.message, recordsSaved: 0, duplicatesSkipped: 0 };
  }
}