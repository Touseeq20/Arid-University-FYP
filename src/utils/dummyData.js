export const ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
};

// Complaint categories used by the AI classifier and admin filters.
export const CATEGORIES = [
  'Academic Issues',
  'Examination & Results',
  'Fee & Financial Issues',
  'Faculty & Staff Complaints',
  'Administrative Issues',
  'IT & Technical Support',
  'Hostel & Accommodation',
  'Transport',
  'Facilities & Maintenance',
  'Harassment & Disciplinary Issues',
  'Other',
];

export const PRIORITIES = {
  Low: { label: 'Low', color: '#10B981', level: 1 },
  Medium: { label: 'Medium', color: '#F59E0B', level: 2 },
  High: { label: 'High', color: '#EF4444', level: 3 },
  Critical: { label: 'Critical', color: '#7F1D1D', level: 4 },
};

export const PRIORITY_ORDER = ['Low', 'Medium', 'High', 'Critical'];

// Critical/High are surfaced first in the admin dashboard.
export const URGENT_PRIORITIES = ['Critical', 'High'];

export const isUrgentPriority = (priority) =>
  URGENT_PRIORITIES.includes(priority);

export const isOpenStatus = (status) =>
  !CLOSED_STATUSES.includes(normalizeStatus(status));

// Critical/High are shown first in admin sorting.
export const PRIORITY_SORT_ORDER = ['Critical', 'High', 'Medium', 'Low'];

export const STATUSES = {
  SUBMITTED: { label: 'New', color: '#6366F1' },
  UNDER_REVIEW: { label: 'Under Review', color: '#F59E0B' },
  IN_PROGRESS: { label: 'In Progress', color: '#3B82F6' },
  RESOLVED: { label: 'Resolved', color: '#10B981' },
  REJECTED: { label: 'Rejected', color: '#EF4444' },
};

export const STATUS_LIST = [
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
  'Rejected',
];

export const CLOSED_STATUSES = ['Resolved', 'Rejected'];

export const DEPARTMENTS = [
  'Computer Science',
  'Software Engineering',
  'Electrical Engineering',
  'Business Administration',
  'Mathematics',
  'Physics',
  'English',
  'Other',
];

export const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

// Default department that handles each complaint category.
export const CATEGORY_DEPARTMENTS = {
  'Academic Issues': 'Academic Office',
  'Examination & Results': 'Examination Cell',
  'Fee & Financial Issues': 'Finance Office',
  'Faculty & Staff Complaints': 'Student Affairs',
  'Administrative Issues': 'Registrar Office',
  'IT & Technical Support': 'IT Department',
  'Hostel & Accommodation': 'Hostel Administration',
  Transport: 'Transport Office',
  'Facilities & Maintenance': 'Facilities Management',
  'Harassment & Disciplinary Issues': 'Student Affairs',
  Other: 'Registrar Office',
};

export const ASSIGNABLE_DEPARTMENTS = [
  'IT Department',
  'Academic Office',
  'Examination Cell',
  'Hostel Administration',
  'Finance Office',
  'Registrar Office',
  'Facilities Management',
  'Transport Office',
  'Student Affairs',
];

// Legacy values from earlier versions are mapped to the new taxonomy.
const CATEGORY_ALIASES = {
  Academic: 'Academic Issues',
  'IT Support': 'IT & Technical Support',
  Hostel: 'Hostel & Accommodation',
  Finance: 'Fee & Financial Issues',
  Administration: 'Administrative Issues',
};

const STATUS_ALIASES = {
  Pending: 'Submitted',
  Open: 'Submitted',
  'Pending Review': 'Under Review',
  UnderReview: 'Under Review',
  InProgress: 'In Progress',
};

export const normalizeCategory = (category) => {
  const raw = String(category || '').trim();
  if (!raw) return 'Other';
  const mapped = CATEGORY_ALIASES[raw] || raw;
  return (
    CATEGORIES.find((c) => c.toLowerCase() === mapped.toLowerCase()) || 'Other'
  );
};

export const normalizeStatus = (status) => {
  const raw = String(status || '').trim();
  if (!raw) return 'Submitted';
  const mapped = STATUS_ALIASES[raw] || raw;
  return (
    STATUS_LIST.find((s) => s.toLowerCase() === mapped.toLowerCase()) ||
    'Submitted'
  );
};

export const getStatusConfig = (status) => {
  const label = normalizeStatus(status);
  const key = label.toUpperCase().replace(/ /g, '_');
  return STATUSES[key] || STATUSES.SUBMITTED;
};

export const getPriorityConfig = (priority) =>
  PRIORITIES[priority] || PRIORITIES.Low;

export const priorityRank = (priority) =>
  PRIORITIES[priority]?.level || 0;

export const formatDate = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatDateTime = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDuration = (startIso, endIso) => {
  if (!startIso || !endIso) return '';
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime();
  if (!Number.isFinite(ms) || ms < 0) return '';
  const totalMinutes = Math.floor(ms / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${Math.max(minutes, 1)}m`;
};

export const initialsOf = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || '?';

// Human-friendly reference number shown on complaint screens.
export const complaintRef = (complaintOrId = '', complaintNo) => {
  const no =
    typeof complaintOrId === 'object' && complaintOrId
      ? complaintOrId.complaintNo ?? complaintOrId.complaint_no
      : complaintNo;
  if (no !== undefined && no !== null && no !== '') {
    return `CMP-${String(no).padStart(4, '0')}`;
  }
  const id =
    typeof complaintOrId === 'object' && complaintOrId ? complaintOrId.id : complaintOrId;
  const digits = String(id || '').replace(/\D/g, '');
  if (digits) return `CMP-${digits.slice(-6).padStart(4, '0')}`;
  const tail = String(id || '').slice(-6).toUpperCase();
  return tail ? `CMP-${tail}` : 'CMP-0000';
};
