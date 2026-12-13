import * as SQLite from 'expo-sqlite';
import { normalizeCategory } from '../utils/dummyData';

const DB_NAME = 'campuscare.db';

let dbPromise = null;

const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const nowIso = () => new Date().toISOString();

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

const PRIORITY_VALUES = ['Low', 'Medium', 'High', 'Critical'];

const safePriority = (value) =>
  PRIORITY_VALUES.includes(value) ? value : 'Medium';

/* ------------------------------------------------------------------ */
/* Schema + migrations + seed                                          */
/* ------------------------------------------------------------------ */

const createSchema = async (db) => {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT,
      office TEXT,
      roll_number TEXT,
      semester TEXT,
      phone TEXT,
      avatar TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      original_description TEXT,
      category TEXT NOT NULL,
      priority TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Submitted',
      assigned_department TEXT,
      ai_summary TEXT,
      ai_reason TEXT,
      ai_category TEXT,
      ai_priority TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (student_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS replies (
      id TEXT PRIMARY KEY,
      complaint_id TEXT NOT NULL,
      sender_id TEXT,
      sender_name TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS status_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id TEXT NOT NULL,
      status TEXT NOT NULL,
      changed_by TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      complaint_id TEXT,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_notifications_user
      ON notifications (user_id, is_read);
  `);
};

// Existing installs get the new columns and legacy values are upgraded.
const migrateSchema = async (db) => {
  const columns = await db.getAllAsync('PRAGMA table_info(complaints)');
  const names = new Set(columns.map((c) => c.name));

    const addColumn = async (name, definition) => {
    if (!names.has(name)) {
      await db.execAsync(`ALTER TABLE complaints ADD COLUMN ${definition}`);
    }
  };

  await addColumn('original_description', 'original_description TEXT');
  await addColumn('ai_summary', 'ai_summary TEXT');
  await addColumn('ai_category', 'ai_category TEXT');
  await addColumn('ai_priority', 'ai_priority TEXT');
  await addColumn('complaint_no', 'complaint_no INTEGER');

  // Backfill complaint numbers for existing rows (stable order by creation time).
  const missingNo = await db.getAllAsync(
    `SELECT id FROM complaints WHERE complaint_no IS NULL OR complaint_no = 0 ORDER BY created_at ASC, rowid ASC`
  );
  if (missingNo.length > 0) {
    const maxRow = await db.getFirstAsync('SELECT MAX(complaint_no) AS maxNo FROM complaints');
    let nextNo = Number(maxRow?.maxNo || 0) + 1;
    for (const row of missingNo) {
      await db.runAsync('UPDATE complaints SET complaint_no = ? WHERE id = ?', [nextNo, row.id]);
      nextNo += 1;
    }
  }

  await db.execAsync(
    `UPDATE complaints
     SET original_description = description
     WHERE original_description IS NULL OR original_description = ''`
  );

  await db.execAsync(
    `UPDATE complaints
     SET ai_summary = ai_reason
     WHERE (ai_summary IS NULL OR ai_summary = '')
       AND ai_reason IS NOT NULL AND ai_reason <> ''`
  );

  await db.execAsync(
    `UPDATE complaints SET category = CASE category
       WHEN 'Academic' THEN 'Academic Issues'
       WHEN 'IT Support' THEN 'IT & Technical Support'
       WHEN 'Hostel' THEN 'Hostel & Accommodation'
       WHEN 'Finance' THEN 'Fee & Financial Issues'
       WHEN 'Administration' THEN 'Administrative Issues'
       ELSE category END
     WHERE category IN ('Academic','IT Support','Hostel','Finance','Administration')`
  );

  await db.execAsync(
    `UPDATE complaints SET ai_category = category
     WHERE ai_category IS NULL OR ai_category = ''`
  );

  await db.execAsync(
    `UPDATE complaints SET ai_priority = priority
     WHERE ai_priority IS NULL OR ai_priority = ''`
  );

  await db.execAsync(
    `UPDATE complaints SET status = 'Submitted' WHERE status = 'Pending'`
  );
  await db.execAsync(
    `UPDATE status_history SET status = 'Submitted' WHERE status = 'Pending'`
  );
};

const insertNotification = async (
  db,
  { userId, complaintId = null, type, title, message }
) => {
  await db.runAsync(
    `INSERT INTO notifications (id, user_id, complaint_id, type, title, message, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
    [uid('ntf'), userId, complaintId, type, title, message, nowIso()]
  );
};

const seedIfEmpty = async (db) => {
  const row = await db.getFirstAsync('SELECT COUNT(*) AS count FROM users');
  if (row && row.count > 0) return;

  const admin = {
    id: 'admin_1',
    name: 'Dr. Ahmed Khan',
    email: 'admin@uni.edu',
    password: 'password123',
    role: 'admin',
    department: 'Registrar Office',
    office: 'Admin Block, Room 204',
    phone: '+92 300 1234567',
  };

  const students = [
    {
      id: 'student_1',
      name: 'John Student',
      email: 'student@uni.edu',
      password: 'password123',
      role: 'student',
      department: 'Computer Science',
      roll_number: 'CS-21-001',
      semester: '6',
      phone: '+92 301 1112223',
    },
    {
      id: 'student_2',
      name: 'Sarah Miller',
      email: 'sarah@uni.edu',
      password: 'password123',
      role: 'student',
      department: 'Business Administration',
      roll_number: 'BBA-22-045',
      semester: '4',
      phone: '+92 302 4445556',
    },
    {
      id: 'student_3',
      name: 'Ali Raza',
      email: 'ali@uni.edu',
      password: 'password123',
      role: 'student',
      department: 'Electrical Engineering',
      roll_number: 'EE-20-112',
      semester: '8',
      phone: '+92 303 7778889',
    },
  ];

  const insertUser = async (u) => {
    await db.runAsync(
      `INSERT INTO users (id, name, email, password, role, department, office, roll_number, semester, phone, avatar, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        u.id,
        u.name,
        u.email,
        u.password,
        u.role,
        u.department || null,
        u.office || null,
        u.roll_number || null,
        u.semester || null,
        u.phone || null,
        null,
        nowIso(),
      ]
    );
  };

  await insertUser(admin);
  for (const s of students) await insertUser(s);

  const complaints = [
    {
      id: 'cmp_1',
      student_id: 'student_1',
      title: 'WiFi outage in hostel block B',
      description:
        'The internet has been down for 3 days in hostel block B. I cannot complete my assignments or attend online classes.',
      category: 'IT & Technical Support',
      priority: 'High',
      status: 'Submitted',
      assigned_department: 'IT Department',
      ai_summary:
        'Hostel Block B internet has been down for three days, blocking assignments and online classes.',
      ai_reason: 'Prolonged network outage affecting studies',
      created_at: daysAgo(3),
    },
    {
      id: 'cmp_2',
      student_id: 'student_1',
      title: 'Late fee charged despite on-time payment',
      description:
        'I paid my semester fee on time but the portal still shows a late fee penalty. Please verify my payment records.',
      category: 'Fee & Financial Issues',
      priority: 'Medium',
      status: 'Under Review',
      assigned_department: 'Finance Office',
      ai_summary:
        'Student was charged a late fee despite paying semester dues on time; payment records need verification.',
      ai_reason: 'Billing discrepancy reported',
      created_at: daysAgo(5),
    },
    {
      id: 'cmp_3',
      student_id: 'student_2',
      title: 'Library AC making loud noise',
      description:
        'The air conditioner in the library quiet zone is making a very loud noise, making it impossible to study.',
      category: 'Facilities & Maintenance',
      priority: 'Low',
      status: 'Resolved',
      assigned_department: 'Facilities Management',
      ai_summary:
        'Loud noise from the library quiet-zone air conditioner is disturbing study sessions.',
      ai_reason: 'Noise disturbance from facility equipment',
      created_at: daysAgo(8),
    },
    {
      id: 'cmp_4',
      student_id: 'student_3',
      title: 'Lab equipment missing for electronics practical',
      description:
        'The electronics lab is missing several oscilloscopes and multimeters. Practical work for our batch is getting delayed.',
      category: 'Academic Issues',
      priority: 'High',
      status: 'In Progress',
      assigned_department: 'Academic Office',
      ai_summary:
        'Electronics lab is short of oscilloscopes and multimeters, delaying practical work.',
      ai_reason: 'Lab equipment shortage affecting coursework',
      created_at: daysAgo(2),
    },
    {
      id: 'cmp_5',
      student_id: 'student_2',
      title: 'Hostel mess food quality issue',
      description:
        'The food quality in the girls hostel mess has degraded over the past two weeks. Several students have fallen sick.',
      category: 'Hostel & Accommodation',
      priority: 'Critical',
      status: 'Submitted',
      assigned_department: 'Hostel Administration',
      ai_summary:
        'Girls hostel mess food quality has declined for two weeks and several students have fallen ill.',
      ai_reason: 'Health risk from poor food quality',
      created_at: daysAgo(1),
    },
  ];

  for (const c of complaints) {
    await db.runAsync(
      `INSERT INTO complaints
         (id, student_id, title, description, original_description, category, priority,
          status, assigned_department, ai_summary, ai_reason, ai_category, ai_priority,
          created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        c.id,
        c.student_id,
        c.title,
        c.description,
        c.description,
        c.category,
        c.priority,
        c.status,
        c.assigned_department,
        c.ai_summary,
        c.ai_reason,
        c.category,
        c.priority,
        c.created_at,
        c.created_at,
      ]
    );
    await db.runAsync(
      'INSERT INTO status_history (complaint_id, status, changed_by, created_at) VALUES (?, ?, ?, ?)',
      [c.id, 'Submitted', c.student_id, c.created_at]
    );
    if (c.status !== 'Submitted') {
      await db.runAsync(
        'INSERT INTO status_history (complaint_id, status, changed_by, created_at) VALUES (?, ?, ?, ?)',
        [c.id, c.status, 'admin_1', daysAgo(1)]
      );
    }
  }

  await db.runAsync(
    `INSERT INTO replies (id, complaint_id, sender_id, sender_name, sender_role, message, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      uid('rpl'),
      'cmp_2',
      'admin_1',
      admin.name,
      'admin',
      'We are looking into your payment records. Please wait for 24 hours.',
      daysAgo(4),
    ]
  );

  await db.runAsync(
    `INSERT INTO replies (id, complaint_id, sender_id, sender_name, sender_role, message, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      uid('rpl'),
      'cmp_3',
      'admin_1',
      admin.name,
      'admin',
      'The AC has been repaired. Thank you for reporting.',
      daysAgo(6),
    ]
  );

  // Demo notifications for the notification centre.
  await insertNotification(db, {
    userId: 'student_1',
    complaintId: 'cmp_2',
    type: 'reply',
    title: 'New reply from administration',
    message:
      'Finance Office replied to "Late fee charged despite on-time payment": We are looking into your payment records.',
  });
  await insertNotification(db, {
    userId: 'student_1',
    complaintId: 'cmp_1',
    type: 'status',
    title: 'Complaint status updated',
    message: 'Your complaint "WiFi outage in hostel block B" is now Submitted.',
  });
  await insertNotification(db, {
    userId: 'student_2',
    complaintId: 'cmp_3',
    type: 'reply',
    title: 'New reply from administration',
    message:
      'Administration replied to "Library AC making loud noise": The AC has been repaired.',
  });
};

export const getDb = () => {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await createSchema(db);
      await migrateSchema(db);
      await seedIfEmpty(db);
      return db;
    })();
  }
  return dbPromise;
};

