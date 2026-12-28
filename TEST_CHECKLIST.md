# Test Checklist - Employee Weekly Task Reporting System

This comprehensive test checklist covers all required functionality for the three user roles: Employee, Manager, and Administrator.

---

## EMPLOYEE TESTS

### Login & Authentication
- [ ] Employee can login with valid Google Workspace email
- [ ] Login redirects to dashboard based on role
- [ ] Invalid email shows appropriate error
- [ ] Session persists across page reloads (localStorage)
- [ ] Logout clears session and returns to login page

### My Tasks
- [ ] Employee can view their assigned tasks
- [ ] Task cards show correct progress bars
- [ ] Priority badges display correctly (Low/Medium/High/Critical)
- [ ] Status badges display correctly with proper coloring
- [ ] Filter tasks by status: Not Started, In Progress, Pending, Completed, On Hold
- [ ] Add New Task modal opens and functions
- [ ] Update task progress modifies existing task (not create duplicate)
- [ ] Update task status modifies existing task
- [ ] Progress percentage is 0-100, validates input
- [ ] Task can be marked as Completed
- [ ] Completed tasks show correct status

### Weekly Report
- [ ] Employee can access Weekly Report page
- [ ] Weekly update submission form displays task options
- [ ] Progress percentage input accepts 0-100
- [ ] Work completed text area functions
- [ ] Work remaining text area functions
- [ ] Challenges or blockers text area functions
- [ ] Next week plan text area functions
- [ ] Submit weekly report button works
- [ ] Submission status shows: Draft, Submitted, Under Review, Returned, Approved
- [ ] Previous submissions history displays
- [ ] Historical updates preserved (never overwritten)
- [ ] Can submit report in Draft status
- [ ] Can re-submit after Returned status

### Profile and Settings
- [ ] Profile page accessible
- [ ] Logout functionality works
- [ ] User information displays correctly

---

## MANAGER TESTS

### Login & Authentication
- [ ] Manager can login with valid Google Workspace email
- [ ] Manager redirected to appropriate dashboard
- [ ] Role determination works correctly

### Team Reports
- [ ] Manager can access Team Reports page
- [ ] Filter by reporting week works
- [ ] Filter by company works
- [ ] Filter by department works
- [ ] Filter by employee works
- [ ] Filter by status (Draft, Submitted, Under Review, Returned, Approved) works
- [ ] Filter by priority (Low, Medium, High, Critical) works
- [ ] Report cards display correctly
- [ ] View submission details opens properly
- [ ] Approve submission changes status to Approved
- [ ] Return for Correction changes status to Returned and sends to employee
- [ ] Multiple submissions can be processed in sequence

### Employee Management (Own Team)
- [ ] Manager can view employees in their department
- [ ] Employee task counts display correctly
- [ ] Submission status shows per employee

### Dashboard
- [ ] Manager dashboard displays:
  - [ ] Total team tasks
  - [ ] Completed tasks count
  - [ ] In-progress tasks count
  - [ ] Pending tasks count
  - [ ] Overdue tasks count
  - [ ] Employee-wise progress
  - [ ] Weekly submissions count
  - [ ] Team completion percentage
- [ ] All figures calculated from actual Google Sheets records
- [ ] Chart.js visualizations display correctly

### Export Reports
- [ ] Export to Excel (.xlsx) generates valid file
- [ ] Export to PDF generates readable file
- [ ] Individual employee report export works
- [ ] Team weekly report export works
- [ ] Filters apply before export

---

## ADMINISTRATOR TESTS

### Login & Authentication
- [ ] Administrator can login with valid Google Workspace email
- [ ] Admin redirected to full dashboard
- [ ] All pages accessible (role-based visibility)

### Employee Management
- [ ] Create new employee account works
  - [ ] Email format validated
  - [ ] Name required
  - [ ] Role selection works
  - [ ] Company assignment works
  - [ ] Department assignment works
  - [ ] Manager email optional
- [ ] Edit existing employee works
- [ ] Deactivate employee works
- [ ] Deactivated user cannot login
- [ ] Employee list shows role badges
- [ ] Company and department assignments display correctly

### Company Management
- [ ] Create new company works
- [ ] Company ID must be unique
- [ ] Edit company information works
- [ ] Deactivate company works
- [ ] Employee/department counts display per company
- [ ] Company dropdown/selector works in other pages

### Department Management
- [ ] Create new department works
- [ ] Department ID must be unique
- [ ] Company assignment works
- [ ] Manager email assignment works
- [ ] Edit department information works
- [ ] Employee count per department displays
- [ ] Company name retrieves correctly for departments

### Excel Import
- [ ] Excel import page accessible
- [ ] File upload (.xlsx or .csv) works
- [ ] Data parses correctly from uploaded file
- [ ] Column mapping preview displays
- [ ] Mandatory field validation works:
  - [ ] Email validation
  - [ ] Name validation
  - [ ] Role validation
  - [ ] Company/department reference validation
- [ ] Duplicate record identification works
- [ ] Validation errors display correctly
- [ ] Confirm import saves valid records
- [ ] Import activity logged in AUDIT_LOG
- [ ] Invalid records not silently ignored
- [ ] Original employee information preserved

### Reports and Export (Company-Wide)
- [ ] All report types accessible:
  - [ ] Individual employee weekly report
  - [ ] Manager team weekly report
  - [ ] Company-wide weekly report
  - [ ] Pending task report
  - [ ] Overdue task report
  - [ ] Completed task report
- [ ] All filter options work:
  - [ ] Reporting week filter
  - [ ] Company filter
  - [ ] Department filter
  - [ ] Employee filter
  - [ ] Task status filter
  - [ ] Priority filter
