# User Guide - Employee Weekly Task Reporting System

This guide explains how to use the application for each of the three user roles.

## Logging In

1. Open the deployed GitHub Pages URL in your browser
2. Click the **"Login"** button
3. Enter your **Google Workspace email address** (e.g., name@company.com)
4. Click "Submit" or press Enter

### First-Time Login

- On first login, the system will check your email against the USERS worksheet
- If your email exists, you'll be directed to your role-appropriate dashboard
- If your email doesn't exist, you may need to contact an Administrator to create your account

## Role-Based Navigation

After login, the sidebar and top navigation will show only the pages available to your role.

### Employee Dashboard

**Visible Pages:**
- My Tasks
- Weekly Report
- Profile and Settings

**Not Visible:**
- Employee Management
- Company Management
- Department Management
- Excel Import
- Reports and Export (full view)

### Manager Dashboard

**Visible Pages:**
- My Tasks
- Weekly Report
- Team Reports
- Employee Management (own team only)
- Reports and Export (team-focused)

**Not Visible:**
- Company Management (full)
- Department Management (full)
- Excel Import (full access)

### Administrator Dashboard

**Visible Pages:**
All pages are available including:
- Employee Management
- Company Management
- Department Management
- Excel Import
- Reports and Export (company-wide)
- Audit History

---

# EMPLOYEE GUIDE

## 1. My Tasks Page

**What you can do:**
- View all your assigned tasks
- See task progress (progress bars)
- Check task priority and status
- Filter tasks by status (Not Started, In Progress, Pending, Completed, On Hold)

**Task Card Layout:**
Each task shows:
- Task title and description
- Priority badge (Low/Medium/High/Critical)
- Status badge with color coding
- Progress bar showing completion percentage
- Start date and target completion date
- Buttons to update progress and status

**Updating a Task:**
1. Find the task you want to update
2. Click the "Update Progress" button
3. Enter the new progress percentage (0-100)
4. Optionally change the status
5. Click "Save"
6. The update is recorded, and the task card updates instantly

**Important:** Employees can update task progress and status without creating duplicate tasks. The system modifies the existing task record.

## 2. Weekly Report Page

**What you can do:**
- Submit your weekly progress for assigned tasks
- View your previous weekly submissions
- Track submission status (Draft, Submitted, Under Review, Returned, Approved)
- Add comments and achievements for the week

**Weekly Update Form:**
- Select the task you're reporting on
- Enter progress percentage (0-100)
- Describe work completed that week
- Describe work remaining
- List any challenges or blockers
- Outline your plan for next week
- Click "Submit Report"

**Submission Status Tracking:**
- **Draft:** Your report is saved but not submitted yet
- **Submitted:** Report has been sent to your manager
- **Under Review:** Manager is reviewing your report
- **Returned:** Manager sent it back for corrections
- **Approved:** Manager has approved your report

**Previous Submissions:**
- View your submission history
- Each entry shows the week, progress, status, and manager comments
- Never overwrites previous entries - maintains complete history

## 3. Profile and Settings

**What you can do:**
- View your profile information
- Update your name if needed
- Change your password (if local authentication is used)
- Log out of the application

**Logout:**
- Click the "Logout" button in the top navigation
- Or close the browser tab
- Your session will end, and you'll need to log in again on next visit

---

# MANAGER GUIDE

## 1. Team Reports Page

**What you can do:**
- View consolidated reports for your assigned team
- Filter reports by company, department, employee, week, and status
- Monitor overdue and pending tasks
- Review weekly employee submissions
- Return reports for correction
- Export reports to Excel and PDF

**Filter Controls:**
- **Reporting Week:** Select which week's reports to view
- **Company:** Filter by company
- **Department:** Filter by department
- **Employee:** Filter by specific employee
- **Status:** Filter by submission status (Draft, Submitted, Under Review, Returned, Approved)
- **Priority:** Filter by task priority (Low, Medium, High, Critical)

**Report Cards:**
Each submission shows:
- Employee name and task title
- Progress percentage
- Submission status with color coding
- Reporting week
- Action buttons (Approve, Return for Correction)

**Reviewing a Submission:**
1. Find the submission in the report list
2. Click on the submission to view details
3. Read the work completed, work remaining, challenges, and next week plan
4. Click "Approve" to mark as approved
5. Or click "Return for Correction" to send it back to the employee with notes

## 2. Employee Management (Own Team)

**What you can do:**
- View employees assigned to your management scope
- Employees are identified by your department assignment in the USERS worksheet

**Viewing Employees:**
- The system automatically identifies employees in your department
- You can see their task counts and submission status
- No manual employee listing needed - filtered by your department

## 3. Dashboard

**What you see:**
- Total team tasks
- Completed tasks
- In-progress tasks
- Pending tasks
- Overdue tasks
- Employee-wise progress
- Weekly submissions count
- Team completion percentage

**Calculations:** All figures are calculated from actual Google Sheets records.

## 4. Export Reports

**Available Exports:**
- **Individual Employee Report:** One employee's weekly progress
- **Team Weekly Report:** All team submissions for a reporting week
- **Company-Wide Report:** Consolidated reports across companies

**Export Formats:**
- **Excel (.xlsx):** Spreadsheet format with all data and formatting
- **PDF:** Print-friendly format suitable for sharing with upper management

**How to Export:**
1. Apply the desired filters
2. Click the "Export" button
3. Choose Excel or PDF format
4. Download the generated file

---

# ADMINISTRATOR GUIDE

## 1. Employee Management

**What you can do:**
- Create new employee accounts
- Edit existing employee information
- Deactivate employee accounts (soft delete)
- Assign employees to companies, departments, and managers