/* ------------------------------------------------------------------ */
/* Mappers                                                             */
/* ------------------------------------------------------------------ */

export const mapUser = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    department: row.department || '',
    office: row.office || '',
    rollNumber: row.roll_number || '',
    semester: row.semester || '',
    phone: row.phone || '',
    avatar: row.avatar || null,
    createdAt: row.created_at,
  };
};

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

export const getUserById = async (id) => {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT * FROM users WHERE id = ?', [id]);
  return mapUser(row);
};

export const loginUser = async (email, password, role) => {
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT * FROM users WHERE lower(email) = lower(?)',
    [email.trim()]
  );

  if (!row) {
    return { success: false, message: 'No account found with this email address.' };
  }
  if (row.password !== password) {
    return { success: false, message: 'Incorrect password. Please try again.' };
  }
  if (role && row.role !== role) {
    const actual = row.role === 'admin' ? 'Admin' : 'Student';
    return {
      success: false,
      message: `This email is registered as a ${actual} account. Please use the ${actual} login tab.`,
    };
  }
  return { success: true, user: mapUser(row) };
};

export const registerUser = async ({ name, email, password, department, rollNumber, semester, phone }) => {
  const db = await getDb();
  const existing = await db.getFirstAsync(
    'SELECT id FROM users WHERE lower(email) = lower(?)',
    [email.trim()]
  );
  if (existing) {
    return { success: false, message: 'An account with this email already exists. Please login.' };
  }

  const id = uid('student');
  await db.runAsync(
    `INSERT INTO users (id, name, email, password, role, department, office, roll_number, semester, phone, avatar, created_at)
     VALUES (?, ?, ?, ?, 'student', ?, NULL, ?, ?, ?, NULL, ?)`,
    [
      id,
      name.trim(),
      email.trim().toLowerCase(),
      password,
      department || null,
      rollNumber || null,
      semester || null,
      phone || null,
      nowIso(),
    ]
  );

  const user = await getUserById(id);
  return { success: true, user };
};

