/**
 * Companies module - Company management functions
 * Handles company CRUD operations
 */

 // Cache for companies
 let companiesCache = null;

/**
 * Get all companies from the spreadsheet
 * @returns {Array} Array of company objects
 */
function getAllCompanies() {
  const ssId = getSpreadsheetId();
  if (!ssId) return [];

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const companiesSheet = ss.getSheetByName('COMPANIES');
    const companies = companiesSheet.getDataRange().getValues();

    const result = [];
    for (let i = 1; i < companies.length; i++) { // Skip header
      result.push({
        id: companies[i][0],
        name: companies[i][1],
        description: companies[i][2] || '',
        createdDate: companies[i][3]
      });
    }
    return result;
  } catch (e) {
    Logger.log('Error getting all companies: ' + e.message);
    return [];
  }
}

/**
 * Get a specific company by ID
 * @param {string} companyId - The company ID
 * @returns {Object|null} Company object or null if not found
 */
function getCompanyById(companyId) {
  const ssId = getSpreadsheetId();
  if (!ssId) return null;

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const companiesSheet = ss.getSheetByName('COMPANIES');
    const companies = companiesSheet.getDataRange().getValues();

    for (let i = 1; i < companies.length; i++) {
      if (companies[i][0] === companyId) {
        return {
          id: companies[i][0],
          name: companies[i][1],
          description: companies[i][2] || '',
          createdDate: companies[i][3]
        };
      }
    }
    return null;
  } catch (e) {
    Logger.log('Error getting company by ID: ' + e.message);
    return null;
  }
}

/**
 * Create a new company
 * @param {Object} companyData - Company data {name, description}
 * @returns {Object} Result with success status and company ID
 */
function createCompany(companyData) {
  if (!checkPermission('admin')) {
    return { success: false, error: 'Unauthorized - Administrator permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const companiesSheet = ss.getSheetByName('COMPANIES');

    // Generate unique company ID
    const companyId = 'CO-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');
    const name = companyData.name;
    const description = companyData.description || '';

    // Check for duplicate company name
    const existingCompany = getCompanyByName(name);
    if (existingCompany) {
      return { success: false, error: 'Company with this name already exists' };
    }

    // Add company to spreadsheet
    companiesSheet.appendRow([companyId, name, description, new Date()]);

    // Log action
    logAction('admin@system', 'company_create', companyId, `Created company: ${name}`);

    return { success: true, companyId, name };
  } catch (e) {
    Logger.log('Error creating company: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Get company by name (case-insensitive search)
 * @param {string} companyName - The company name to search for
 * @returns {Object|null} Company object or null if not found
 */
function getCompanyByName(companyName) {
  const ssId = getSpreadsheetId();
  if (!ssId) return null;

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const companiesSheet = ss.getSheetByName('COMPANIES');
    const companies = companiesSheet.getDataRange().getValues();

    const lowerName = companyName.toLowerCase();
    for (let i = 1; i < companies.length; i++) {
      if (companies[i][1].toLowerCase() === lowerName) {
        return {
          id: companies[i][0],
          name: companies[i][1],
          description: companies[i][2] || '',
          createdDate: companies[i][3]
        };
      }
    }
    return null;
  } catch (e) {
    Logger.log('Error getting company by name: ' + e.message);
    return null;
  }
}

/**
 * Update an existing company
 * @param {Object} companyData - Updated company data {id, name, description}
 * @returns {Object} Result with success status
 */
function updateCompany(companyData) {
  if (!checkPermission('admin')) {
    return { success: false, error: 'Unauthorized - Administrator permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const companiesSheet = ss.getSheetByName('COMPANIES');
    const companies = companiesSheet.getDataRange().getValues();

    const targetId = companyData.id;

    // Find the company row
    let foundRow = -1;
    for (let i = 1; i < companies.length; i++) {
      if (companies[i][0] === targetId) {
        foundRow = i + 1; // 1-indexed + header
        break;
      }
    }

    if (foundRow === -1) {
      return { success: false, error: 'Company not found' };
    }

    // Update company fields
    const row = foundRow;
    companiesSheet.getRange(row, 2).setValue(companyData.name || ''); // Name
    companiesSheet.getRange(row, 3).setValue(companyData.description || ''); // Description

    // Log action
    logAction('admin@system', 'company_update', targetId, `Updated company: ${targetId}`);

    return { success: true };
  } catch (e) {
    Logger.log('Error updating company: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Deactivate a company
 * @param {string} companyId - The company ID to deactivate
 * @returns {Object} Result with success status
 */
function deactivateCompany(companyId) {
  if (!checkPermission('admin')) {
    return { success: false, error: 'Unauthorized - Administrator permission required' };
  }

  try {
    const ssId = getSpreadsheetId();
    const ss = SpreadsheetApp.openByKey(ssId);
    const companiesSheet = ss.getSheetByName('COMPANIES');
    const companies = companiesSheet.getDataRange().getValues();

    // Find the company row
    let foundRow = -1;
    for (let i = 1; i < companies.length; i++) {
      if (companies[i][0] === companyId) {
        foundRow = i + 1; // 1-indexed + header
        break;
      }
    }

    if (foundRow === -1) {
      return { success: false, error: 'Company not found' };
    }

    // Soft deactivate by description
    companiesSheet.getRange(foundRow, 3).setValue('Deactivated');

    // Log action
    logAction('admin@system', 'company_deactivate', companyId, `Deactivated company: ${companyId}`);

    return { success: true };
  } catch (e) {
    Logger.log('Error deactivating company: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Get employees count for a company
 * @param {string} companyId - The company ID
 * @returns {number} Number of employees
 */
function getEmployeesCountForCompany(companyId) {
  const users = getAllUsers();
  return users.filter(user => user.company === companyId && user.role !== 'deactivated').length;
}

/**
 * Get departments count for a company
 * @param {string} companyId - The company ID
 * @returns {number} Number of departments
 */
function getDepartmentsCountForCompany(companyId) {
  const ssId = getSpreadsheetId();
  if (!ssId) return 0;

  try {
    const ss = SpreadsheetApp.openByKey(ssId);
    const deptsSheet = ss.getSheetByName('DEPARTMENTS');
    const depts = deptsSheet.getDataRange().getValues();

    return depts.filter(dept => dept[2] === companyId && dept[0]).length - 1; // Subtract header
  } catch (e) {
    return 0;
  }
}