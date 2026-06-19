const BASE = 'https://job-tracker-api-w71n.onrender.com'

async function req(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export const api = {
  getJobs: () => req('/jobs'),
  getJob: (id) => req(`/jobs/${id}`),
  createJob: (data) => req('/jobs', { method: 'POST', body: JSON.stringify(data) }),
  updateJob: (id, data) => req(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteJob: (id) => req(`/jobs/${id}`, { method: 'DELETE' }),
}
