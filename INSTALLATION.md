# Installation and Deployment Guide

This guide provides exact steps to deploy the Employee Weekly Task Reporting System.

## Prerequisites

- Google Workspace account (for Google Apps Script and Google Sheets)
- GitHub account (for GitHub Pages hosting)
- Text editor or IDE (VS Code recommended)

## Step 1: Create the Google Spreadsheet

1. Open Google Sheets (https://sheets.google.com)
2. Create a new spreadsheet named "Employee Weekly Task Reporting System"
3. The spreadsheet will automatically have one sheet named "Sheet1"

## Step 2: Create the Google Apps Script Project

1. Go to https://script.google.com
2. Click "New Project"
3. Name the project "Employee Weekly Task Reporting System"
4. Delete the default `Code.gs` file content and replace with the contents from `google-apps-script/Code.gs`

## Step 3: Configure the Spreadsheet ID

1. In the Apps Script project, click the **Project settings** (gear icon)
2. Under "Google Apps Script defaults", set:
   - Email: Your Google Workspace email
   - Enable "Show 'appsscript.json' manifest file"
3. In `Code.gs`, the script will automatically detect the spreadsheet:
   - On first run, it will create the spreadsheet structure if needed
   - Or manually set the `SPREADSHEET_ID` in Script properties:
     - Run `initializeApp()` once
     - Or go to Project Settings > Google Apps Script > Script properties
     - Add key: `SPREADSHEET_ID`, value: Your spreadsheet ID

## Step 4: Set Up Authentication and Permissions

1. Save the Apps Script project (Ctrl+S or Cmd+S)
2. Run the `initializeApp()` function once:
   - From the Apps Script editor: Click the run button ▶️ next to `initializeApp()`
   - First run will prompt you to authorize the script
   - Select your Google Workspace account
   - Approve the requested permissions
3. The script will:
   - Create the spreadsheet structure with 8 worksheets
   - Set column headers for each worksheet
   - Initialize sample data if needed

## Step 5: Deploy the Apps Script Web Application

1. In the Apps Script editor, click **Deploy** > **New deployment**
2. Configuration tab:
   - Select type: **Web app**
   - Execute as: **Me (your Google Workspace account)**
   - Who has access: **Anyone** (or "Your organization if added" for company use)
3. Click **Deploy**
4. Copy the provided web app URL - this is your backend API endpoint

## Step 6: Configure the Frontend Backend URL

The frontend currently uses Google Workspace email stored in the browser session (localStorage) and does not contain a hardcoded `BACKEND_URL` constant. To connect the frontend to your deployed Apps Script web app:

1. Open the Apps Script web app URL you copied in Step 5
2. In your frontend JavaScript, add a constant pointing to that URL wherever you make backend calls:
   ```javascript
   const BACKEND_URL = 'https://script.google.com/macros/s/DEPLOYMENT_ID/exec';
   ```
3. Example fetch call:
   ```javascript
   fetch(BACKEND_URL + '?action=getUserTasks&email=' + encodeURIComponent(userEmail))
     .then(res => res.json())
     .then(data => console.log(data));
   ```
4. Save the file and re-deploy to GitHub Pages

**Note:** The deployed Apps Script web app URL is the only backend endpoint. Keep it consistent across all frontend pages (login, dashboard, tasks, weekly-report, team-reports, employees, companies, departments, imports, reports, audit-log).

## Step 7: Create the GitHub Repository

1. Go to https://github.com and create a new repository
2. Name it: `employee-weekly-task-reporting-system` (or your preferred name)
3. Make it public (required for GitHub Pages)
4. Initialize with a README (you can add the README.md you just created)

## Step 8: Upload the Frontend Files

1. Clone or create the repository locally
2. Copy the entire `frontend/` directory contents into the repository
3. Copy the entire `google-apps-script/` directory contents into the repository (optional, for backup)
4. Add, commit, and push all files:
   ```bash
   git add .
   git commit -m "Initial commit: Employee Weekly Task Reporting System"
   git push origin main
   ```

## Step 9: Enable GitHub Pages

1. Go to your repository on GitHub.com
2. Click **Settings** > **Pages** (in the left sidebar)
3. Source: Select **Deploy from a branch**
4. Branch: Select **main** (or master)
5. Folder: Select / (root)
6. Click **Save**
7. Wait a few moments - your site will be available at `https://<your-username>.github.io/<repo-name>/`
   - Note: GitHub Pages automatically serves index.html as the default page for the site root

## Step 10: Open and Test the Deployed Application

1. Open the GitHub Pages URL in a browser
2. Click "Login" to start
3. Enter your Google Workspace email address
4. You'll be redirected to the dashboard based on your role

### Initial Test Users

The system includes sample data with the following test accounts (created during `initializeApp()`):

| Email | Name | Role |
|-------|------|------|
| john.smith@company.com | John Smith | manager |
| sarah.johnson@company.com | Sarah Johnson | employee |
| mike.brown@company.com | Mike Brown | employee |

### Test the Complete Workflow

1. **Employee login:** Use sarah.johnson@company.com or mike.brown@company.com
   - View their own tasks
   - Add/update tasks
   - Submit weekly reports

2. **Manager login:** Use john.smith@company.com
   - View team tasks
   - Review weekly submissions
   - Return reports for correction

3. **Admin login:** Any user can be marked as admin by editing the USERS worksheet
   - Full access to all data
   - Import Excel files
   - Manage employees/companies/departments

## Troubleshooting

### Common Issues

1. **"Spreadsheet not configured"** error:
   - Ensure `SPREADSHEET_ID` is set in Script properties
   - Run `initializeApp()` at least once

2. **Authentication failed**:
   - Ensure you're using a valid Google Workspace email
   - Check that the Apps Script project has proper authorization

3. **CORS/Blocked requests**:
   - Verify the backend URL is correct
   - Ensure the Apps Script web app deployment allows "Anyone" or "Your organization"

4. **Files not syncing**:
   - Check that Google Sheets API is enabled in your Google Workspace
   - Verify LockService is working for concurrent writes

### Google Services Quotas

- Google Sheets: Limited by your Google Workspace quota (typically 400,000 cells per spreadsheet)
- Google Apps Script: 6-minute execution timeout per function
- Google Apps Script: 20,000 daily triggers per script
- Concurrent users: Limited by Google Sheets performance

For production use with more than a few dozen employees, consider splitting data across multiple spreadsheets or contacting Google Workspace support for higher quotas.