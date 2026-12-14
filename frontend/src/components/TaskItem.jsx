// One task card: shows title, description and due date, with controls to
// complete, edit and delete it.
import { useState } from 'react';
import TaskForm from './TaskForm.jsx';
import { formatDueDate, isOverdue } from '../utils/tasks.js';

export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [mode, setMode] = useState('view'); // 'view' | 'edit' | 'confirm-delete'
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true);
    try {
      return await action();
    } finally {
      setBusy(false);
    }
  }

  if (mode === 'edit') {
    return (
      <li className="task-card editing">
        <TaskForm
          initialTask={task}
          submitLabel="Save changes"
          onCancel={() => setMode('view')}
          onSubmit={async (values) => {
            const ok = await onUpdate(task.id, values);
            if (ok) setMode('view');
            return ok;
          }}
        />
      </li>
    );
  }

  const overdue = isOverdue(task);

  return (
    <li className={`task-card${task.isCompleted ? ' completed' : ''}${busy ? ' busy' : ''}`} aria-busy={busy}>
      <input
        type="checkbox"
        className="task-check"
        id={`check-${task.id}`}
        checked={task.isCompleted}
        disabled={busy}
        onChange={() => run(() => onToggle(task))}
        aria-label={`Mark "${task.title}" as ${task.isCompleted ? 'not completed' : 'completed'}`}
      />

      <div className="task-body">
        <h3 className="task-title">{task.title}</h3>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          {task.dueDate ? (
            <span className={`badge${overdue ? ' badge-danger' : ''}`}>
              {overdue ? 'Overdue · ' : 'Due '}
              <time dateTime={task.dueDate.slice(0, 10)}>{formatDueDate(task.dueDate)}</time>
            </span>
          ) : (
            <span className="badge badge-muted">No due date</span>
          )}
          {task.isCompleted && <span className="badge badge-success">Completed</span>}
        </div>
      </div>

      <div className="task-actions">
        {mode === 'confirm-delete' ? (
          <div className="confirm" role="group" aria-label="Confirm delete">
            <span>Delete?</span>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={busy}
              onClick={async () => {
                const ok = await run(() => onDelete(task.id));
                if (!ok) setMode('view');
              }}
            >
              {busy ? 'Deleting…' : 'Yes'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setMode('view')}>
              No
            </button>
          </div>
        ) : (
          <>
            <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setMode('edit')} aria-label={`Edit "${task.title}"`}>
              Edit
            </button>
            <button type="button" className="btn btn-ghost btn-sm danger-text" disabled={busy} onClick={() => setMode('confirm-delete')} aria-label={`Delete "${task.title}"`}>
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}
