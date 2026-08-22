"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import TaskCard from "../../components/TaskCard";
import CreateTaskModal from "../../components/CreateTaskModal";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getSubjects,
} from "../../lib/api";

export default function TasksPage() {
  const router = useRouter();

  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      router.replace("/login");
      return;
    }

    loadData();
  }, [router]);

  async function loadData() {
    try {
      const [tasksData, subjectsData] =
        await Promise.all([
          getTasks(),
          getSubjects(),
        ]);

      setTasks(tasksData);
      setSubjects(subjectsData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(data) {
    try {
      if (editingTask) {
        await updateTask(editingTask.id, data);
      } else {
        await createTask(data);
      }

      setShowModal(false);
      setEditingTask(null);
      await loadData();
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this task?")) return;

    try {
      await deleteTask(id);
      await loadData();
    } catch (error) {
      alert(error.message);
    }
  }

  function openCreate() {
    setEditingTask(null);
    setShowModal(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setShowModal(true);
  }

  const filteredTasks =
    filter === "all"
      ? tasks
      : tasks.filter(
          (task) => task.status === filter
        );

  function getSubject(id) {
    return subjects.find(
      (subject) => subject.id === id
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header
          title="Tasks"
          subtitle="Manage everything you need to get done."
        />

        <div className="page-toolbar">
          <div className="filter-tabs">
            {[
              ["all", "All"],
              ["pending", "Pending"],
              ["in_progress", "In Progress"],
              ["completed", "Completed"],
            ].map(([value, label]) => (
              <button
                key={value}
                className={
                  filter === value
                    ? "filter-tab active"
                    : "filter-tab"
                }
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            className="primary-button"
            onClick={openCreate}
          >
            + New Task
          </button>
        </div>

        {loading ? (
          <div className="loading-box">Loading tasks...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="large-empty">
            <div>✓</div>
            <h2>No tasks here</h2>
            <p>Create your first task to get started.</p>

            <button
              className="primary-button"
              onClick={openCreate}
            >
              + Create Task
            </button>
          </div>
        ) : (
          <div className="task-list">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                subject={getSubject(task.subject_id)}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        <CreateTaskModal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setEditingTask(null);
          }}
          onSubmit={handleSubmit}
          subjects={subjects}
          editingTask={editingTask}
        />
      </main>
    </div>
  );
}