- [ ] Export to Excel (.xlsx) generates valid file with data
- [ ] Export to PDF generates readable report
- [ ] Company-wide reports include all relevant data
- [ ] Reports are readable and suitable for management sharing

### Dashboard
- [ ] Administrator dashboard displays:
  - [ ] Total employees count
  - [ ] Total companies count
  - [ ] Total departments count
  - [ ] Total tasks count
  - [ ] Completed tasks count
  - [ ] In-progress tasks count
  - [ ] Pending tasks count
  - [ ] Overdue tasks count
  - [ ] Company-wise task distribution
  - [ ] Department-wise task distribution
  - [ ] Employee-wise performance
  - [ ] Weekly reporting summary
- [ ] All figures calculated from actual Google Sheets records
- [ ] Chart.js visualizations display correctly for all categories

### Audit History
- [ ] Audit History page accessible
- [ ] Filter by action type works:
  - [ ] Login
  - [ ] task_create
  - [ ] report_submit
  - [ ] report_approve
  - [ ] report_return
  - [ ] import
  - [ ] export
  - [ ] user_create
  - [ ] user_update
  - [ ] user_deactivate
  - [ ] admin_correction
- [ ] Filter by user email works
- [ ] Filter by time range works
- [ ] Filter by record ID works
- [ ] Audit entries display with correct format:
  - [ ] Audit ID
  - [ ] User Email
  - [ ] Action
  - [ ] Record ID
  - [ ] Timestamp
  - [ ] Details
- [ ] Recent entries retrievable (last 50)
- [ ] Audit counts by type display correctly

### Profile and Settings
- [ ] Administrator settings accessible
- [ ] Application configuration manageable

---

## CROSS-ROLE TESTS

### Permission Enforcement
- [ ] Employee cannot access Employee Management page
- [ ] Employee cannot access Company Management page
- [ ] Employee cannot access Department Management page
- [ ] Employee cannot access Excel Import page
- [ ] Manager cannot access full Company Management
- [ ] Manager cannot access full Department Management
- [ ] Administrator has access to all pages
- [ ] Permissions enforced in backend (Google Apps Script), not just frontend hiding
- [ ] Frontend does not expose administrative functions

### Data Isolation
- [ ] Employee can only view their own tasks
- [ ] Manager can view only their team's tasks/employees
- [ ] Administrator can view all data
- [ ] Cross-role data access prevention verified

### Excel/CSV Import/Export
- [ ] Employee can import Excel files (admin feature, but test UI flow)
- [ ] CSV files parse correctly
- [ ] Excel export generates valid .xlsx files
- [ ] PDF export generates readable documents
- [ ] Export formats preserve formatting and data integrity

### Dashboard Calculations
- [ ] Status counts match Google Sheets data
- [ ] Priority distribution matches Google Sheets data
- [ ] Progress percentages calculated correctly
- [ ] Overdue task detection works based on target dates
- [ ] Employee counts match USERS worksheet
- [ ] Company/department distributions accurate

### Weekly Reporting History
- [ ] Multiple weekly updates for same task accumulate (not overwrite)
- [ ] Submission status workflow: Draft → Submitted → Under Review → Returned → Approved
- [ ] Returned reports can be re-submitted by employee
- [ ] Approved reports maintain status (not changed by subsequent submissions)

### Mobile Responsiveness
- [ ] Application works on desktop (full width)
- [ ] Application works on tablet (responsive breakpoints)
- [ ] Application works on mobile (small screens)
- [ ] Sidebar collapses/hides appropriately on mobile
- [ ] Navigation accessible on all screen sizes
- [ ] Task cards and forms readable without horizontal scrolling
- [ ] Buttons and touch targets are appropriate size for mobile

### Concurrent & Edge Cases
- [ ] Multiple users can access system simultaneously
- [ ] LockService prevents conflicting spreadsheet writes (tested conceptually)
- [ ] Duplicate ID prevention works (unique emails, task IDs, etc.)
- [ ] Invalid data rejection (bad email format, missing mandatory fields)
- [ ] Boundary conditions: progress at 0% and 100%
- [ ] Boundary conditions: task status transitions
- [ ] Empty state handling (no tasks, no reports, etc.)

### Google Apps Script Specific
- [ ] doGet dispatcher handles all action parameters
- [ ] checkPermission validates before every operation
- [ ] LockService implemented for critical writes (review Code.gs)
- [ ] Sample data initialization works on first run
- [ ] Spreadsheet structure creation works if worksheets don't exist
- [ ] Error handling returns consistent JSON responses
- [ ] All backend functions validate user permissions

---

## TEST DATA

### Sample Employee Accounts (created by initializeApp())
| Email | Name | Role | Company | Department | Manager |
|-------|------|------|---------|------------|---------|
| john.smith@company.com | John Smith | manager | TechCorp | Engineering | (none) |
| sarah.johnson@company.com | Sarah Johnson | employee | TechCorp | Engineering | john.smith@company.com |
| mike.brown@company.com | Mike Brown | employee | DataSys | Finance | john.smith@company.com |

### Sample Tasks (created by initializeApp())
| Task ID | Employee | Title | Priority | Status | Progress |
|---------|----------|-------|----------|--------|----------|
| TASK-001 | John Smith | Update company website | High | In Progress | 45% |
| TASK-002 | Sarah Johnson | Prepare quarterly report | Critical | Not Started | 0% |

### Sample Weekly Submissions
- Test submitting weekly reports as sarah.johnson@company.com
- Test manager reviewing and approving/returning
- Test historical update preservation

---

## SIGN-OFF

All test cases must pass before the application is considered complete. Document any failures or issues encountered during testing, and resolve them before final delivery.

If any test cannot be fully satisfied due to Google service quotas or account policy limitations, document the limitation in INSTALLATION.md and provide workarounds or configuration recommendations.