const USER_EDITABLE_FIELDS = {
  name: 'name',
  department: 'department',
  office: 'office',
  rollNumber: 'roll_number',
  semester: 'semester',
  phone: 'phone',
  avatar: 'avatar',
};

export const updateUser = async (id, fields) => {
  const db = await getDb();
  const sets = [];
  const values = [];
  Object.entries(fields).forEach(([key, value]) => {
    if (USER_EDITABLE_FIELDS[key]) {
      sets.push(`${USER_EDITABLE_FIELDS[key]} = ?`);
      values.push(value ?? null);
    }
  });
  if (sets.length > 0) {
    values.push(id);
    await db.runAsync(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, values);
  }
  return getUserById(id);
};

export const getStudentsWithStats = async () => {
  const db = await getDb();
  const rows = await db.getAllAsync(
    `SELECT u.*,
       (SELECT COUNT(*) FROM complaints c WHERE c.student_id = u.id) AS complaint_count,
       (SELECT COUNT(*) FROM complaints c WHERE c.student_id = u.id AND c.status NOT IN ('Resolved', 'Rejected')) AS open_count
     FROM users u
     WHERE u.role = 'student'
     ORDER BY u.name COLLATE NOCASE ASC`
  );
  return rows.map((r) => ({
    ...mapUser(r),
    complaintCount: r.complaint_count,
    openCount: r.open_count,
  }));
};

