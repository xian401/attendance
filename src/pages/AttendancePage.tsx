import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode';
import { ScanLine, CheckCircle, XCircle, Camera, CameraOff, UserCheck, Clock, Info } from 'lucide-react';
import { getStudentByQr, recordAttendance, getTodayAttendance, getStudents, getSubjects } from '../store/data';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import type { Student, AttendanceRecord, Subject } from '../types';

interface ScanResult {
  type: 'success' | 'error' | 'duplicate';
  student?: Student;
  record?: AttendanceRecord;
  message: string;
}

export default function AttendancePage() {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [scanning, setScanning] = useState(false);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [manualId, setManualId] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [todayRecords, setTodayRecords] = useState<AttendanceRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  
  const { toast } = useToast();
  const [confirmScan, setConfirmScanState] = useState<{ student: Student, actionText: string } | null>(null);
  const [scanRemarks, setScanRemarks] = useState('');
  const confirmScanRef = useRef<{ student: Student, actionText: string } | null>(null);
  const scanCooldownRef = useRef<boolean>(false);

  const setConfirmScan = (val: { student: Student, actionText: string } | null) => {
    confirmScanRef.current = val;
    setConfirmScanState(val);
  };

  const loadData = useCallback(() => {
    setTodayRecords(getTodayAttendance());
    setStudents(getStudents());
    setSubjects(getSubjects());
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const processQr = useCallback((decodedText: string) => {
    if (confirmScanRef.current || scanCooldownRef.current) return;

    // Start a 2.5 second cooldown for all scans to prevent rapid-fire state updates
    scanCooldownRef.current = true;
    setTimeout(() => { scanCooldownRef.current = false; }, 2500);

    const student = getStudentByQr(decodedText.trim());
    if (!student) {
      setLastResult({ type: 'error', message: `No student found for ID: ${decodedText}` });
      return;
    }
    
    const todayRecs = getTodayAttendance();
    const existingRecord = todayRecs.find(a => a.studentId === student.id);
    
    let actionText = 'Check In';
    if (existingRecord) {
      if (!existingRecord.timeOut) {
        actionText = 'Check Out';
      } else {
        setLastResult({ type: 'error', message: `${student.firstName} has already checked out today.` });
        return;
      }
    }
    
    setConfirmScan({ student, actionText });
    setScanRemarks(''); // reset remarks field
  }, []);

  const handleConfirm = () => {
    if (!confirmScan) return;
    const { student } = confirmScan;
    const result = recordAttendance(student.id, selectedSubject || undefined, scanRemarks.trim() || undefined);
    
    if (result.action === 'error') {
      setLastResult({ type: 'error', message: result.message || 'Error recording attendance.' });
      toast('error', 'Error', result.message);
    } else {
      const type = result.action === 'checkIn' ? 'Checked In' : 'Checked Out';
      setLastResult({ type: 'success', student, record: result.record, message: `${student.firstName} ${student.lastName} ${type} successfully!` });
      toast('success', `${type}!`, `${student.firstName} ${student.lastName} has been recorded.`);
    }
    setConfirmScan(null);
    loadData();
  };

  const handleCancel = () => {
    setConfirmScan(null);
    setLastResult({ type: 'error', message: 'Scan cancelled.' });
  };

  const startScanner = () => {
    setLastResult(null);
    setScanning(true);
    setTimeout(() => {
      scannerRef.current = new Html5QrcodeScanner(
        'qr-reader',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
          rememberLastUsedCamera: true,
        },
        false
      );
      scannerRef.current.render(
        (decodedText) => {
          processQr(decodedText);
        },
        () => {}
      );
    }, 100);
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try { await scannerRef.current.clear(); } catch {}
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => () => { stopScanner(); }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualId.trim()) {
      processQr(manualId.trim());
      setManualId('');
    }
  };

  const getStudent = (id: string) => students.find(s => s.id === id);

  return (
    <div className="page-content" style={{ animation: 'slideUp 0.3s ease' }}>
      <div className="page-header">
        <div>
          <h2>ID Scanner</h2>
          <p>Scan student QR codes to record attendance</p>
        </div>
        <div className="badge badge-blue">
          {todayRecords.length} scanned today
        </div>
      </div>

      <div className="attendance-layout">
        {/* Scanner Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Subject Select */}
          <div className="card card-sm">
            <div className="form-group">
              <label className="form-label" htmlFor="select-subject">Subject / Session</label>
              <select
                id="select-subject"
                className="form-select"
                value={selectedSubject}
                onChange={e => setSelectedSubject(e.target.value)}
              >
                <option value="">General Attendance</option>
                {subjects.map(s => <option key={s.id} value={s.code}>{s.code} — {s.name}</option>)}
              </select>
            </div>
          </div>

          {/* Camera Scanner */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{
              padding: '16px 20px',
              borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: 10
            }}>
              <ScanLine size={18} color="var(--primary)" />
              <span style={{ fontWeight: 600, fontSize: 14 }}>Camera Scanner</span>
            </div>

            {scanning ? (
              <div>
                <div style={{ position: 'relative' }}>
                  <div id="qr-reader" style={{ width: '100%' }} />
                </div>
                <div style={{ padding: 16 }}>
                  <button id="btn-stop-scan" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={stopScanner}>
                    <CameraOff size={15} /> Stop Scanner
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ padding: 32, textAlign: 'center' }}>
                <div style={{
                  width: 80, height: 80,
                  borderRadius: 20,
                  background: 'var(--primary-glow)',
                  border: '2px solid var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px'
                }}>
                  <Camera size={32} color="var(--primary)" />
                </div>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: 13 }}>
                  Point camera at student's QR code
                </p>
                <button id="btn-start-scan" className="btn btn-accent btn-lg" style={{ width: '100%', justifyContent: 'center' }} onClick={startScanner}>
                  <Camera size={16} /> Start Camera Scan
                </button>
              </div>
            )}
          </div>

          {/* Manual Entry */}
          <div className="card card-sm">
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10, fontWeight: 600 }}>Manual ID Entry</p>
            <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: 8 }}>
              <input
                id="input-manual-id"
                type="text"
                className="form-input"
                placeholder="Enter Student ID (e.g. 2024-00101)"
                value={manualId}
                onChange={e => setManualId(e.target.value)}
              />
              <button id="btn-manual-check" type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
                Check In
              </button>
            </form>
          </div>

          {/* User Friendly Tooltip for Time Out */}
          <div style={{ marginTop: 0, fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center', background: 'var(--bg-700)', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)' }}>
            <Info size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6, color: 'var(--primary-light)' }}/>
            <strong>Tip:</strong> Scan a student's ID once to <strong>Check In</strong>. Scan the same ID again later to <strong>Time Out</strong>.
          </div>

          {/* Scan Result */}
          {lastResult && (
            <div className={`scan-result ${lastResult.type === 'success' ? 'success' : 'error'}`}>
              {lastResult.type === 'success' ? (
                <>
                  <CheckCircle size={32} color="var(--success)" style={{ marginBottom: 8 }} />
                  <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--success)' }}>{lastResult.message}</p>
                  {lastResult.record && (
                    <>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                        Time In: {lastResult.record.timeIn} {lastResult.record.timeOut ? `· Time Out: ${lastResult.record.timeOut}` : ''} ·{' '}
                        <span className={`badge ${lastResult.record.status === 'present' ? 'badge-green' : 'badge-yellow'}`}>
                          {lastResult.record.status}
                        </span>
                      </p>
                      {lastResult.record.remarks && (
                        <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                          Remarks: <strong>{lastResult.record.remarks}</strong>
                        </p>
                      )}
                    </>
                  )}
                </>
              ) : (
                <>
                  <XCircle size={32} color={lastResult.type === 'duplicate' ? 'var(--warning)' : 'var(--danger)'}
                    style={{ marginBottom: 8 }} />
                  <p style={{ fontWeight: 600, fontSize: 14, color: lastResult.type === 'duplicate' ? 'var(--warning)' : 'var(--danger)' }}>
                    {lastResult.message}
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        {/* Today's Log */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', height: 'fit-content' }}>
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <UserCheck size={18} color="var(--success)" />
              <span style={{ fontWeight: 600, fontSize: 14 }}>Today's Attendance Log</span>
            </div>
            <span className="badge badge-blue">{todayRecords.length}</span>
          </div>

          {todayRecords.length === 0 ? (
            <div className="empty-state">
              <Clock size={36} />
              <p>No attendance recorded yet today</p>
            </div>
          ) : (
            <div style={{ maxHeight: 520, overflowY: 'auto' }}>
              {[...todayRecords].reverse().map((rec, i) => {
                const student = getStudent(rec.studentId);
                if (!student) return null;
                return (
                  <div key={rec.id} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 20px',
                    borderBottom: i < todayRecords.length - 1 ? '1px solid var(--border)' : 'none',
                    transition: 'background var(--transition)'
                  }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                      background: rec.status === 'present' ? 'var(--success)' : rec.status === 'late' ? 'var(--warning)' : 'var(--danger)'
                    }} />
                    <div className="student-avatar" style={{ width: 32, height: 32, fontSize: 11 }}>
                      {student.firstName[0]}{student.lastName[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{student.firstName} {student.lastName}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{student.studentId}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className={`badge ${rec.status === 'present' ? 'badge-green' : rec.status === 'late' ? 'badge-yellow' : 'badge-red'}`}>
                        {rec.status}
                      </span>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                        {rec.timeIn} {rec.timeOut ? ` - ${rec.timeOut}` : ''}
                      </div>
                      {rec.remarks && (
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                          Note: {rec.remarks}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {confirmScan && (
        <ConfirmDialog
          open={true}
          title={`Confirm ${confirmScan.actionText}`}
          message={`Are you sure you want to ${confirmScan.actionText} ${confirmScan.student.firstName} ${confirmScan.student.lastName} (${confirmScan.student.studentId})?`}
          variant={confirmScan.actionText === 'Check Out' ? 'warning' : 'success'}
          confirmLabel={confirmScan.actionText}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: 12 }}>Remarks (Optional)</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Forgot ID, Left early for clinic..."
              value={scanRemarks}
              onChange={e => setScanRemarks(e.target.value)}
              autoFocus
            />
          </div>
        </ConfirmDialog>
      )}
    </div>
  );
}
