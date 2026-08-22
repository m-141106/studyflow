"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";

import {
  getStudySessions,
  createStudySession,
  updateStudySession,
  deleteStudySession,
  getSubjects,
} from "../../lib/api";

const emptyForm = {
  topic: "",
  start_time: "",
  end_time: "",
  duration: "",
  notes: "",
  subject_id: "",
};

export default function StudySessionsPage() {
  const router = useRouter();

  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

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
      const [sessionData, subjectData] =
        await Promise.all([
          getStudySessions(),
          getSubjects(),
        ]);

      setSessions(sessionData);
      setSubjects(subjectData);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  function changeForm(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const payload = {
      topic: form.topic || null,
      start_time: new Date(
        form.start_time
      ).toISOString(),

      end_time: form.end_time
        ? new Date(form.end_time).toISOString()
        : null,

      duration: form.duration
        ? Number(form.duration)
        : null,

      notes: form.notes || null,

      subject_id: form.subject_id
        ? Number(form.subject_id)
        : null,
    };

    try {
      if (editingId) {
        await updateStudySession(
          editingId,
          payload
        );
      } else {
        await createStudySession(payload);
      }

      resetForm();
      await loadData();
    } catch (error) {
      alert(error.message);
    }
  }

  function editSession(session) {
    setEditingId(session.id);

    setForm({
      topic: session.topic || "",
      start_time: session.start_time
        ? session.start_time.slice(0, 16)
        : "",
      end_time: session.end_time
        ? session.end_time.slice(0, 16)
        : "",
      duration: session.duration || "",
      notes: session.notes || "",
      subject_id: session.subject_id
        ? String(session.subject_id)
        : "",
    });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function removeSession(id) {
    if (!confirm("Delete this study session?"))
      return;

    try {
      await deleteStudySession(id);
      await loadData();
    } catch (error) {
      alert(error.message);
    }
  }

  function getSubject(id) {
    return subjects.find(
      (subject) => subject.id === id
    );
  }

  const sortedSessions = [...sessions].sort(
    (a, b) =>
      new Date(b.start_time) -
      new Date(a.start_time)
  );

  const totalMinutes = sessions.reduce(
    (total, session) =>
      total + (session.duration || 0),
    0
  );

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header
          title="Study Sessions"
          subtitle="Track where your study time actually goes."
        />

        <div className="session-summary">
          <div>
            <span>Total sessions</span>
            <strong>{sessions.length}</strong>
          </div>

          <div>
            <span>Total study time</span>
            <strong>
              {Math.floor(totalMinutes / 60)}h{" "}
              {totalMinutes % 60}m
            </strong>
          </div>
        </div>

        <div className="two-column-layout">
          <section className="dashboard-card">
            <h2>
              {editingId
                ? "Edit Session"
                : "Record Study Session"}
            </h2>

            <p className="form-subtitle">
              Track what you studied and for how long.
            </p>

            <form onSubmit={handleSubmit}>
              <label>Topic</label>

              <input
                name="topic"
                value={form.topic}
                onChange={changeForm}
                placeholder="e.g. Linked Lists"
              />

              <label>Subject</label>

              <select
                name="subject_id"
                value={form.subject_id}
                onChange={changeForm}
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

              <label>Start time</label>

              <input
                type="datetime-local"
                name="start_time"
                value={form.start_time}
                onChange={changeForm}
                required
              />

              <label>End time</label>

              <input
                type="datetime-local"
                name="end_time"
                value={form.end_time}
                onChange={changeForm}
              />

              <label>Duration (minutes)</label>

              <input
                type="number"
                min="0"
                name="duration"
                value={form.duration}
                onChange={changeForm}
                placeholder="e.g. 90"
              />

              <label>Notes</label>

              <textarea
                name="notes"
                value={form.notes}
                onChange={changeForm}
                placeholder="What did you study?"
              />

              <div className="form-buttons">
                <button
                  type="submit"
                  className="primary-button"
                >
                  {editingId
                    ? "Save Changes"
                    : "Record Session"}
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
              <h2>Study History</h2>
              <span>{sessions.length} sessions</span>
            </div>

            {loading ? (
              <div className="loading-box">
                Loading sessions...
              </div>
            ) : sortedSessions.length === 0 ? (
              <div className="large-empty">
                <div>◷</div>
                <h2>No sessions yet</h2>
                <p>
                  Start recording your study time.
                </p>
              </div>
            ) : (
              <div className="session-list">
                {sortedSessions.map((session) => {
                  const subject = getSubject(
                    session.subject_id
                  );

                  return (
                    <div
                      className="session-card"
                      key={session.id}
                    >
                      <div className="session-icon">
                        ◷
                      </div>

                      <div className="session-content">
                        <div className="session-title-row">
                          <h3>
                            {session.topic ||
                              "Study Session"}
                          </h3>

                          {subject && (
                            <span className="badge subject-badge">
                              {subject.name}
                            </span>
                          )}
                        </div>

                        <p>
                          {new Date(
                            session.start_time
                          ).toLocaleString()}
                        </p>

                        {session.notes && (
                          <div className="session-notes">
                            {session.notes}
                          </div>
                        )}

                        <div className="session-bottom">
                          <strong>
                            {session.duration || 0} minutes
                          </strong>

                          <div className="card-actions">
                            <button
                              onClick={() =>
                                editSession(
                                  session
                                )
                              }
                            >
                              Edit
                            </button>

                            <button
                              className="danger-text"
                              onClick={() =>
                                removeSession(
                                  session.id
                                )
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
