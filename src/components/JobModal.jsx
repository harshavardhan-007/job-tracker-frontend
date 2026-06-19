import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { COLUMNS } from '../constants.js'

export default function JobModal({ open, onClose, onSave, initial, defaultStatus }) {
  const [form, setForm] = useState({
    company: '', role: '', status: defaultStatus || 'Resume Submitted',
    notes: '', date_applied: new Date().toISOString().split('T')[0],
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (initial) {
      setForm({
        company: initial.company || '',
        role: initial.role || '',
        status: initial.status || 'Resume Submitted',
        notes: initial.notes || '',
        date_applied: initial.date_applied ? initial.date_applied.split('T')[0] : new Date().toISOString().split('T')[0],
      })
    } else {
      setForm({
        company: '', role: '',
        status: defaultStatus || 'Resume Submitted',
        notes: '', date_applied: new Date().toISOString().split('T')[0],
      })
    }
  }, [initial, defaultStatus, open])

  if (!open) return null

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.company.trim() || !form.role.trim()) return
    setSaving(true)
    try { await onSave(form) } finally { setSaving(false) }
  }

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(30,27,75,0.25)',
        backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div style={{
        width: 420, borderRadius: 18, overflow: 'hidden',
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(200,200,240,0.6)',
        boxShadow: '0 16px 48px rgba(99,102,241,0.15)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid rgba(220,220,240,0.5)',
        }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#1e1b4b' }}>
            {initial ? 'Edit job' : 'Add new job'}
          </span>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af' }}>
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { label: 'Company *', key: 'company', placeholder: 'e.g. Google' },
            { label: 'Role *', key: 'role', placeholder: 'e.g. Product Designer' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.4 }}>
                {label}
              </label>
              <input
                value={form[key]}
                onChange={e => set(key, e.target.value)}
                placeholder={placeholder}
                style={{
                  width: '100%', padding: '8px 12px', borderRadius: 9,
                  border: '1px solid rgba(200,200,240,0.7)',
                  background: 'rgba(248,248,255,0.8)',
                  fontSize: 13, color: '#1e1b4b', outline: 'none',
                }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = 'rgba(200,200,240,0.7)'}
              />
            </div>
          ))}

          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.4 }}>
              Stage
            </label>
            <select
              value={form.status}
              onChange={e => set('status', e.target.value)}
              style={{
                width: '100%', padding: '8px 12px', borderRadius: 9,
                border: '1px solid rgba(200,200,240,0.7)',
                background: 'rgba(248,248,255,0.8)',
                fontSize: 13, color: '#1e1b4b', outline: 'none',
              }}
            >
              {COLUMNS.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.4 }}>
              Date applied
            </label>
            <input
              type="date"
              value={form.date_applied}
              onChange={e => set('date_applied', e.target.value)}
              style={{
                width: '100%', padding: '8px 12px', borderRadius: 9,
                border: '1px solid rgba(200,200,240,0.7)',
                background: 'rgba(248,248,255,0.8)',
                fontSize: 13, color: '#1e1b4b', outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.4 }}>
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Any notes about this application..."
              rows={3}
              style={{
                width: '100%', padding: '8px 12px', borderRadius: 9,
                border: '1px solid rgba(200,200,240,0.7)',
                background: 'rgba(248,248,255,0.8)',
                fontSize: 13, color: '#1e1b4b', outline: 'none',
                resize: 'vertical', fontFamily: 'inherit',
              }}
            />
          </div>
        </div>

        {/* Actions */}
        <div style={{
          display: 'flex', justifyContent: 'flex-end', gap: 8,
          padding: '12px 20px', borderTop: '1px solid rgba(220,220,240,0.5)',
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '7px 16px', borderRadius: 9, fontSize: 12, fontWeight: 500,
              color: '#6b7280', background: 'rgba(243,244,246,0.8)',
              border: '1px solid rgba(200,200,230,0.5)', cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !form.company.trim() || !form.role.trim()}
            style={{
              padding: '7px 18px', borderRadius: 9, fontSize: 12, fontWeight: 600,
              color: '#fff',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              border: 'none', cursor: 'pointer',
              opacity: saving || !form.company.trim() || !form.role.trim() ? 0.6 : 1,
              boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
            }}
          >
            {saving ? 'Saving…' : initial ? 'Update job' : 'Add job'}
          </button>
        </div>
      </div>
    </div>
  )
}
