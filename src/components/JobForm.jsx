import React, { useState, useEffect } from 'react'
import { STATUS_OPTIONS } from '../constants.js'

export default function JobForm({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState({
    company: '',
    role: '',
    status: 'Applied',
    date_applied: new Date().toISOString().split('T')[0],
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (initial) {
      setForm({
        company: initial.company || '',
        role: initial.role || '',
        status: initial.status || 'Applied',
        date_applied: initial.date_applied
          ? initial.date_applied.split('T')[0]
          : new Date().toISOString().split('T')[0],
      })
    } else {
      setForm({
        company: '',
        role: '',
        status: 'Applied',
        date_applied: new Date().toISOString().split('T')[0],
      })
    }
  }, [initial, open])

  if (!open) return null

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.company.trim() || !form.role.trim()) return
    setSaving(true)
    try {
      await onSave(form)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal">
        <div className="modal-header">
          <h2>{initial ? 'Edit application' : 'Add application'}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <label className="field">
            <span>Company</span>
            <input
              value={form.company}
              onChange={e => set('company', e.target.value)}
              placeholder="Google"
              required
            />
          </label>

          <label className="field">
            <span>Role</span>
            <input
              value={form.role}
              onChange={e => set('role', e.target.value)}
              placeholder="Product Designer"
              required
            />
          </label>

          <label className="field">
            <span>Status</span>
            <select value={form.status} onChange={e => set('status', e.target.value)}>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>

          <label className="field">
            <span>Applied date</span>
            <input
              type="date"
              value={form.date_applied}
              onChange={e => set('date_applied', e.target.value)}
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || !form.company.trim() || !form.role.trim()}
            >
              {saving ? 'Saving…' : initial ? 'Save changes' : 'Add job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
