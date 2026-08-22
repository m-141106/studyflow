"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";

import {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} from "../../lib/api";

export default function SubjectsPage() {
  const router = useRouter();

  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    code: "",
    color: "#8b5cf6",
  });

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      router.replace("/login");
      return;
    }

    loadSubjects();
  }, [router]);

  async function loadSubjects() {
    try {
      const data = await getSubjects();
      setSubjects(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm({
      name: "",
      code: "",
      color: "#8b5cf6",
    });

    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      if (editingId) {
        await updateSubject(editingId, form);
      } else {
        await createSubject(form);
      }

      resetForm();
      await loadSubjects();
    } catch (error) {
      alert(error.message);
    }
  }

  function editSubject(subject) {
    setEditingId(subject.id);

    setForm({
      name: subject.name,
      code: subject.code || "",
      color: subject.color || "#8b5cf6",
    });
  }

  async function removeSubject(id) {
    if (!confirm("Delete this subject?")) return;

    try {
      await deleteSubject(id);
      await loadSubjects();
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header
          title="Subjects"
          subtitle="Organize your academic subjects."
        />

        <div className="subjects-layout">
          <section className="dashboard-card subject-form-card">
            <h2>
              {editingId
                ? "Edit Subject"
                : "Add Subject"}
            </h2>

            <p className="form-subtitle">
              {editingId
                ? "Update subject details."
                : "Add a subject to organize your work."}
            </p>

            <form onSubmit={handleSubmit}>
              <label>Subject name</label>

              <input
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
                }
                placeholder="e.g. Data Structures"
                required
              />

              <label>Code</label>

              <input
                value={form.code}
                onChange={(e) =>
                  setForm({
                    ...form,
                    code: e.target.value,
                  })
                }
                placeholder="e.g. CSE203"
              />

              <label>Color</label>

              <input
                type="color"
                value={form.color}
                onChange={(e) =>
                  setForm({
                    ...form,
                    color: e.target.value,
                  })
                }
                className="color-input"
              />

              <div className="form-buttons">
                <button
                  className="primary-button"
                  type="submit"
                >
                  {editingId
                    ? "Save Changes"
                    : "Add Subject"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section>
            <div className="section-heading">
              <h2>Your Subjects</h2>
              <span>{subjects.length} subjects</span>
            </div>

            {loading ? (
              <div className="loading-box">
                Loading subjects...
              </div>
            ) : subjects.length === 0 ? (
              <div className="large-empty">
                <div>▣</div>
                <h2>No subjects yet</h2>
                <p>Add your first subject.</p>
              </div>
            ) : (
              <div className="subject-grid">
                {subjects.map((subject) => (
                  <div
                    className="subject-card"
                    key={subject.id}
                  >
                    <div
                      className="subject-color"
                      style={{
                        background:
                          subject.color ||
                          "#8b5cf6",
                      }}
                    />

                    <div className="subject-card-body">
                      <h3>{subject.name}</h3>

                      <span>
                        {subject.code ||
                          "No course code"}
                      </span>

                      <div className="card-actions">
                        <button
                          onClick={() =>
                            editSubject(subject)
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="danger-text"
                          onClick={() =>
                            removeSubject(subject.id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
