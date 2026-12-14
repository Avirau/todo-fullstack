// Placeholder card shown while tasks are loading.
export default function TaskSkeleton() {
  return (
    <li className="task-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-circle" />
      <div className="skeleton-lines">
        <div className="skeleton skeleton-line" style={{ width: '60%' }} />
        <div className="skeleton skeleton-line" style={{ width: '90%' }} />
        <div className="skeleton skeleton-line short" style={{ width: '30%' }} />
      </div>
    </li>
  );
}
