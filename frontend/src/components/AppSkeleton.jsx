// Full-page skeleton shown while the app checks for an existing session.
import TaskSkeleton from './TaskSkeleton.jsx';

export default function AppSkeleton() {
  return (
    <div className="app-shell" aria-busy="true">
      <header className="topbar">
        <div className="skeleton skeleton-line" style={{ width: 120, height: 20 }} />
        <div className="skeleton skeleton-line" style={{ width: 90, height: 32 }} />
      </header>
      <main className="dashboard">
        <p className="sr-only" role="status">Loading…</p>
        <ul className="task-list">
          <TaskSkeleton />
          <TaskSkeleton />
          <TaskSkeleton />
        </ul>
      </main>
    </div>
  );
}
