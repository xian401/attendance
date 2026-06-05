import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Edit2, Trash2, X, Check } from 'lucide-react';
import { getStudents, addStudent, updateStudent, deleteStudent } from '../store/data';
import type { Student } from '../types';
import { useToast } from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';

const COURSES = [
  'BS Computer Science',
  'BS Information Technology',
  'BS Data Science',
  'BS Software Engineering',
  'BS Business Administration',
  'BS Accountancy',
  'BS Hospitality Management',
  'BS Tourism Management',
  'BS Psychology',
  'BS Nursing',
  'BS Medical Technology',
  'BS Pharmacy',
  'BS Civil Engineering',
  'BS Mechanical Engineering',
  'BS Electrical Engineering',
  'BS Electronics Engineering',
  'BS Architecture',
  'BA Communication',
  'BA Political Science',
  'BA Multimedia Arts',
  'B Elementary Education',
  'B Secondary Education',
  'BS Criminology',
  'BS Marine Transportation',
  'BS Agriculture'
];

const YEARS = [1, 2, 3, 4];
const BLOCKS = Array.from({ length: 50 }, (_, i) => i + 1);

function StudentModal({
  student,
  onClose,
  onSave,
}: {
  student?: Student;
  onClose: () => void;
  onSave: () => void;
}) {
  const [form, setForm] = useState({
    studentId: student?.studentId ?? '',
    firstName: student?.firstName ?? '',
    lastName: student?.lastName ?? '',
    email: student?.email ?? '',
    course: student?.course ?? COURSES[0],
    year: student?.year ?? 1,
    block: student?.block ?? 1,
    status: student?.status ?? 'active' as Student['status'],
  });

  const set = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }));

  const { toast } = useToast();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check for duplicate Student ID
    const allStudents = getStudents();
    const isDuplicate = allStudents.some(s => s.studentId === form.studentId && s.id !== student?.id);
    
    if (isDuplicate) {
      toast('error', 'Duplicate ID', `Student ID ${form.studentId} is already in use.`);
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirmSave = () => {
    setShowConfirm(false);
    if (student) {
      updateStudent(student.id, { ...form, qrCode: form.studentId });
      toast('success', 'Student Updated', `${form.firstName} ${form.lastName} was updated.`);
    } else {
      addStudent({ ...form, qrCode: form.studentId });
      toast('success', 'Student Added', `${form.firstName} ${form.lastName} was added.`);
    }
    onSave();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <h3 id="modal-title">{student ? 'Edit Student' : 'Add New Student'}</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-2" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Student ID</label>
              <input id="field-student-id" required className="form-input" value={form.studentId}
                onChange={e => set('studentId', e.target.value)} placeholder="e.g. 2024-00123" />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select id="field-status" className="form-select" value={form.status}
                onChange={e => set('status', e.target.value)}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="graduated">Graduated</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input id="field-first-name" required className="form-input" value={form.firstName}
                onChange={e => set('firstName', e.target.value)} placeholder="First name" />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input id="field-last-name" required className="form-input" value={form.lastName}
                onChange={e => set('lastName', e.target.value)} placeholder="Last name" />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Email</label>
              <input id="field-email" type="email" required className="form-input" value={form.email}
                onChange={e => set('email', e.target.value)} placeholder="student@school.edu" />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Course</label>
              <select id="field-course" className="form-select" value={form.course}
                onChange={e => set('course', e.target.value)}>
                {COURSES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Year Level</label>
              <select id="field-year" className="form-select" value={form.year}
                onChange={e => set('year', Number(e.target.value))}>
                {YEARS.map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Block</label>
              <select id="field-block" className="form-select" value={form.block}
                onChange={e => set('block', Number(e.target.value))}>
                {BLOCKS.map(b => <option key={b} value={b}>Block {b}</option>)}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button id="btn-save-student" type="submit" className="btn btn-primary">
              <Check size={15} /> {student ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={showConfirm}
        title={student ? 'Save Changes' : 'Add New Student'}
        message={`Are you sure you want to ${student ? 'save changes for' : 'add'} ${form.firstName} ${form.lastName}?`}
        variant="info"
        confirmLabel="Proceed"
        onConfirm={handleConfirmSave}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [modal, setModal] = useState<{ open: boolean; student?: Student }>({ open: false });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { toast } = useToast();

  const load = () => setStudents(getStudents());
  useEffect(load, []);

  const filtered = students.filter(s => {
    const name = `${s.firstName} ${s.lastName} ${s.studentId}`.toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase());
    const matchCourse = !filterCourse || s.course === filterCourse;
    const matchStatus = !filterStatus || s.status === filterStatus;
    const matchYear = !filterYear || String(s.year) === filterYear;
    return matchSearch && matchCourse && matchStatus && matchYear;
  });

  const handleDelete = (id: string) => {
    deleteStudent(id);
    setDeleteId(null);
    toast('success', 'Student Deleted', 'The student record has been removed.');
    load();
  };

  const statusBadge = (s: Student['status']) => {
    if (s === 'active') return <span className="badge badge-green">Active</span>;
    if (s === 'inactive') return <span className="badge badge-gray">Inactive</span>;
    return <span className="badge badge-blue">Graduated</span>;
  };

  return (
    <div className="page-content" style={{ animation: 'slideUp 0.3s ease' }}>
      <div className="page-header">
        <div>
          <h2>Students</h2>
          <p>{students.length} total students enrolled</p>
        </div>
        <button id="btn-add-student" className="btn btn-accent" onClick={() => setModal({ open: true })}>
          <Plus size={16} /> Add Student
        </button>
      </div>

      <div className="filters-bar">
        <div className="search-wrap" style={{ flex: 1, minWidth: 200 }}>
          <Search size={15} className="search-icon" />
          <input
            id="search-students"
            type="text"
            className="form-input"
            placeholder="Search by name or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select id="filter-course" className="form-select" value={filterCourse} onChange={e => setFilterCourse(e.target.value)}>
          <option value="">All Courses</option>
          {COURSES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select id="filter-year" className="form-select" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
          <option value="">All Years</option>
          {YEARS.map(y => <option key={y} value={y}>Year {y}</option>)}
        </select>
        <select id="filter-status" className="form-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="graduated">Graduated</option>
        </select>
      </div>

      <div className="table-wrap">
        <table aria-label="Students table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Student ID</th>
              <th>Course</th>
              <th>Year & Block</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="empty-state">
                    <Users size={36} />
                    <p>No students found</p>
                  </div>
                </td>
              </tr>
            ) : filtered.map(s => (
              <tr key={s.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="student-avatar">{s.firstName[0]}{s.lastName[0]}</div>
                    <div className="student-info">
                      <div className="name">{s.firstName} {s.lastName}</div>
                      <div className="id">{s.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <code style={{ background: 'var(--bg-600)', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>
                    {s.studentId}
                  </code>
                </td>
                <td style={{ fontSize: 12, maxWidth: 160 }} className="truncate">{s.course}</td>
                <td>
                  <span style={{ fontSize: 12 }}>Year {s.year} — Block {s.block}</span>
                </td>
                <td>{statusBadge(s.status)}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      id={`btn-edit-${s.id}`}
                      className="btn btn-secondary btn-sm btn-icon"
                      onClick={() => setModal({ open: true, student: s })}
                      title="Edit"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      id={`btn-delete-${s.id}`}
                      className="btn btn-danger btn-sm btn-icon"
                      onClick={() => setDeleteId(s.id)}
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modal.open && (
        <StudentModal
          student={modal.student}
          onClose={() => setModal({ open: false })}
          onSave={load}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Delete Student</h3>
              <button className="modal-close" onClick={() => setDeleteId(null)}><X size={18} /></button>
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>
              Are you sure you want to delete this student? This action cannot be undone.
            </p>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button id="btn-confirm-delete" className="btn btn-danger" onClick={() => handleDelete(deleteId)}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