/* ------------------------------------------------------------------ */
/* Complaints                                                          */
/* ------------------------------------------------------------------ */

const mapReply = (r) => ({
  id: r.id,
  complaintId: r.complaint_id,
  senderId: r.sender_id,
  sender: r.sender_name,
  senderRole: r.sender_role,
  message: r.message,
  createdAt: r.created_at,
});

export const getComplaints = async () => {
  const db = await getDb();
  const rows = await db.getAllAsync(
    `SELECT c.*,
       u.name AS student_name,
       u.department AS student_department,
       u.roll_number AS student_roll,
       u.avatar AS student_avatar
     FROM complaints c
     JOIN users u ON u.id = c.student_id
     ORDER BY c.created_at DESC`
  );

  const replies = await db.getAllAsync('SELECT * FROM replies ORDER BY created_at ASC');
  const history = await db.getAllAsync('SELECT * FROM status_history ORDER BY created_at ASC');

  const repliesByComplaint = {};
  replies.forEach((r) => {
    if (!repliesByComplaint[r.complaint_id]) repliesByComplaint[r.complaint_id] = [];
    repliesByComplaint[r.complaint_id].push(mapReply(r));
  });

  const historyByComplaint = {};
  history.forEach((h) => {
    if (!historyByComplaint[h.complaint_id]) historyByComplaint[h.complaint_id] = [];
    historyByComplaint[h.complaint_id].push({
      id: h.id,
      status: h.status,
      changedBy: h.changed_by,
      createdAt: h.created_at,
    });
  });

  return rows.map((c) => ({
    id: c.id,
    complaintNo: c.complaint_no || null,
    studentId: c.student_id,
    studentName: c.student_name,
    studentDepartment: c.student_department || '',
    studentRoll: c.student_roll || '',
    studentAvatar: c.student_avatar || null,
    title: c.title,
    description: c.description,
    originalDescription: c.original_description || c.description,
    category: c.category,
    priority: c.priority,
    status: c.status,
    assignedDepartment: c.assigned_department || '',
    aiSummary: c.ai_summary || '',
    aiReason: c.ai_reason || '',
    aiCategory: c.ai_category || c.category,
    aiPriority: c.ai_priority || c.priority,
    createdAt: c.created_at,
    updatedAt: c.updated_at,
    replies: repliesByComplaint[c.id] || [],
    history: historyByComplaint[c.id] || [],
  }));
};

