# MASTER PROMPT: Build a Complete Employee Weekly Task Reporting System

Act as a senior full-stack developer specializing in HTML, CSS, JavaScript, Google Apps Script, Google Sheets and GitHub Pages.

Your task is to design and develop a complete, functional Employee Weekly Task Reporting System using only:

- **Frontend:** HTML, CSS, Vanilla JavaScript, Bootstrap 5 and Chart.js.
- **Hosting:** GitHub Pages.
- **Backend:** Google Apps Script.
- **Database:** Google Sheets.
- **File import/export:** Excel (.xlsx) and CSV.

Do not introduce Node.js, PHP, Laravel, Firebase, Supabase, external databases, VPS hosting or unnecessary frameworks.

The application must be simple, professional, responsive and easy to maintain.

## 1. Main Objective

Currently, employees maintain their weekly task reports in separate Excel files.

The manager manually collects these files, consolidates employee tasks into one master Excel workbook, prepares summaries and dashboards, and sends weekly reports to upper management.

Replace this manual process with one centralized web application.

Employees should enter and update their weekly tasks through the application. Managers should see consolidated reports for their assigned teams. Administrators should have access to all companies, employees, tasks and reports.

Google Sheets will be the central data storage.

## 2. Application Roles and Permissions

Implement three roles.

### Employee
- Login to the application.
- View only their own tasks.
- Add new tasks.
- Update task progress.
- Update task status.
- Add weekly comments and achievements.
- View their previous weekly reports.
- Submit their weekly report.
- Cannot view other employees' records.

### Manager
- View employees assigned to their management scope.
- View employee-wise task reports.
- View consolidated team reports.
- Filter reports by company, department, employee, week and status.
- Monitor overdue and pending tasks.
- Review weekly employee submissions.
- Return reports for correction.
- View team performance dashboard.
- Export reports to Excel and PDF.

### Administrator
- Full access to all companies, departments, employees and tasks.
- Create, edit, deactivate and manage employee accounts.
- Assign employees to companies, departments and managers.
- Configure reporting weeks.
- Import existing employee Excel files.
- Review and validate imported records before saving.
- Correct records with an audit history.
- View all dashboards and reports.
- Export consolidated company-wide reports.

All permissions must be enforced in Google Apps Script, not only hidden in the frontend.

## 3. Application Interface

Create a professional business dashboard with a clean sidebar and top navigation.

Required pages:

1. Login
2. Dashboard
3. My Tasks
4. Add New Task
5. Weekly Report
6. Team Reports
7. Employee Management
8. Company Management
9. Department Management
10. Excel Import
11. Reports and Export
12. Audit History
13. Profile and Settings

Show only the pages and actions allowed by the logged-in user's role.

Use a consistent design across all pages. The interface must work on desktop, tablet and mobile.

## 4. Task Management

Each task must contain:

- Unique Task ID
- Employee ID
- Employee Name
- Company
- Department
- Task Title
- Task Description
- Priority: Low, Medium, High, Critical
- Status: Not Started, In Progress, Pending, Completed, On Hold
- Start Date
- Target Completion Date
- Actual Completion Date
- Progress Percentage
- Created Date
- Last Updated Date

Employees must be able to update task progress and status without creating duplicate tasks.

## 5. Weekly Reporting

Implement weekly task reporting.

Each weekly update must contain:

- Update ID
- Task ID
- Employee ID
- Reporting Week
- Progress Percentage
- Work Completed
- Work Remaining
- Challenges or Blockers
- Next Week Plan
- Submission Date

Maintain historical weekly updates. Never overwrite previous weekly progress history when an employee updates a task.

Employees should be able to submit their weekly report.

Managers should be able to review and return submissions for correction.

Maintain submission status: Draft, Submitted, Under Review, Returned and Approved.

## 6. Dashboard

### Employee Dashboard
Display:
- Total assigned tasks
- Completed tasks
- In-progress tasks
- Pending tasks
- Overdue tasks
- Current week's updates
- Recent activity

### Manager Dashboard
Display:
- Total team tasks
- Completed tasks
- In-progress tasks
- Pending tasks
- Overdue tasks
- Employee-wise progress
- Weekly submissions
- Team completion percentage

### Administrator Dashboard
Display:
- Total employees
- Total companies
- Total departments
- Total tasks
- Completed tasks
- In-progress tasks
- Pending tasks
- Overdue tasks
- Company-wise task distribution
- Department-wise task distribution
- Employee-wise performance
- Weekly reporting summary

Use Chart.js for clear dashboard visualizations.

All dashboard figures must be calculated from actual Google Sheets records.

## 7. Google Sheets Database Structure

Create one master Google Spreadsheet with these worksheets:

1. USERS
2. COMPANIES
3. DEPARTMENTS
4. TASKS
5. WEEKLY_UPDATES
6. WEEKLY_SUBMISSIONS
7. AUDIT_LOG
8. SETTINGS

Define the exact column headers for every worksheet.

Use unique IDs for users, tasks and updates.

Use consistent date formats.

Implement validation to prevent duplicate IDs and invalid references.

Create an initial setup function that automatically creates the spreadsheet structure and required headers if they do not exist.

Store the master spreadsheet ID in Apps Script configuration, not in publicly accessible frontend code.

## 8. Excel Import

Administrator must be able to upload existing employee Excel workbooks.

Implement the following process:

1. Upload Excel file.
2. Read and parse its data.
3. Map Excel columns to application fields.
4. Preview imported records.
5. Validate mandatory fields.
6. Identify duplicate records.
7. Display validation errors.
8. Allow administrator to confirm the import.
9. Save valid records to Google Sheets.
10. Record import activity in AUDIT_LOG.

