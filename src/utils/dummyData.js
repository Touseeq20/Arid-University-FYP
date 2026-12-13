export const ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
};

export const CATEGORIES = [
  { id: 'academic', label: 'Academic', icon: 'book' },
  { id: 'it_support', label: 'IT Support', icon: 'monitor' },
  { id: 'hostel', label: 'Hostel', icon: 'home' },
  { id: 'finance', label: 'Finance', icon: 'dollar-sign' },
  { id: 'administration', label: 'Administration', icon: 'users' },
];

export const PRIORITIES = {
  LOW: { label: 'Low', color: '#10B981', level: 1 },
  MEDIUM: { label: 'Medium', color: '#F59E0B', level: 2 },
  HIGH: { label: 'High', color: '#EF4444', level: 3 },
  CRITICAL: { label: 'Critical', color: '#7F1D1D', level: 4 },
};

export const STATUSES = {
  PENDING: { label: 'Pending', color: '#64748B' },
  IN_PROGRESS: { label: 'In Progress', color: '#3B82F6' },
  RESOLVED: { label: 'Resolved', color: '#10B981' },
  REJECTED: { label: 'Rejected', color: '#EF4444' },
};

export const DUMMY_USERS = [
  {
    id: '1',
    name: 'John Student',
    email: 'student@uni.edu',
    password: 'password123',
    role: ROLES.STUDENT,
  },
  {
    id: '2',
    name: 'Admin User',
    email: 'admin@uni.edu',
    password: 'password123',
    role: ROLES.ADMIN,
  },
];

export const DUMMY_COMPLAINTS = [
  {
    id: '1',
    studentId: '1',
    studentName: 'John Student',
    title: 'WiFi not working in hostel block B',
    description: 'The internet has been down for 3 days. I cannot complete my assignments.',
    category: 'IT Support',
    priority: 'High',
    status: 'Pending',
    createdAt: '2024-05-10T10:00:00Z',
    replies: [],
  },
  {
    id: '2',
    studentId: '1',
    studentName: 'John Student',
    title: 'Late fee issue',
    description: 'I paid my fee on time but still got charged with late fee.',
    category: 'Finance',
    priority: 'Medium',
    status: 'In Progress',
    createdAt: '2024-05-11T14:30:00Z',
    replies: [
      {
        id: 'r1',
        sender: 'Admin',
        message: 'We are looking into your payment records. Please wait for 24 hours.',
        createdAt: '2024-05-12T09:00:00Z',
      },
    ],
  },
  {
    id: '3',
    studentId: '3',
    studentName: 'Sarah Miller',
    title: 'Library AC noise',
    description: 'The AC in the quiet zone is making a very loud noise.',
    category: 'Administration',
    priority: 'Low',
    status: 'Resolved',
    createdAt: '2024-05-08T11:00:00Z',
    replies: [
      {
        id: 'r2',
        sender: 'Admin',
        message: 'The AC has been repaired. Thank you for reporting.',
        createdAt: '2024-05-09T16:00:00Z',
      },
    ],
  },
];
