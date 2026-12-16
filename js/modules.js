/* js/modules.js – configuration for all 33 modules.
 * The generic CRUD screen (crud.js) is built entirely from this config,
 * so adding a module here gives it a full screen: list, search, filter,
 * sort, pagination, detail, create, update, delete (or cancel/reverse). */

/* field helper: F(name, label, type, extra) */
function F(name, label, type, extra) {
  return Object.assign({ name: name, label: label, type: type || 'text' }, extra || {});
}

const MODULE_GROUPS = [
  { name: 'People', keys: ['students', 'parents', 'teachers', 'admissions', 'usersRoles'] },
  { name: 'Academic', keys: ['classes', 'subjects', 'timetable', 'homework', 'exams', 'marks', 'certificates'] },
  { name: 'Attendance', keys: ['studentAttendance', 'staffAttendance'] },
  { name: 'Fees & Finance', keys: ['feeStructures', 'feeChallans', 'feePayments', 'scholarships', 'expenses', 'payroll'] },
  { name: 'Operations', keys: ['libraryBooks', 'transportRoutes', 'hostels', 'events', 'notifications', 'contactMessages'] },
  { name: 'SaaS & Admin', keys: ['branches', 'settings', 'tenants', 'plans', 'subscriptions', 'subscriptionPayments', 'auditLog'] }
];