Do not silently ignore invalid records.

Preserve original employee and task information wherever possible.

## 9. Reports and Export

Provide filters for:

- Reporting week
- Company
- Department
- Employee
- Task status
- Priority

Generate:

- Individual employee weekly report
- Manager team weekly report
- Company-wide weekly report
- Pending task report
- Overdue task report
- Completed task report

Support Excel and PDF export.

Reports must be readable and suitable for sharing with management.

## 10. Google Apps Script Backend

Implement backend functions for:

- Application initialization
- User authentication
- Session validation
- Role and permission checking
- Employee management
- Company management
- Department management
- Task creation and updates
- Weekly update submission
- Manager review and approval
- Dashboard statistics
- Excel import
- Report generation
- Excel and PDF export
- Audit logging

Use Google Apps Script functions called through a clear, consistent frontend/backend request structure.

Every backend operation must validate the current user and their permissions before reading or modifying records.

Use LockService for critical spreadsheet write operations to prevent conflicting writes.

Validate and sanitize all incoming data.

Return consistent success and error responses.

Never expose sensitive credentials or administrative functions in frontend JavaScript.

## 11. Authentication and Security

Implement secure authentication appropriate for the deployment.

Prefer Google account authentication using the user's company Google Workspace identity.

If local login is necessary, use a secure password-hashing approach and proper session validation. Never store plaintext passwords.

Requirements:

- Employee can access only their own data.
- Manager can access only their authorized team data.
- Administrator can access all application data.
- Validate permissions on every backend request.
- Protect against unauthorized spreadsheet access.
- Do not expose the spreadsheet ID as a substitute for authentication.
- Do not expose secrets in GitHub Pages source code.

Document the exact Google Apps Script deployment permissions and authentication setup.

## 12. Audit History

Record important operations:

- User login
- Task creation
- Task updates
- Weekly report submissions
- Manager approvals
- Returned reports
- Administrator corrections
- Employee changes
- Excel imports
- Data exports

Each audit entry must include user ID, action, record ID, timestamp and relevant change information.

## 13. Required Project Structure

Organize the complete project as follows:

weekly-task-reporting-system/

├── index.html (entry point at project root - redirects to dashboard if session exists, otherwise login)
├── frontend/
│   ├── login.html
│   ├── dashboard.html
│   ├── tasks.html
│   ├── weekly-report.html
│   ├── team-reports.html
│   ├── employees.html
│   ├── companies.html
│   ├── departments.html
│   ├── imports.html
│   ├── reports.html
│   ├── audit-log.html
│   └── assets/
│       ├── css/
│       ├── js/
│       └── images/

├── google-apps-script/
│   ├── Code.gs
│   ├── Config.gs
│   ├── Setup.gs
│   ├── Authentication.gs
│   ├── Permissions.gs
│   ├── Users.gs
│   ├── Companies.gs
│   ├── Departments.gs
│   ├── Tasks.gs
│   ├── WeeklyReports.gs
│   ├── Dashboard.gs
│   ├── ExcelImport.gs
│   ├── Exports.gs
│   ├── AuditLog.gs
│   └── Utils.gs

├── README.md
├── INSTALLATION.md
├── DATABASE_STRUCTURE.md
└── USER_GUIDE.md

You may add supporting files when technically necessary, but keep the architecture within the specified technologies.

## 14. Deployment Requirements

Provide exact instructions to:

1. Create the Google Spreadsheet.
2. Create the Google Apps Script project.
3. Configure the spreadsheet ID.
4. Set up authentication and permissions.
5. Deploy the Apps Script web application.
6. Configure the frontend backend URL.
7. Create the GitHub repository.
8. Upload the frontend files.
9. Enable GitHub Pages.
10. Open and test the deployed application.

The application must be deployable without purchasing hosting or a VPS, subject to Google service quotas and account policies.

## 15. Development and Testing Requirements

Do not create a static design or demonstration-only dashboard.

Build a fully functional application connected to Google Sheets.

Test the following:

- Employee login and permissions.
- Manager login and team restrictions.
- Administrator access.
- Task creation and editing.
- Weekly progress history.
- Weekly report submission.
- Manager review and correction.
- Dashboard calculations.
- Excel import and validation.
- Excel and PDF exports.
- Audit logging.
- Mobile responsiveness.
- Concurrent spreadsheet updates.

Use realistic sample data for initial testing, clearly separated from production data.

Fix errors before declaring the application complete.

## 16. Final Deliverables

Provide:

1. Complete frontend source code.
2. Complete Google Apps Script backend source code.
3. Google Sheets database setup script.
4. All required project files.
5. README.md.
6. INSTALLATION.md with exact deployment instructions.
7. DATABASE_STRUCTURE.md.
8. USER_GUIDE.md.
9. Test checklist.
10. A complete ZIP archive of the project.

## Final Instructions

Build this as one cohesive, working application.

Do not provide only a proposal, architecture explanation, wireframe or partial code.

Do not replace Google Sheets with another database.

Do not replace GitHub Pages with another hosting provider.

Do not add unnecessary technologies or features.

Keep the implementation straightforward, secure, maintainable and suitable for a small-to-medium organization.

If a critical implementation detail is missing, make the simplest reasonable assumption and document it in INSTALLATION.md.

Start by creating the complete project structure, then implement each module, connect the frontend to Google Apps Script, test the complete workflow and deliver the finished project ZIP.