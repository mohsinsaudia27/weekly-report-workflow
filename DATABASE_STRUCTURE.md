# Database Structure - Google Sheets

The application uses one master Google Spreadsheet with the following 8 worksheets:

## 1. USERS

Stores all user accounts and their roles/permissions.

| Column | Header | Description |
|--------|--------|-------------|
| A | Email | User's Google Workspace email (unique) |
| B | Name | User's full name |
| C | Role | Role: employee, manager, admin |
| D | Company | Employee's company |
| E | Department | Employee's department |
| F | Manager Email | Email of the user's manager (for managers) |
| G | Role (duplicate) | Role column for easy reference |

**Row 1 (Header):** Email, Name, Role, Company, Department, Manager Email, Role

## 2. COMPANIES

Stores company information.

| Column | Header | Description |
|--------|--------|-------------|
| A | Company ID | Unique company identifier (e.g., CO-001) |
| B | Company Name | Full company name |
| C | Description | Company description |
| D | Created Date | Date the company was created |

**Row 1 (Header):** Company ID, Company Name, Description, Created Date

## 3. DEPARTMENTS

Stores department information and company assignments.

| Column | Header | Description |
|--------|--------|-------------|
| A | Department ID | Unique department identifier (e.g., DEPT-001) |
| B | Department Name | Full department name |
| C | Company ID | Parent company identifier |
| D | Manager Email | Email of the department manager |
| E | Created Date | Date the department was created |

**Row 1 (Header):** Department ID, Department Name, Company ID, Manager Email, Created Date

## 4. TASKS

Stalls all tasks assigned to employees.

| Column | Header | Description |
|--------|--------|-------------|
| A | Task ID | Unique task identifier (e.g., TASK-001) |
| B | Employee ID | Employee's email |
| C | Employee Name | Employee's full name |
| D | Company | Employee's company |
| E | Department | Employee's department |
| F | Task Title | Short task description |
| G | Task Description | Detailed task description |
| H | Priority | Low, Medium, High, Critical |
| I | Status | Not Started, In Progress, Pending, Completed, On Hold |
| J | Start Date | Task start date |
| K | Target Completion Date | Expected completion date |
| L | Actual Completion Date | Actual completion date (when completed) |
| M | Progress Percentage | 0-100% progress |
| N | Created Date | Date task was created |
| O | Last Updated Date | Last time task was modified |

**Row 1 (Header):** Task ID, Employee ID, Employee Name, Company, Department, Task Title, Task Description, Priority, Status, Start Date, Target Completion Date, Actual Completion Date, Progress Percentage, Created Date, Last Updated Date

## 5. WEEKLY_UPDATES

Stores historical weekly progress updates for tasks.

| Column | Header | Description |
|--------|--------|-------------|
| A | Update ID | Unique update identifier (e.g., UPD-001) |
| B | Task ID | Associated task identifier |
| C | Employee ID | Employee's email |
| D | Employee Name | Employee's full name |
| E | Reporting Week | Week number/identifier for the report |
| F | Progress Percentage | Progress for that week (0-100%) |
| G | Work Completed | Description of work completed that week |
| H | Work Remaining | Description of work remaining that week |
| I | Challenges or Blockers | Challenges faced that week |
| J | Next Week Plan | Plan for next week |
| K | Submission Date | Date the update was submitted |

**Row 1 (Header):** Update ID, Task ID, Employee ID, Employee Name, Reporting Week, Progress Percentage, Work Completed, Work Remaining, Challenges or Blockers, Next Week Plan, Submission Date

**Key Feature:** Maintains historical records. New updates are appended - never overwrite previous entries. This preserves the complete progress history for each task.

## 6. WEEKLY_SUBMISSIONS

Stores weekly report submissions with status tracking.

| Column | Header | Description |
|--------|--------|-------------|
| A | Submission ID | Unique submission identifier (e.g., SUB-001) |
| B | Task ID | Associated task identifier |
| C | Employee ID | Employee's email |
| D | Employee Name | Employee's full name |
| E | Reporting Week | Week number/identifier for the report |
| F | Progress Percentage | Progress percentage submitted |
| G | Work Completed | Work completed that week |
| H | Work Remaining | Work remaining that week |
| I | Challenges or Blockers | Challenges or blockers faced |
| J | Next Week Plan | Plan for next week |
| K | Submission Date | Date the report was submitted |
| L | Status | Draft, Submitted, Under Review, Returned, Approved |

