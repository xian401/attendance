import type { Student, AttendanceRecord, Subject, User } from '../types';

// ─── Default Admin Account ───────────────────────────────────────────────────

const DEFAULT_USERS: User[] = [
  { id: 'u1', username: 'admin', password: 'admin123', name: 'System Admin', role: 'admin' },
];

// ─── Storage Helpers ──────────────────────────────────────────────────────────

function getKey(key: string): string[] | object[] {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

function setKey(key: string, data: unknown): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ─── Initialization ───────────────────────────────────────────────────────────

export function initializeStore(): void {
  // Use 'v2' so existing browsers with old demo data get a fresh reset
  if (!localStorage.getItem('sms_initialized_v2')) {
    localStorage.clear();
    setKey('students', []);
    setKey('attendance', []);
    setKey('subjects', []);
    setKey('users', DEFAULT_USERS);
    localStorage.setItem('sms_initialized_v2', 'true');
  }
}

// ─── Students ─────────────────────────────────────────────────────────────────

export function getStudents(): Student[] {
  return getKey('students') as Student[];
}

export function getStudentByQr(qrCode: string): Student | undefined {
  return getStudents().find(s => s.qrCode === qrCode || s.studentId === qrCode);
}

export function addStudent(student: Omit<Student, 'id' | 'createdAt'>): Student {
  const students = getStudents();
  const newStudent: Student = {
    ...student,
    id: `s${Date.now()}`,
    createdAt: new Date().toISOString().split('T')[0],
  };
  setKey('students', [...students, newStudent]);
  return newStudent;
}

export function updateStudent(id: string, updates: Partial<Student>): void {
  const students = getStudents().map(s => s.id === id ? { ...s, ...updates } : s);
  setKey('students', students);
}

export function deleteStudent(id: string): void {
  setKey('students', getStudents().filter(s => s.id !== id));
}

// ─── Attendance ───────────────────────────────────────────────────────────────

export function getAttendance(): AttendanceRecord[] {
  return getKey('attendance') as AttendanceRecord[];
}

export function getTodayAttendance(): AttendanceRecord[] {
  const today = new Date().toISOString().split('T')[0];
  return getAttendance().filter(a => a.date === today);
}

export type AttendanceAction = 'checkIn' | 'checkOut' | 'error';
export interface AttendanceResult {
  action: AttendanceAction;
  record?: AttendanceRecord;
  message?: string;
}

export function recordAttendance(studentId: string, subject?: string, remarks?: string): AttendanceResult {
  const todayRecords = getTodayAttendance();
  const existingRecord = todayRecords.find(a => a.studentId === studentId);
  const now = new Date();
  const timeStr = now.toTimeString().slice(0, 5);

  if (existingRecord) {
    if (!existingRecord.timeOut) {
      const updatedRemarks = existingRecord.remarks 
        ? (remarks ? `${existingRecord.remarks} | ${remarks}` : existingRecord.remarks)
        : remarks;

      const updatedRecord = { ...existingRecord, timeOut: timeStr, remarks: updatedRemarks };
      const all = getAttendance();
      setKey('attendance', all.map(a => a.id === updatedRecord.id ? updatedRecord : a));
      return { action: 'checkOut', record: updatedRecord };
    }
    return { action: 'error', message: 'Student has already checked out today.' };
  }

  const hour = now.getHours();
  const minute = now.getMinutes();
  const status: AttendanceRecord['status'] = (hour > 8 || (hour === 8 && minute > 5)) ? 'late' : 'present';

  const record: AttendanceRecord = {
    id: `a${Date.now()}`,
    studentId,
    date: now.toISOString().split('T')[0],
    timeIn: timeStr,
    status,
    subject,
    remarks,
  };
  setKey('attendance', [...getAttendance(), record]);
  return { action: 'checkIn', record };
}

// ─── Subjects ─────────────────────────────────────────────────────────────────

export function getSubjects(): Subject[] {
  return getKey('subjects') as Subject[];
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export function login(username: string, password: string): User | null {
  const users = getKey('users') as User[];
  return users.find(u => u.username === username && u.password === password) ?? null;
}

export function usernameExists(username: string): boolean {
  const users = getKey('users') as User[];
  return users.some(u => u.username.toLowerCase() === username.toLowerCase());
}

export function registerUser(name: string, username: string, password: string, role: User['role'] = 'teacher'): User {
  const users = getKey('users') as User[];
  const newUser: User = {
    id: `u${Date.now()}`,
    name,
    username,
    password,
    role,
  };
  setKey('users', [...users, newUser]);
  return newUser;
}

export function getCurrentUser(): User | null {
  const raw = sessionStorage.getItem('currentUser');
  return raw ? JSON.parse(raw) : null;
}

export function setCurrentUser(user: User): void {
  sessionStorage.setItem('currentUser', JSON.stringify(user));
}

export function logout(): void {
  sessionStorage.removeItem('currentUser');
}
