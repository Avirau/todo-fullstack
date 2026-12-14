// Helpers shared by the task components.

export const TITLE_MAX = 100;

// Mirrors the backend rules so users get instant feedback.
export function validateTask({ title }) {
  const errors = {};
  if (!title.trim()) errors.title = 'Title is required.';
  else if (title.trim().length > TITLE_MAX) errors.title = `Title cannot exceed ${TITLE_MAX} characters.`;
  return errors;
}

// "2026-12-20T00:00:00.000Z" -> "2026-12-20" (value for <input type="date">)
export function toDateInput(iso) {
  return iso ? iso.slice(0, 10) : '';
}

// Due dates are stored as midnight UTC, so format them in UTC to avoid
// showing the previous day in time zones behind UTC.
export function formatDueDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isOverdue(task) {
  if (!task.dueDate || task.isCompleted) return false;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return toDateInput(task.dueDate) < today;
}
