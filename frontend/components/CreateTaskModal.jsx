"use client";

import { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  description: "",
  status: "pending",
  priority: "medium",
  due_date: "",
  subject_id: "",
};

export default function CreateTaskModal({
  isOpen,
  onClose,
  onSubmit,
  subjects,
  editingTask,
}) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title || "",
        description: editingTask.description || "",
        status: editingTask.status || "pending",
        priority: editingTask.priority || "medium",
        due_date: editingTask.due_date
          ? editingTask.due_date.slice(0, 16)
          : "",
        subject_id: editingTask.subject_id
          ? String(editingTask.subject_id)
          : "",
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingTask, isOpen]);

  if (!isOpen) return null;

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    onSubmit({
      title: form.title,
      description: form.description || null,
      status: form.status,
      priority: form.priority,
      due_date: form.due_date
        ? new Date(form.due_date).toISOString()
        : null,
      subject_id: form.subject_id
        ? Number(form.subject_id)
        : null,
    });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>
              {editingTask ? "Edit Task" : "Create Task"}
            </h2>
            <p>
              {editingTask
                ? "Update your task."
                : "Add something to get done."}
            </p>
          </div>

          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Complete linked list questions"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Add some details..."
          />

          <div className="form-row">
            <div>
              <label>Subject</label>
              <select
                name="subject_id"
                value={form.subject_id}
                onChange={handleChange}
              >
                <option value="">No subject</option>
                {subjects.map((subject) => (
                  <option
                    key={subject.id}
                    value={subject.id}
                  >
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Priority</label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div>
              <label>Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">
                  In Progress
                </option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label>Due date</label>
              <input
                type="datetime-local"
                name="due_date"
                value={form.due_date}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
            >
              {editingTask ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}