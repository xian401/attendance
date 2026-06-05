import React from 'react';
import { AlertTriangle, Trash2, CheckCircle, Info, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info' | 'success';
  onConfirm: () => void;
  onCancel: () => void;
  children?: React.ReactNode;
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'warning',
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  if (!open) return null;

  const iconMap = {
    danger: <Trash2 size={28} />,
    warning: <AlertTriangle size={28} />,
    info: <Info size={28} />,
    success: <CheckCircle size={28} />,
  };

  const colorMap = {
    danger: 'var(--danger)',
    warning: 'var(--warning)',
    info: 'var(--primary)',
    success: 'var(--success)',
  };

  const bgMap = {
    danger: 'var(--danger-bg)',
    warning: 'rgba(245,158,11,0.12)',
    info: 'var(--primary-glow)',
    success: 'var(--success-bg)',
  };

  const btnClass = variant === 'danger' ? 'btn btn-danger' : 'btn btn-primary';

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="modal confirm-dialog" style={{ maxWidth: 420, animation: 'popIn 0.25s ease' }} onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onCancel} aria-label="Close"><X size={18} /></button>
        <div style={{ textAlign: 'center', padding: '24px 20px 0' }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: bgMap[variant],
            border: `2px solid ${colorMap[variant]}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            color: colorMap[variant],
          }}>
            {iconMap[variant]}
          </div>
          <h3 style={{
            fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 18,
            marginBottom: 8
          }}>{title}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6 }}>{message}</p>
          {children && <div style={{ marginTop: 20, textAlign: 'left' }}>{children}</div>}
        </div>
        <div className="modal-footer" style={{ justifyContent: 'center', gap: 12, paddingTop: 20 }}>
          <button className="btn btn-secondary" onClick={onCancel} style={{ minWidth: 100 }}>{cancelLabel}</button>
          <button className={btnClass} onClick={onConfirm} style={{ minWidth: 100 }}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