const MODULES = {
  students: {
    title: 'Students', fields: [
      F('name', 'Full name', 'text', { required: true }),
      F('class', 'Class', 'select', { required: true, options: ['Class 9', 'Class 10', 'Class 11', 'Class 12'] }),
      F('section', 'Section', 'select', { required: true, options: ['A', 'B'] }),
      F('rollNo', 'Roll no', 'number', { required: true }),
      F('gender', 'Gender', 'select', { options: ['Female', 'Male'] }),
      F('fatherName', 'Father name', 'text'),
      F('phone', 'Phone', 'text'),
      F('admissionDate', 'Admission date', 'date'),
      F('status', 'Status', 'select', { options: ['Active', 'Inactive'] })
    ],
    columns: ['name', 'class', 'section', 'rollNo', 'status'], filter: 'status', sort: 'name'
  },
  parents: {
    title: 'Parents', fields: [
      F('name', 'Name', 'text', { required: true }),
      F('student', 'Student', 'text', { required: true }),
      F('relation', 'Relation', 'select', { options: ['Father', 'Mother', 'Guardian'] }),
      F('phone', 'Phone', 'text'), F('email', 'Email', 'text')
    ],
    columns: ['name', 'student', 'relation', 'phone'], sort: 'name'
  },
  admissions: {
    title: 'Admissions', fields: [
      F('applicant', 'Applicant', 'text', { required: true }),
      F('class', 'Class', 'select', { required: true, options: ['Class 9', 'Class 10', 'Class 11', 'Class 12'] }),
      F('date', 'Date', 'date', { required: true }),
      F('phone', 'Phone', 'text'),
      F('status', 'Status', 'select', { options: ['Pending', 'Approved', 'Rejected'] })
    ],
    columns: ['applicant', 'class', 'date', 'status'], filter: 'status', sort: 'date'
  },
  classes: {
    title: 'Classes & Sections', fields: [
      F('name', 'Class name', 'text', { required: true }),
      F('sections', 'Sections', 'text', { required: true }),
      F('teacher', 'Class teacher', 'text')
    ],
    columns: ['name', 'sections', 'teacher'], sort: 'name'
  },
  subjects: {
    title: 'Subjects', fields: [
      F('name', 'Subject', 'text', { required: true }),
      F('code', 'Code', 'text', { required: true }),
      F('class', 'Class', 'select', { required: true, options: ['Class 9', 'Class 10', 'Class 11', 'Class 12'] })
    ],
    columns: ['name', 'code', 'class'], sort: 'name'
  },
  teachers: {
    title: 'Teachers', fields: [
      F('name', 'Name', 'text', { required: true }),
      F('subject', 'Subject', 'text', { required: true }),
      F('phone', 'Phone', 'text'), F('email', 'Email', 'text'),
      F('salary', 'Monthly salary (PKR)', 'number')
    ],
    columns: ['name', 'subject', 'phone', 'salary'], sort: 'name'
  },
  timetable: {
    title: 'Timetable', fields: [
      F('class', 'Class', 'select', { required: true, options: ['Class 9', 'Class 10', 'Class 11', 'Class 12'] }),
      F('section', 'Section', 'select', { options: ['A', 'B'] }),
      F('day', 'Day', 'select', { required: true, options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] }),
      F('period', 'Period', 'number', { required: true }),
      F('subject', 'Subject', 'text', { required: true }),
      F('teacher', 'Teacher', 'text')
    ],
    columns: ['class', 'day', 'period', 'subject', 'teacher'], sort: 'class'
  },
  studentAttendance: {
    title: 'Student Attendance', fields: [
      F('student', 'Student', 'text', { required: true }),
      F('class', 'Class', 'text', { required: true }),
      F('date', 'Date', 'date', { required: true }),
      F('status', 'Status', 'select', { required: true, options: ['Present', 'Absent', 'Leave'] })
    ],
    columns: ['student', 'class', 'date', 'status'], filter: 'status', sort: 'date'
  },
  staffAttendance: {
    title: 'Staff Attendance', fields: [
      F('staff', 'Staff member', 'text', { required: true }),
      F('date', 'Date', 'date', { required: true }),
      F('status', 'Status', 'select', { required: true, options: ['Present', 'Absent', 'Leave'] })
    ],
    columns: ['staff', 'date', 'status'], filter: 'status', sort: 'date'
  },
  homework: {
    title: 'Homework', fields: [
      F('title', 'Title', 'text', { required: true }),
      F('class', 'Class', 'text', { required: true }),
      F('subject', 'Subject', 'text', { required: true }),
      F('dueDate', 'Due date', 'date', { required: true }),
      F('teacher', 'Teacher', 'text')
    ],
    columns: ['title', 'class', 'subject', 'dueDate'], sort: 'dueDate'
  },
  exams: {
    title: 'Exams', fields: [
      F('title', 'Exam title', 'text', { required: true }),
      F('class', 'Class', 'text', { required: true }),
      F('term', 'Term', 'select', { options: ['Mid Term', 'Final Term', 'Monthly'] }),
      F('startDate', 'Start date', 'date', { required: true }),
      F('endDate', 'End date', 'date')
    ],
    columns: ['title', 'class', 'term', 'startDate'], sort: 'startDate'
  },
  marks: {
    title: 'Marks & Result Cards', fields: [
      F('exam', 'Exam', 'text', { required: true }),
      F('student', 'Student', 'text', { required: true }),
      F('subject', 'Subject', 'text', { required: true }),
      F('total', 'Total marks', 'number', { required: true }),
      F('obtained', 'Obtained marks', 'number', { required: true })
    ],
    columns: ['student', 'exam', 'subject', 'obtained', 'total'], sort: 'student'
  },
  feeStructures: {
    title: 'Fee Structures', fields: [
      F('class', 'Class', 'select', { required: true, options: ['Class 9', 'Class 10', 'Class 11', 'Class 12'] }),
      F('monthlyFee', 'Monthly fee (PKR)', 'number', { required: true }),
      F('admissionFee', 'Admission fee (PKR)', 'number'),
      F('examFee', 'Exam fee (PKR)', 'number')
    ],
    columns: ['class', 'monthlyFee', 'admissionFee', 'examFee'], sort: 'class'
  },
  feeChallans: {
    title: 'Fee Challans', immutable: true, defaultStatus: 'Unpaid', fields: [
      F('student', 'Student', 'text', { required: true }),
      F('class', 'Class', 'text', { required: true }),
      F('month', 'Month', 'text', { required: true }),
      F('amount', 'Amount (PKR)', 'number', { required: true }),
      F('issueDate', 'Issue date', 'date'),
      F('dueDate', 'Due date', 'date'),
      F('status', 'Status', 'select', { options: ['Unpaid', 'Paid', 'Cancelled', 'Reversed'] })
    ],
    columns: ['student', 'month', 'amount', 'dueDate', 'status'], filter: 'status', sort: 'dueDate'
  },
  feePayments: {
    title: 'Fee Payments', immutable: true, defaultStatus: 'Paid', fields: [
      F('student', 'Student', 'text', { required: true }),
      F('challan', 'Challan', 'text'),
      F('amount', 'Amount (PKR)', 'number', { required: true }),
      F('date', 'Payment date', 'date', { required: true }),
      F('method', 'Method', 'select', { options: ['Cash', 'Bank'] }),
      F('status', 'Status', 'select', { options: ['Paid', 'Cancelled', 'Reversed'] }),
      F('reason', 'Cancel/reverse reason', 'textarea')
    ],
    columns: ['student', 'amount', 'date', 'method', 'status'], filter: 'status', sort: 'date'
  },
  scholarships: {
    title: 'Scholarships & Discounts', fields: [
      F('student', 'Student', 'text', { required: true }),
      F('type', 'Type', 'select', { required: true, options: ['Merit', 'Need based', 'Sibling discount'] }),
      F('percent', 'Discount %', 'number', { required: true }),
      F('reason', 'Reason', 'text')
    ],
    columns: ['student', 'type', 'percent'], sort: 'student'
  },
  libraryBooks: {
    title: 'Library Books', fields: [
      F('title', 'Title', 'text', { required: true }),
      F('author', 'Author', 'text', { required: true }),
      F('isbn', 'ISBN', 'text'),
      F('copies', 'Copies', 'number', { required: true }),
      F('available', 'Available', 'number')
    ],
    columns: ['title', 'author', 'copies', 'available'], sort: 'title'
  },
  transportRoutes: {
    title: 'Transport Routes', fields: [
      F('route', 'Route', 'text', { required: true }),
      F('driver', 'Driver', 'text', { required: true }),
      F('vehicle', 'Vehicle no.', 'text'),
      F('fare', 'Monthly fare (PKR)', 'number')
    ],
    columns: ['route', 'driver', 'vehicle', 'fare'], sort: 'route'
  },
  hostels: {
    title: 'Hostel', fields: [
      F('name', 'Hostel name', 'text', { required: true }),
      F('capacity', 'Capacity', 'number', { required: true }),
      F('occupied', 'Occupied', 'number'),
      F('warden', 'Warden', 'text')
    ],
    columns: ['name', 'capacity', 'occupied', 'warden'], sort: 'name'
  },
  certificates: {
    title: 'Certificates', immutable: true, defaultStatus: 'Issued', fields: [
      F('student', 'Student', 'text', { required: true }),
      F('type', 'Type', 'select', { required: true, options: ['Character Certificate', 'Bonafide Certificate', 'Leaving Certificate'] }),
      F('issueDate', 'Issue date', 'date', { required: true }),
      F('status', 'Status', 'select', { options: ['Issued', 'Cancelled', 'Reversed'] })
    ],
    columns: ['student', 'type', 'issueDate', 'status'], filter: 'status', sort: 'issueDate'
  },
  events: {
    title: 'Events & Notices', fields: [
      F('title', 'Title', 'text', { required: true }),
      F('date', 'Date', 'date', { required: true }),
      F('type', 'Type', 'select', { options: ['Event', 'Meeting', 'Holiday', 'Notice'] }),
      F('details', 'Details', 'textarea')
    ],
    columns: ['title', 'date', 'type'], sort: 'date'
  },
  expenses: {
    title: 'Expenses', immutable: true, defaultStatus: 'Paid', fields: [
      F('title', 'Expense', 'text', { required: true }),
      F('category', 'Category', 'select', { required: true, options: ['Utilities', 'Academics', 'Transport', 'Salaries', 'Maintenance', 'Other'] }),
      F('amount', 'Amount (PKR)', 'number', { required: true }),
      F('date', 'Date', 'date', { required: true }),
      F('status', 'Status', 'select', { options: ['Paid', 'Cancelled', 'Reversed'] }),
      F('reason', 'Cancel/reverse reason', 'textarea')
    ],
    columns: ['title', 'category', 'amount', 'date', 'status'], filter: 'status', sort: 'date'
  },
  payroll: {
    title: 'Payroll', immutable: true, defaultStatus: 'Paid', fields: [
      F('staff', 'Staff member', 'text', { required: true }),
      F('month', 'Month', 'text', { required: true }),
      F('basic', 'Basic salary (PKR)', 'number', { required: true }),
      F('deductions', 'Deductions (PKR)', 'number'),
      F('net', 'Net pay (PKR)', 'number'),
      F('date', 'Payment date', 'date'),
      F('status', 'Status', 'select', { options: ['Paid', 'Cancelled', 'Reversed'] }),
      F('reason', 'Cancel/reverse reason', 'textarea')
    ],
    columns: ['staff', 'month', 'net', 'date', 'status'], filter: 'status', sort: 'date'
  },
  usersRoles: {
    title: 'Users & Roles', fields: [
      F('name', 'Name', 'text', { required: true }),
      F('email', 'Email', 'text', { required: true }),
      F('role', 'Role', 'select', { required: true, options: ['Admin', 'Teacher', 'Student', 'Parent'] }),
      F('status', 'Status', 'select', { options: ['Active', 'Inactive'] })
    ],
    columns: ['name', 'email', 'role', 'status'], filter: 'role', sort: 'name'
  },
  branches: {
    title: 'Branches', fields: [
      F('name', 'Branch', 'text', { required: true }),
      F('city', 'City', 'text', { required: true }),
      F('students', 'Students', 'number'),
      F('phone', 'Phone', 'text')
    ],
    columns: ['name', 'city', 'students'], sort: 'name'
  },
  settings: {
    title: 'Settings', fields: [
      F('key', 'Setting', 'text', { required: true }),
      F('value', 'Value', 'text', { required: true })
    ],
    columns: ['key', 'value'], sort: 'key'
  },
  notifications: {
    title: 'Notifications', fields: [
      F('title', 'Title', 'text', { required: true }),
      F('audience', 'Audience', 'select', { options: ['All', 'Teachers', 'Parents', 'Students'] }),
      F('date', 'Date', 'date', { required: true }),
      F('status', 'Status', 'select', { options: ['Draft', 'Sent'] })
    ],
    columns: ['title', 'audience', 'date', 'status'], filter: 'status', sort: 'date'
  },
  auditLog: {
    title: 'Audit Log', readOnly: true, fields: [
      F('time', 'Time', 'text'), F('user', 'User', 'text'),
      F('action', 'Action', 'text'), F('module', 'Module', 'text'), F('detail', 'Detail', 'text')
    ],
    columns: ['time', 'user', 'action', 'module', 'detail'], sort: 'time', sortDesc: true
  },
  contactMessages: {
    title: 'Contact Messages', fields: [
      F('name', 'Name', 'text', { required: true }),
      F('email', 'Email', 'text', { required: true }),
      F('subject', 'Subject', 'text', { required: true }),
      F('message', 'Message', 'textarea', { required: true }),
      F('date', 'Date', 'date'),
      F('status', 'Status', 'select', { options: ['New', 'Read', 'Replied'] })
    ],
    columns: ['name', 'subject', 'date', 'status'], filter: 'status', sort: 'date'
  },
  tenants: {
    title: 'Tenants', fields: [
      F('name', 'School / tenant', 'text', { required: true }),
      F('domain', 'Domain', 'text'),
      F('plan', 'Plan', 'select', { options: ['Starter', 'Growth', 'Campus'] }),
      F('status', 'Status', 'select', { options: ['Active', 'Inactive'] })
    ],
    columns: ['name', 'domain', 'plan', 'status'], filter: 'plan', sort: 'name'
  },
  plans: {
    title: 'Plans', fields: [
      F('name', 'Plan', 'text', { required: true }),
      F('price', 'Price (PKR)', 'number', { required: true }),
      F('period', 'Period', 'select', { options: ['month', 'year'] }),
      F('students', 'Students included', 'text'),
      F('features', 'Features', 'textarea')
    ],
    columns: ['name', 'price', 'period', 'students'], sort: 'price'
  },
  subscriptions: {
    title: 'Subscriptions', immutable: true, defaultStatus: 'Active', fields: [
      F('tenant', 'Tenant', 'text', { required: true }),
      F('plan', 'Plan', 'select', { required: true, options: ['Starter', 'Growth', 'Campus'] }),
      F('startDate', 'Start date', 'date', { required: true }),
      F('endDate', 'End date', 'date', { required: true }),
      F('status', 'Status', 'select', { options: ['Active', 'Cancelled', 'Reversed'] }),
      F('reason', 'Cancel/reverse reason', 'textarea')
    ],
    columns: ['tenant', 'plan', 'endDate', 'status'], filter: 'status', sort: 'endDate'
  },
  subscriptionPayments: {
    title: 'Subscription Payments', immutable: true, defaultStatus: 'Paid', fields: [
      F('tenant', 'Tenant', 'text', { required: true }),
      F('plan', 'Plan', 'text', { required: true }),
      F('amount', 'Amount (PKR)', 'number', { required: true }),
      F('month', 'Month', 'text', { required: true }),
      F('date', 'Date', 'date', { required: true }),
      F('method', 'Method', 'select', { options: ['Cash', 'Bank', 'Card'] }),
      F('status', 'Status', 'select', { options: ['Paid', 'Cancelled', 'Reversed'] }),
      F('reason', 'Cancel/reverse reason', 'textarea')
    ],
    columns: ['tenant', 'month', 'amount', 'date', 'status'], filter: 'status', sort: 'date'
  }
};