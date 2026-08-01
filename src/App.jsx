import React, { useState, useEffect, useCallback, useMemo } from 'react'
import JobForm from './components/JobForm.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import { api } from './api.js'
import { normalizeStatus, STATUS_OPTIONS } from './constants.js'

const FILTERS = ['All', ...STATUS_OPTIONS]

export default function App() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modal, setModal] = useState({ open: false, job: null })
  const [confirmDelete, setConfirmDelete] = useState({ open: false, job: null })
  const [toast, setToast] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2500)
  }, [])

  useEffect(() => {
    fetchJobs()
  }, [])

  async function fetchJobs() {
    setLoading(true)
    setError(null)
    try {
      const data = await api.getJobs()
      setJobs(data.map(j => ({ ...j, status: normalizeStatus(j.status) })))
    } catch {
      setError('Cannot connect to API at http://127.0.0.1:5000 — make sure your backend is running.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveJob(form) {
    try {
      if (modal.job) {
        const updated = await api.updateJob(modal.job._id, form)
        setJobs(prev => prev.map(j =>
          j._id === modal.job._id
            ? { ...updated, status: normalizeStatus(updated.status) }
            : j
        ))
        showToast('Job updated')
      } else {
        const created = await api.createJob(form)
        setJobs(prev => [...prev, { ...created, status: normalizeStatus(created.status) }])
        showToast('Job added')
      }
      setModal({ open: false, job: null })
    } catch {
      showToast('Failed to save job', 'error')
    }
  }

  function requestDeleteJob(job) {
    setConfirmDelete({ open: true, job })
  }

  async function confirmDeleteJob() {
    const job = confirmDelete.job
    if (!job) return
    setConfirmDelete({ open: false, job: null })
    try {
      await api.deleteJob(job._id)
      setJobs(prev => prev.filter(j => j._id !== job._id))
      showToast('Job deleted')
    } catch {
      showToast('Failed to delete', 'error')
    }
  }

  const stats = useMemo(() => {
    const total = jobs.length
    const applied = jobs.filter(j => j.status === 'Applied').length
    const interview = jobs.filter(j => j.status === 'Interview').length
    const offer = jobs.filter(j => j.status === 'Offer').length

    return [
      { label: 'Total', value: total },
      { label: 'Applied', value: applied },
      { label: 'Interview', value: interview },
      { label: 'Offer', value: offer },
    ]
  }, [jobs])

  const visibleJobs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return jobs.filter(job => {
      const matchesQuery = !query || `${job.company} ${job.role}`.toLowerCase().includes(query)
      const matchesFilter = statusFilter === 'All' || job.status === statusFilter
      return matchesQuery && matchesFilter
    })
  }, [jobs, searchQuery, statusFilter])

  function formatDate(value) {
    if (!value) return 'No date'
    return new Date(value).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="app">
      <div className="app-shell">
        <header className="app-top">
          <div>
            <p className="eyebrow">Recruiting</p>
            <h1>Job Tracker</h1>
          </div>
          <button className="btn btn-primary" onClick={() => setModal({ open: true, job: null })}>
            Add job
          </button>
        </header>

        <section className="toolbar">
          <div className="search-wrap">
            <input
              className="search-input"
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search company or role"
            />
          </div>
          <div className="filter-group">
            {FILTERS.map(filter => (
              <button
                key={filter}
                className={`filter-btn ${statusFilter === filter ? 'active' : ''}`}
                onClick={() => setStatusFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </section>

        <section className="stats-grid">
          {stats.map(card => (
            <div className="stat-card" key={card.label}>
              <span>{card.label}</span>
              <strong>{card.value}</strong>
            </div>
          ))}
        </section>

        <section className="applications-panel">
          <div className="applications-header">
            <div>
              <p className="eyebrow">Pipeline</p>
              <h2>Applications</h2>
            </div>
            <span className="applications-count">{visibleJobs.length} results</span>
          </div>

          <div className="job-grid">
            {loading && <p className="state-text">Loading jobs…</p>}

            {error && <div className="error-box">{error}</div>}

            {!loading && !error && visibleJobs.length === 0 && (
              <div className="empty-state">
                <h3>No matching jobs</h3>
                <p>Try another search or reset the filters.</p>
              </div>
            )}

            {!loading && !error && visibleJobs.length > 0 && visibleJobs.map(job => (
              <article className="job-card" key={job._id}>
                <div className="job-card-top">
                  <div>
                    <p className="job-company">{job.company}</p>
                    <h3>{job.role}</h3>
                  </div>
                  <span className={`status-pill status-${job.status.toLowerCase()}`}>
                    {job.status}
                  </span>
                </div>

                <div className="job-card-meta">
                  <span>Applied {formatDate(job.date_applied)}</span>
                  <div className="job-card-actions">
                    <button className="btn btn-ghost" onClick={() => setModal({ open: true, job })}>Edit</button>
                    <button className="btn btn-danger" onClick={() => requestDeleteJob(job)}>Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <JobForm
        open={modal.open}
        onClose={() => setModal({ open: false, job: null })}
        onSave={handleSaveJob}
        initial={modal.job}
      />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Delete this job?"
        message={
          confirmDelete.job
            ? `This will permanently remove ${confirmDelete.job.role} at ${confirmDelete.job.company}.`
            : ''
        }
        confirmLabel="Delete"
        danger
        onConfirm={confirmDeleteJob}
        onCancel={() => setConfirmDelete({ open: false, job: null })}
      />

      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'toast-error' : ''}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}
