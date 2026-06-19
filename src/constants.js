export const STATUS_OPTIONS = ['Applied', 'Interview', 'Offer', 'Rejected']

// Maps any old Kanban-stage values already stored in the backend
// onto the new simplified status set, so existing data keeps working.
const STATUS_MAP = {
  'Resume Submitted': 'Applied',
  'Initial Recruiter Chat': 'Interview',
  'Technical Interview': 'Interview',
  'Task / Assignment': 'Interview',
  'Presentation': 'Interview',
  'HR Round': 'Interview',
  'Interviewing': 'Interview',
  'Wishlist': 'Applied',
  'Offer': 'Offer',
  'Rejected': 'Rejected',
  'Applied': 'Applied',
}

export function normalizeStatus(status) {
  if (!status) return 'Applied'
  if (STATUS_OPTIONS.includes(status)) return status
  return STATUS_MAP[status] || 'Applied'
}
