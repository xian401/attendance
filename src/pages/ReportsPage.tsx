import React, { useState, useEffect } from 'react';
import { BarChart3, Download, FileText, Calendar, Users, UserCheck } from 'lucide-react';
import { getStudents, getAttendance } from '../store/data';
import type { Student, AttendanceRecord } from '../types';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: Record<string, unknown>) => void;
  }
}

export default function ReportsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setStudents(getStudents());
    setAttendance(getAttendance());
  }, []);

  const dateRecords = attendance.filter(a => a.date === filterDate);
  const activeStudents = students.filter(s => s.status === 'active');

  const present = dateRecords.filter(a => a.status === 'present').length;
  const late = dateRecords.filter(a => a.status === 'late').length;
  const total = present + late;
  const absent = Math.max(0, activeStudents.length - total);
  const rate = activeStudents.length ? Math.round((total / activeStudents.length) * 100) : 0;

  // Attendance by day for last 7 days
  const last7: { date: string; count: number; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().split('T')[0];
    const dayRecs = attendance.filter(a => a.date === iso);
    const cnt = dayRecs.filter(a => a.status === 'present' || a.status === 'late').length;
    last7.push({ date: iso, count: cnt, label: d.toLocaleDateString('en-US', { weekday: 'short' }) });
  }
  const maxDay = Math.max(...last7.map(d => d.count), 1);

  const getStudent = (id: string) => students.find(s => s.id === id);

  const exportCSV = () => {
    const headers = ['Student ID', 'First Name', 'Last Name', 'Course', 'Year', 'Date', 'Time In', 'Time Out', 'Status', 'Subject', 'Remarks'];
    const rows = dateRecords.map(rec => {
      const s = getStudent(rec.studentId);
      return [
        s?.studentId ?? '', s?.firstName ?? '', s?.lastName ?? '',
        s?.course ?? '', s?.year ?? '', rec.date, rec.timeIn, rec.timeOut ?? '',
        rec.status, rec.subject ?? '', rec.remarks ?? ''
      ];
    });
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${filterDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = async () => {
    setExporting(true);
    try {
      const { default: jsPDF } = await import('jspdf');
      await import('jspdf-autotable');
      const doc = new jsPDF();

      // Header
      doc.setFillColor(99, 102, 241);
      doc.rect(0, 0, 210, 28, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text('AttendEase — Attendance Report', 14, 12);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Date: ${filterDate}  |  Generated: ${new Date().toLocaleString()}`, 14, 22);

      // Stats
      doc.setTextColor(30, 30, 50);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`Present: ${present}   Late: ${late}   Absent: ${absent}   Rate: ${rate}%`, 14, 38);

      // Table
      const tableRows = dateRecords.map(rec => {
        const s = getStudent(rec.studentId);
        return [s?.studentId, `${s?.firstName} ${s?.lastName}`, s?.course, rec.timeIn, rec.timeOut ?? '--', rec.status, rec.remarks ?? ''];
      });

      (doc as unknown as { autoTable: (o: Record<string, unknown>) => void }).autoTable({
        head: [['Student ID', 'Name', 'Course', 'Time In', 'Time Out', 'Status', 'Remarks']],
        body: tableRows,
        startY: 44,
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [99, 102, 241], textColor: 255 },
        alternateRowStyles: { fillColor: [245, 245, 250] },
      });

      doc.save(`attendance-${filterDate}.pdf`);
    } catch (err) {
      console.error('PDF export failed', err);
    }
    setExporting(false);
  };

  return (
    <div className="page-content" style={{ animation: 'slideUp 0.3s ease' }}>
      <div className="page-header">
        <div>
          <h2>Reports</h2>
          <p>Attendance analytics and data export</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button id="btn-export-csv" className="btn btn-secondary" onClick={exportCSV}>
            <FileText size={15} /> Export CSV
          </button>
          <button id="btn-export-pdf" className="btn btn-accent" onClick={exportPDF} disabled={exporting}>
            <Download size={15} /> {exporting ? 'Generating...' : 'Export PDF'}
          </button>
        </div>
      </div>

      {/* Date filter */}
      <div className="card card-sm mb-24" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Calendar size={18} color="var(--primary)" />
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, fontWeight: 600 }}>Report Date</div>
          <input
            id="input-report-date"
            type="date"
            className="form-input"
            style={{ width: 'auto' }}
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
          />
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid-4 mb-24" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Students', value: activeStudents.length, icon: Users, color: 'var(--primary)', bg: 'rgba(99,102,241,0.12)' },
          { label: 'Present', value: present, icon: UserCheck, color: 'var(--success)', bg: 'rgba(16,185,129,0.12)' },
          { label: 'Late', value: late, icon: Calendar, color: 'var(--warning)', bg: 'rgba(245,158,11,0.12)' },
          { label: 'Attendance Rate', value: `${rate}%`, icon: BarChart3, color: 'var(--accent)', bg: 'rgba(6,182,212,0.12)' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={20} color={color} />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'Plus Jakarta Sans', color }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 24, marginBottom: 24 }}>
        {/* 7-day chart */}
        <div className="card">
          <h3 style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>7-Day Trend</h3>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 20 }}>Daily attendance count</p>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', height: 140 }}>
            {last7.map(day => (
              <div key={day.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{day.count}</span>
                <div style={{
                  width: '100%', borderRadius: '4px 4px 0 0',
                  height: `${Math.max(4, (day.count / maxDay) * 100)}px`,
                  background: day.date === filterDate
                    ? 'linear-gradient(180deg, var(--primary), var(--accent))'
                    : 'var(--bg-500)',
                  transition: 'height 0.6s ease',
                  boxShadow: day.date === filterDate ? '0 0 12px var(--primary-glow)' : 'none'
                }} />
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status Pie-style */}
        <div className="card">
          <h3 style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Status Breakdown</h3>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 20 }}>For selected date</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'Present', value: present, color: 'var(--success)', total: activeStudents.length },
              { label: 'Late', value: late, color: 'var(--warning)', total: activeStudents.length },
              { label: 'Absent', value: absent, color: 'var(--danger)', total: activeStudents.length },
            ].map(({ label, value, color, total }) => (
              <div key={label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color }}>{value} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>/ {total}</span></span>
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

      {/* Attendance Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 16 }}>
            Attendance Records — {filterDate}
          </h3>
          <span className="badge badge-blue">{dateRecords.length} records</span>
        </div>
        <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Student ID</th>
                <th>Course</th>
                <th>Time In</th>
                <th>Time Out</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {dateRecords.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <BarChart3 size={36} />
                      <p>No records for this date</p>
                    </div>
                  </td>
                </tr>
              ) : dateRecords.map(rec => {
                const s = getStudent(rec.studentId);
                if (!s) return null;
                return (
                  <tr key={rec.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="student-avatar" style={{ width: 32, height: 32, fontSize: 11 }}>
                          {s.firstName[0]}{s.lastName[0]}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: 13 }}>{s.firstName} {s.lastName}</span>
                      </div>
                    </td>
                    <td><code style={{ background: 'var(--bg-600)', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>{s.studentId}</code></td>
                    <td style={{ fontSize: 12 }}>{s.course}</td>
                    <td style={{ fontWeight: 600 }}>{rec.timeIn}</td>
                    <td style={{ fontWeight: 600 }}>{rec.timeOut ?? '--'}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{rec.subject ?? 'General'}</td>
                    <td>
                      <span className={`badge ${rec.status === 'present' ? 'badge-green' : rec.status === 'late' ? 'badge-yellow' : 'badge-red'}`}>
                        {rec.status}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{rec.remarks ?? '--'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