export const createComplaint = async ({
  studentId,
  title,
  description,
  originalDescription,
  category,
  priority,
  aiSummary,
  aiReason,
  aiCategory,
  aiPriority,
}) => {
  const db = await getDb();
  const id = uid('cmp');
  const now = nowIso();
  const finalText = String(description || '').trim();
  const originalText = String(originalDescription || description || '').trim();
  const categoryValue = normalizeCategory(category);
  const priorityValue = safePriority(priority);
  const aiCategoryValue = normalizeCategory(aiCategory || categoryValue);
  const aiPriorityValue = safePriority(aiPriority || priorityValue);
  const maxRow = await db.getFirstAsync('SELECT MAX(complaint_no) AS maxNo FROM complaints');
  const complaintNo = Number(maxRow?.maxNo || 0) + 1;

  await db.runAsync(
    `INSERT INTO complaints
       (id, student_id, title, description, original_description, category, priority,
        status, assigned_department, ai_summary, ai_reason, ai_category, ai_priority,
        complaint_no, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'Submitted', NULL, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      studentId,
      String(title || 'Student Complaint').trim(),
      finalText,
      originalText || finalText,
      categoryValue,
      priorityValue,
      aiSummary || null,
      aiReason || null,
      aiCategoryValue,
      aiPriorityValue,
      complaintNo,
      now,
      now,
    ]
  );
  await db.runAsync(
    'INSERT INTO status_history (complaint_id, status, changed_by, created_at) VALUES (?, ?, ?, ?)',
    [id, 'Submitted', studentId, now]
  );
  return id;
};

const COMPLAINT_EDITABLE_FIELDS = {
  status: 'status',
  priority: 'priority',
  category: 'category',
  assignedDepartment: 'assigned_department',
};

export const updateComplaint = async (id, fields, changedBy) => {
  const db = await getDb();

  const before = await db.getFirstAsync(
    'SELECT status, title, student_id FROM complaints WHERE id = ?',
    [id]
  );

  const sets = [];
  const values = [];
  const next = { ...fields };

  if (next.status) next.status = String(next.status);
  if (next.category) next.category = normalizeCategory(next.category);
  if (next.priority) next.priority = safePriority(next.priority);

  Object.entries(next).forEach(([key, value]) => {
    if (COMPLAINT_EDITABLE_FIELDS[key]) {
      sets.push(`${COMPLAINT_EDITABLE_FIELDS[key]} = ?`);
      values.push(value ?? null);
    }
  });

  if (sets.length === 0) return;

  sets.push('updated_at = ?');
  values.push(nowIso());
  values.push(id);
  await db.runAsync(`UPDATE complaints SET ${sets.join(', ')} WHERE id = ?`, values);

  const statusChanged =
    next.status && before && before.status !== next.status;

  if (statusChanged) {
    await db.runAsync(
      'INSERT INTO status_history (complaint_id, status, changed_by, created_at) VALUES (?, ?, ?, ?)',
      [id, next.status, changedBy || null, nowIso()]
    );

    if (before.student_id) {
      await insertNotification(db, {
        userId: before.student_id,
        complaintId: id,
        type: 'status',
        title: 'Complaint status updated',
        message: `Your complaint "${before.title}" is now ${next.status}.`,
      });
    }
  }
};

export const addReply = async ({ complaintId, senderId, senderName, senderRole, message }) => {
  const db = await getDb();
  const id = uid('rpl');
  const createdAt = nowIso();
  const text = String(message || '').trim();

  await db.runAsync(
    `INSERT INTO replies (id, complaint_id, sender_id, sender_name, sender_role, message, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, complaintId, senderId || null, senderName, senderRole, text, createdAt]
  );

  if (senderRole === 'admin') {
    const complaint = await db.getFirstAsync(
      'SELECT student_id, title FROM complaints WHERE id = ?',
      [complaintId]
    );
    if (complaint?.student_id) {
      const preview = text.length > 110 ? `${text.slice(0, 107)}...` : text;
      await insertNotification(db, {
        userId: complaint.student_id,
        complaintId,
        type: 'reply',
        title: 'New reply from administration',
        message: `Re: ${complaint.title} — ${preview}`,
      });
    }
  }

  return {
    id,
    complaintId,
    senderId,
    sender: senderName,
    senderRole,
    message: text,
    createdAt,
  };
};

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

const mapNotification = (row) => ({
  id: row.id,
  complaintId: row.complaint_id,
  type: row.type,
  title: row.title,
  message: row.message,
  isRead: Boolean(row.is_read),
  createdAt: row.created_at,
});

export const getNotifications = async (userId) => {
  const db = await getDb();
  const rows = await db.getAllAsync(
    'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );
  return rows.map(mapNotification);
};

export const getUnreadNotificationCount = async (userId) => {
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0',
    [userId]
  );
  return row?.count || 0;
};

export const markNotificationsRead = async (userId) => {
  const db = await getDb();
  await db.runAsync(
    'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
    [userId]
  );
};

export const markComplaintNotificationsRead = async (userId, complaintId) => {
  const db = await getDb();
  await db.runAsync(
    'UPDATE notifications SET is_read = 1 WHERE user_id = ? AND complaint_id = ?',
    [userId, complaintId]
  );
};