**Row 1 (Header):** Submission ID, Task ID, Employee ID, Employee Name, Reporting Week, Progress Percentage, Work Completed, Work Remaining, Challenges or Blockers, Next Week Plan, Submission Date, Status

**Status Workflow:** Draft → Submitted → Under Review → (Returned → Submitted) → Approved

## 7. AUDIT_LOG

Records all important operations for accountability and troubleshooting.

| Column | Header | Description |
|--------|--------|-------------|
| A | Audit ID | Unique audit identifier (e.g., AUD-241228-HHMMSS) |
| B | User Email | Email of the user who performed the action |
| C | Action | Type of action performed |
| D | Record ID | ID of the record affected |
| E | Timestamp | Date and time of the action |
| F | Details | Additional change information |

**Row 1 (Header):** Audit ID, User Email, Action, Record ID, Timestamp, Details

**Recorded Actions:**
- Login (user login events)
- task_create (task creation)
- task_update (task updates)
- report_submit (weekly report submission)
- report_approve (report approval)
- report_return (report returned for correction)
- import (Excel/CSV import)
- export (report export)
- user_create (user account creation)
- user_update (user account update)
- user_deactivate (user deactivation)
- admin_correction (administrator record correction)

## 8. SETTINGS

Application configuration settings.

| Column | Header | Description |
|--------|--------|-------------|
| A | Setting Key | Configuration key name |
| B | Setting Value | Configuration value |

**Row 1 (Header):** Setting Key, Setting Value

**Example Settings:**
- `weekly_week`: Current reporting week number
- `app_name`: "Employee Weekly Task Reporting System"
- `date_format`: "yyyy-MM-dd"
- `csv_import_format`: "auto-detect"

---

### Date Format Convention

All dates use the format: `yyyy-MM-dd` (e.g., 2024-01-15)

Week numbers are calculated starting from the first Monday of the year, following ISO-like week numbering.

### Unique ID Formats

- **Users:** Email addresses (Google Workspace identities)
- **Tasks:** TASK-YYYYMMDD-HHMMSS format
- **Updates:** UPD-YYYYMMDD-HHMMSS format
- **Submissions:** SUB-YYYYMMDD-HHMMSS format
- **Audits:** AUD-YYYYMMDD-HHMMSS format
- **Companies:** CO-XXX format
- **Departments:** DEPT-XXX format

### Validation Rules

1. **Duplicate Prevention:**
   - User emails must be unique in the USERS worksheet
   - Company IDs must be unique in the COMPANIES worksheet
   - Department IDs must be unique in the DEPARTMENTS worksheet
   - Task IDs must be unique in the TASKS worksheet

2. **Reference Validation:**
   - Task's Employee ID must exist in USERS worksheet
   - Task's Company must match a Company in COMPANIES worksheet (or be valid)
   - Task's Department must exist in DEPARTMENTS worksheet
   - Weekly update's Task ID must exist in TASKS worksheet

3. **Status Progression:**
   - Tasks progress: Not Started → In Progress → Pending → Completed / On Hold
   - Submissions progress: Draft → Submitted → Under Review → Returned → Approved
   - Completed tasks cannot have progress updates appended

4. **Mandatory Field Validation:**
   - USERS: Email, Name, Role are required
   - COMPANIES: Company ID, Company Name are required
   - DEPARTMENTS: Department ID, Department Name, Company ID are required
   - TASKS: Task ID, Employee ID, Task Title are required
   - WEEKLY_SUBMISSIONS: Submission ID, Task ID, Employee ID, Reporting Week are required

### Spreadsheet Configuration

The master spreadsheet ID should be stored in:
- **Apps Script Script Properties** (not in publicly accessible frontend code)
- Key: `SPREADSHEET_ID`
- Set automatically by running `initializeApp()` or manually configured

The spreadsheet ID is never exposed as a substitute for authentication. All backend operations validate the current user's permissions before reading or modifying records.