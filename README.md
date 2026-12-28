# Employee Weekly Task Reporting System

A complete, functional Employee Weekly Task Reporting System built with:
- **Frontend:** HTML, CSS, Vanilla JavaScript, Bootstrap 5, Chart.js
- **Backend:** Google Apps Script
- **Database:** Google Sheets
- **Hosting:** GitHub Pages

## Overview

Replaces the manual Excel-based weekly task reporting process where managers collect files, consolidate tasks, and prepare summaries. Employees now enter and update tasks through a centralized web application.

## Roles & Permissions

### Employee
- View only their own tasks
- Add new tasks
- Update task progress and status
- Add weekly comments and achievements
- View previous weekly reports
- Submit weekly reports

### Manager
- View employees assigned to their management scope
- View employee-wise task reports
- View consolidated team reports
- Filter reports by company, department, employee, week, and status
- Monitor overdue and pending tasks
- Review and return submissions for correction
- View team performance dashboard
- Export reports to Excel and PDF

### Administrator
- Full access to all companies, departments, employees, and tasks
- Create, edit, deactivate employee accounts
- Assign employees to companies, departments, and managers
- Configure reporting weeks
- Import existing employee Excel files
- Validate imported records before saving
- Correct records with audit history
- View all dashboards and reports
- Export consolidated company-wide reports

All permissions are enforced in Google Apps Script backend, not just hidden in the frontend.

## Features

- **Task Management:** Create, update, and track tasks with priorities and statuses
- **Weekly Reporting:** Submit weekly progress with challenges and next-week plans
- **Dashboard Views:** Employee, manager, and administrator dashboards with Chart.js visualizations
- **Excel/CSV Import:** Upload existing employee workbooks with validation
- **Report Generation & Export:** Generate individual, team, and company-wide reports
- **Audit History:** Complete trail of all operations (logins, task changes, submissions, imports, exports)
- **Role-Based Access:** Three distinct roles with specific data access permissions
- **Responsive Design:** Works on desktop, tablet, and mobile devices

## Project Structure

```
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
│   ├── Code.gs (main entry point)
│   ├── Config.gs (configuration)
│   ├── Setup.gs (spreadsheet setup)
│   ├── Authentication.gs (Google Workspace auth)
│   ├── Permissions.gs (role-based access control)
│   ├── Users.gs (employee CRUD operations)
│   ├── Companies.gs (company CRUD operations)
│   ├── Departments.gs (department CRUD operations)
│   ├── Tasks.gs (task CRUD operations)
│   ├── WeeklyReports.gs (weekly update submission & review)
│   ├── Dashboard.gs (dashboard statistics)
│   ├── ExcelImport.gs (Excel/CSV import processing)
│   ├── Exports.gs (report generation & export)
│   ├── AuditLog.gs (audit trail logging)
│   └── Utils.gs (utility functions)
├── README.md
├── INSTALLATION.md (deployment instructions)
├── DATABASE_STRUCTURE.md (Google Sheets worksheet structure)
└── USER_GUIDE.md (role-specific user guides)
```

## Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Bootstrap 5 v5.3.2, Chart.js v4.x
- **Backend:** Google Apps Script (Javascript-based)
- **Database:** Google Sheets (8 worksheets: USERS, COMPANIES, DEPARTMENTS, TASKS, WEEKLY_UPDATES, WEEKLY_SUBMISSIONS, AUDIT_LOG, SETTINGS)
- **Hosting:** GitHub Pages
- **Authentication:** Google Workspace company email
- **File Formats:** Excel (.xlsx), CSV, PDF export

## Quick Start

1. Create the Google Spreadsheet with the required worksheet structure
2. Create the Google Apps Script project and configure the spreadsheet ID
3. Set up authentication and permissions
4. Deploy the Apps Script web application
5. Configure the frontend backend URL
6. Create the GitHub repository and upload frontend files
7. Enable GitHub Pages
8. Open and test the deployed application

For detailed deployment instructions, see INSTALLATION.md.