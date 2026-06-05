import React, { useState, useEffect } from 'react';
import {
  Users, UserCheck, UserX, Clock, TrendingUp, Activity,
  ScanLine, Award, Calendar
} from 'lucide-react';
import { getStudents, getAttendance, getTodayAttendance } from '../store/data';
import type { Student, AttendanceRecord } from '../types';

function ProgressRing({ value, size = 80, stroke = 7, color = 'var(--primary)' }: {
  value: number; size?: number; stroke?: number; color?: string;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  return (
    <svg width={size} height={size}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-600)" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 1s ease' }}
      />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
        fill="var(--text-primary)" fontSize={size * 0.2} fontWeight="700" fontFamily="Inter">
        {value}%
      </text>
    </svg>
  );
}

export default function DashboardPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord[]>([]);
  const [allAttendance, setAllAttendance] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    setStudents(getStudents());
    setTodayAttendance(getTodayAttendance());
    setAllAttendance(getAttendance());
  }, []);

  const activeStudents = students.filter(s => s.status === 'active');
  const presentToday = todayAttendance.filter(a => a.status === 'present').length;
  const lateToday = todayAttendance.filter(a => a.status === 'late').length;
  const totalPresent = presentToday + lateToday;
  const attendanceRate = activeStudents.length
    ? Math.round((totalPresent / activeStudents.length) * 100)
    : 0;

  // Courses breakdown
  const courseMap: Record<string, number> = {};
  students.forEach(s => {
    courseMap[s.course] = (courseMap[s.course] ?? 0) + 1;
  });
  const courses = Object.entries(courseMap).sort((a, b) => b[1] - a[1]);
  const maxCourse = courses[0]?.[1] ?? 1;

  // Recent scans
  const recentAttendance = [...allAttendance]
    .sort((a, b) => b.id.localeCompare(a.id))
    .slice(0, 6);

  const getStudent = (id: string) => students.find(s => s.id === id);

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className="page-content" style={{ animation: 'slideUp 0.3s ease' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>{todayStr}</p>
        </div>
        <div className="flex items-center gap-8" style={{ gap: 8 }}>
          <div className="badge badge-green animate-pulse">
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }} />
            Live
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid-stats mb-24">
        <div className="stat-card" style={{ '--gradient': 'linear-gradient(90deg, #6366f1, #818cf8)' } as React.CSSProperties}>
          <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.12)' }}>
            <Users size={22} color="var(--primary)" />
          </div>
          <div className="stat-value">{students.length}</div>
          <div className="stat-label">Total Students</div>
          <div className="stat-change" style={{ color: 'var(--text-muted)' }}>
            <TrendingUp size={12} /> {activeStudents.length} active
          </div>
        </div>

        <div className="stat-card" style={{ '--gradient': 'linear-gradient(90deg, #10b981, #34d399)' } as React.CSSProperties}>
          <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.12)' }}>
            <UserCheck size={22} color="var(--success)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{presentToday}</div>
          <div className="stat-label">Present Today</div>
          <div className="stat-change" style={{ color: 'var(--success)' }}>
            <UserCheck size={12} /> On time
          </div>
        </div>

        <div className="stat-card" style={{ '--gradient': 'linear-gradient(90deg, #f59e0b, #fbbf24)' } as React.CSSProperties}>
          <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.12)' }}>
            <Clock size={22} color="var(--warning)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{lateToday}</div>
          <div className="stat-label">Late Today</div>
          <div className="stat-change" style={{ color: 'var(--text-muted)' }}>
            <Clock size={12} /> After 8:05 AM
          </div>
        </div>

        <div className="stat-card" style={{ '--gradient': 'linear-gradient(90deg, #06b6d4, #22d3ee)' } as React.CSSProperties}>
          <div className="stat-icon" style={{ background: 'rgba(6,182,212,0.12)' }}>
            <Activity size={22} color="var(--accent)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{attendanceRate}%</div>
          <div className="stat-label">Attendance Rate</div>
          <div className="stat-change" style={{ color: 'var(--text-muted)' }}>
            <Calendar size={12} /> Today
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24 }}>
        {/* Attendance Ring + Breakdown */}
        <div className="card">
          <div className="flex justify-between items-center mb-16" style={{ marginBottom: 20 }}>
            <div>
              <h3 style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 16 }}>Today's Overview</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 2 }}>Real-time attendance summary</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
            <div className="progress-ring-wrap">
              <ProgressRing value={attendanceRate} size={100} color="var(--primary)" />
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Present Rate</span>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { label: 'Present', value: presentToday, total: activeStudents.length, color: 'var(--success)' },
                { label: 'Late', value: lateToday, total: activeStudents.length, color: 'var(--warning)' },
                { label: 'Absent', value: Math.max(0, activeStudents.length - totalPresent), total: activeStudents.length, color: 'var(--danger)' },
              ].map(({ label, value, total, color }) => (
                <div key={label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color }}>{value} / {total}</span>
                  </div>
                  <div className="chart-bar-track">
                    <div className="chart-bar-fill" style={{
                      width: total ? `${(value / total) * 100}%` : '0%',
                      background: color
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Courses Breakdown */}
        <div className="card">
          <h3 style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Students by Course</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 12, marginBottom: 20 }}>Enrollment distribution</p>
          <div className="chart-bar-wrap">
            {courses.map(([course, count]) => (
              <div key={course} className="chart-bar-item">
                <span className="chart-bar-label truncate" title={course}>{course.replace('BS ', '')}</span>
                <div className="chart-bar-track">
                  <div className="chart-bar-fill" style={{
                    width: `${(count / maxCourse) * 100}%`,
                    background: 'linear-gradient(90deg, var(--primary), var(--accent))'
                  }} />
                </div>
                <span className="chart-bar-value">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Attendance */}
      <div className="card mt-24" style={{ marginTop: 24 }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 16 }}>Recent Scans</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 2 }}>Latest attendance records</p>
          </div>
          <ScanLine size={18} color="var(--text-muted)" />
        </div>
        {recentAttendance.length === 0 ? (
          <div className="empty-state">
            <ScanLine size={40} />
            <p>No attendance records yet</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentAttendance.map(rec => {
              const student = getStudent(rec.studentId);
              if (!student) return null;
              const initials = `${student.firstName[0]}${student.lastName[0]}`;
              return (
                <div key={rec.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px',
                  background: 'var(--bg-800)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)'
                }}>
                  <div className="student-avatar" style={{ width: 34, height: 34, fontSize: 12 }}>{initials}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{student.firstName} {student.lastName}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{student.studentId} · {rec.subject ?? 'General'}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`badge ${rec.status === 'present' ? 'badge-green' : rec.status === 'late' ? 'badge-yellow' : 'badge-red'}`}>
                      {rec.status}
                    </span>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{rec.timeIn}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
