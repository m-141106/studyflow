export default function TaskCard({
  task,
  subject,
  onEdit,
  onDelete,
}) {
  return (
    <div className="task-card">
      <div className="task-main">
        <div className={`task-status ${task.status}`}>
          {task.status === "completed" ? "✓" : ""}
        </div>

        <div className="task-content">
          <h3>{task.title}</h3>

          {task.description && (
            <p>{task.description}</p>
          )}

          <div className="task-meta">
            {subject && (
              <span className="badge subject-badge">
                {subject.name}
              </span>
            )}

            <span className={`badge priority-${task.priority}`}>
              {task.priority}
            </span>

            <span className={`badge status-${task.status}`}>
              {task.status}
            </span>

            {task.due_date && (
              <span className="task-date">
                Due {new Date(task.due_date).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="task-actions">
        <button onClick={() => onEdit(task)}>Edit</button>
        <button
          className="danger-text"
          onClick={() => onDelete(task.id)}
        >
          Delete
        </button>
      </div>
    </div>
  );
}