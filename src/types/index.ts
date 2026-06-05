export interface Student {
  id: string;
  studentId: string; // e.g. "2024-00123"
  firstName: string;
  lastName: string;
  email: string;
  course: string;
  year: number;
  block: number;
  photo?: string; // base64 or URL
  status: 'active' | 'inactive' | 'graduated';
  createdAt: string;
  qrCode?: string; // QR code data
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // ISO date string
  timeIn: string;
  timeOut?: string;
  subject?: string;
  status: 'present' | 'late' | 'absent';
  remarks?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  instructor: string;
}

export interface User {
  id: string;
  username: string;
  password: string; // hashed in real app
  name: string;
  role: 'admin' | 'teacher';
}

export interface DashboardStats {
  totalStudents: number;
  presentToday: number;
  absentToday: number;
  lateToday: number;
  attendanceRate: number;
}
