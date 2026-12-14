// Main dashboard: create, list, filter, complete, edit and delete tasks.
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskItem from '../components/TaskItem.jsx';
import TaskSkeleton from '../components/TaskSkeleton.jsx';

const FILTERS = [
  { key: 'all', label: 'All', query: '' },
  { key: 'active', label: 'Active', query: '?completed=false' },
  { key: 'completed', label: 'Completed', query: '?completed=true' },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const notify = useToast();
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState('all');
  const latestRequest = useRef(0);

  // Does a task belong in the list for the current filter?
  const matchesFilter = useCallback(
    (task) => filter === 'all' || (filter === 'completed') === task.isCompleted,
    [filter]
  );

  // Errors with status 401 are handled globally (redirect to login).
  const reportError = useCallback(
    (prefix, err) => {
      if (err.status !== 401) notify.error(`${prefix}: ${err.message}`);
    },
    [notify]
  );

  const loadTasks = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setStatus('loading');
    try {
      const query = FILTERS.find((f) => f.key === filter).query;
      const data = await api(`/tasks${query}`);
      if (requestId !== latestRequest.current) return; // a newer request replaced this one
      setTasks(data);
      setStatus('ready');
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setLoadError(err.message);
      setStatus('error');
      reportError('Could not load tasks', err);
    }
  }, [filter, reportError]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleCreate(values) {
    try {
      const body = { ...values };
      if (!body.dueDate) delete body.dueDate;
      const task = await api('/tasks', { method: 'POST', body });
      if (matchesFilter(task)) setTasks((list) => [task, ...list]);
      notify.success('Task added.');
      return true;
    } catch (err) {
      reportError('Could not add task', err);
      return false;
    }
  }

  // Replace a task in the list, or drop it if it no longer fits the filter.
  function applyUpdate(updated) {
    setTasks((list) =>
      matchesFilter(updated) ? list.map((t) => (t.id === updated.id ? updated : t)) : list.filter((t) => t.id !== updated.id)
    );
  }

  async function handleToggle(task) {
    try {
      const updated = await api(`/tasks/${task.id}`, { method: 'PATCH', body: { isCompleted: !task.isCompleted } });
      applyUpdate(updated);
      notify.success(updated.isCompleted ? 'Task completed.' : 'Task marked as not completed.');
      return true;
    } catch (err) {
      reportError('Could not update task', err);
      return false;
    }
  }

  async function handleUpdate(id, values) {
    try {
      const updated = await api(`/tasks/${id}`, { method: 'PATCH', body: values });
      applyUpdate(updated);
      notify.success('Task updated.');
      return true;
    } catch (err) {
      reportError('Could not save changes', err);
      return false;
    }
  }

  async function handleDelete(id) {
    try {
      await api(`/tasks/${id}`, { method: 'DELETE' });
      // Remove from the UI only after the server confirmed the deletion.
      setTasks((list) => list.filter((t) => t.id !== id));
      notify.success('Task deleted.');
      return true;
    } catch (err) {
      reportError('Could not delete task', err);
      return false;
    }
  }

  const completedCount = tasks.filter((t) => t.isCompleted).length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>To-Do App</span>
        </div>
        <div className="user-menu">
          <span className="user-name">
            Hi, <strong>{user.name}</strong>
          </span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <main className="dashboard">
        <section className="panel" aria-labelledby="new-task-heading">
          <h2 id="new-task-heading">New task</h2>
          <TaskForm onSubmit={handleCreate} />
        </section>

        <section aria-labelledby="tasks-heading">
          <div className="list-header">
            <h2 id="tasks-heading">
              Your tasks
              {status === 'ready' && (
                <span className="count">
                  {tasks.length} shown{filter === 'all' && tasks.length > 0 ? ` · ${completedCount} completed` : ''}
                </span>
              )}
            </h2>
            <div className="filters" role="group" aria-label="Filter tasks">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`chip${filter === f.key ? ' active' : ''}`}
                  aria-pressed={filter === f.key}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {status === 'loading' && (
            <>
              <p className="sr-only" role="status">
                Loading tasks…
              </p>
              <ul className="task-list" aria-busy="true">
                <TaskSkeleton />
                <TaskSkeleton />
                <TaskSkeleton />
              </ul>
            </>
          )}

          {status === 'error' && (
            <div className="empty-state error-state" role="alert">
              <p>Couldn&apos;t load your tasks.</p>
              <p className="muted">{loadError}</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={loadTasks}>
                Try again
              </button>
            </div>
          )}

          {status === 'ready' && tasks.length === 0 && (
            <div className="empty-state">
              <p>{filter === 'all' ? 'No tasks yet.' : `No ${filter} tasks.`}</p>
              <p className="muted">{filter === 'all' ? 'Add your first task using the form.' : 'Try another filter.'}</p>
            </div>
          )}

          {status === 'ready' && tasks.length > 0 && (
            <ul className="task-list">
              {tasks.map((task) => (
                <TaskItem key={task.id} task={task} onToggle={handleToggle} onUpdate={handleUpdate} onDelete={handleDelete} />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