**Create New Employee:**
1. Go to the Employee Management page
2. Click "Add Employee" or similar action
3. Enter:
   - Email (Google Workspace format)
   - Full name
   - Role (employee, manager, admin)
   - Company assignment
   - Department assignment
   - Manager email (if applicable)
4. Click "Create"
5. The user will receive access upon next login

**Edit Employee:**
1. Find the employee in the list
2. Click "Edit" or pencil icon
3. Modify any fields as needed
4. Save changes

**Deactivate Employee:**
1. Find the employee
2. Click "Deactivate" or trash icon
3. The employee's account is marked as inactive
4. They cannot log in or access the system
5. Their data is preserved for audit history

## 2. Company Management

**What you can do:**
- Create new companies
- Edit company information
- Deactivate companies
- View employee and department counts per company

**Create Company:**
1. Go to Company Management page
2. Enter Company ID (unique, e.g., CO-003)
3. Enter Company Name
4. Optional: Description
5. Click "Create"

## 3. Department Management

**What you can do:**
- Create new departments
- Edit department information
- Assign departments to companies
- View employee counts per department

**Create Department:**
1. Go to Department Management page
2. Enter Department ID (unique, e.g., DEPT-003)
3. Enter Department Name
4. Select Company ID from dropdown/list
5. Optional: Enter Manager Email
6. Click "Create"

## 4. Excel Import

**What you can do:**
- Upload existing employee Excel workbooks (.xlsx or .csv)
- Preview imported records
- Validate mandatory fields
- Identify duplicate records
- Confirm the import
- Save valid records to Google Sheets
- Record import activity in AUDIT_LOG

**Import Process:**
1. Go to Excel Import page
2. Click "Browse" or "Choose File"
3. Select an Excel (.xlsx) or CSV file
4. The system will parse and preview the data
5. Review the preview - check for:
   - Correct column mapping
   - Missing mandatory fields
   - Duplicate employee records
   - Invalid company/department references
6. Click "Validate" to run full validation
7. Review validation errors (if any)
8. Click "Confirm Import" to save valid records
9. Import activity is logged in AUDIT_LOG

**Column Mapping (Expected Excel Format):**
The system expects Excel files with columns matching the USERS worksheet:
- Email
- Name
- Role
- Company
- Department
- Manager Email

If your Excel file has different column headers, you may need to map them during the preview step.

## 5. Reports and Export (Company-Wide)

**What you can do:**
- Generate consolidated company-wide reports
- All filter options (week, company, department, employee, status, priority)
- Export to Excel and PDF
- View all dashboards

**Available Report Types:**
- Individual employee weekly report
- Manager team weekly report
- Company-wide weekly report
- Pending task report
- Overdue task report
- Completed task report

**Export Formats:** Excel (.xlsx) and PDF

## 6. Dashboard

**What you see:**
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

**All figures calculated from actual Google Sheets records.**

## 7. Audit History

**What you can do:**
- View all operations performed in the system
- Filter by action type (login, task creation, report submission, import, export)
- Filter by user or time range
- Surface important changes for accountability

**Filtering Options:**
- **Action Type:** Select specific actions to view (all, login, task_create, report_submit, import, export, etc.)
- **User:** Filter by specific user email
- **Time Range:** View entries from a specific period
- **Record ID:** Filter by specific record that was affected

**Audit Entry Details:**
Each entry shows:
- Timestamp of when the action occurred
- User who performed the action
- Type of action
- Record ID that was affected
- Additional details about the change

**Use Cases:**
- Investigating unauthorized changes
- Tracking employee activity
- Compliance and audit requirements
- Troubleshooting system issues

## 8. Profile and Settings

**Administrator-Specific Settings:**
- Configure application settings
- Set default weekly week number
- Manage system-wide configurations
- View system health and quotas

---

# NAVIGATION QUICK REFERENCE

| Page | Employee | Manager | Admin |
|------|:--------:|:-------:|:-----:|
| Login | ✓ | ✓ | ✓ |
| Dashboard | ✓ | ✓ | ✓ |
| My Tasks | ✓ | ✓ | ✓ |
| Add New Task | ✓ | ✓ | ✓ |
| Weekly Report | ✓ | - | - |
| Team Reports | - | ✓ | ✓ |
| Employee Management | - | Own team | ✓ |
| Company Management | - | - | ✓ |
| Department Management | - | - | ✓ |
| Excel Import | - | - | ✓ |
| Reports and Export | Limited | ✓ | ✓ |
| Audit History | - | - | ✓ |
| Profile and Settings | ✓ | ✓ | ✓ |

✓ = Available, - = Not Available

---

# TROUBLESHOOTING

### Common Issues

1. **Can't login:**
   - Ensure you're using your Google Workspace email
   - Check with your Administrator if your account doesn't exist in the system
   - Verify your email format: name@company.com

2. **Missing pages/buttons:**
   - The system shows only role-appropriate pages
   - If you expect to see a page, check your role assignment in the USERS worksheet

3. **Can't submit weekly report:**
   - Ensure you have tasks assigned to you
   - Check that tasks have status "In Progress" or "Pending"
   - Verify the reporting week is set correctly

4. **Manager can't see team reports:**
   - Ensure employees are assigned to your department in the USERS worksheet
   - Check that the department assignments are correct

5. **Excel import failing:**
   - Ensure the file is .xlsx or .csv format
   - Check that email addresses are valid Google Workspace addresses
   - Verify company and department names match existing records or are valid
   - Ensure mandatory fields (Email, Name, Role) are populated

6. **Export generating empty file:**
   - Apply filters first to narrow down the data
   - Ensure you're not filtering out all records unintentionally
   - Check that the reporting week or other filters are set correctly

### Getting Help

- Contact your system Administrator for account access issues
- Report bugs or issues to your IT department
- For Google Apps Script specific problems, check the Apps Script execution log