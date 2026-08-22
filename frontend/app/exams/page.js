"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";

import {
  getExams,
  createExam,
  updateExam,
  deleteExam,
  getSubjects,
} from "../../lib/api";

const emptyForm = {
  name: "",
  exam_date: "",
  syllabus: "",
  priority: "medium",
  subject_id: "",
};

export default function ExamsPage() {
  const router = useRouter();

  const [exams, setExams] = useState([]);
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
      const [examData, subjectData] =
        await Promise.all([
          getExams(),
          getSubjects(),
        ]);

      setExams(examData);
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
      ...form,
      exam_date: new Date(
        form.exam_date
      ).toISOString(),
      subject_id: form.subject_id
        ? Number(form.subject_id)
        : null,
      syllabus: form.syllabus || null,
    };

    try {
      if (editingId) {
        await updateExam(editingId, payload);
      } else {
        await createExam(payload);
      }

      resetForm();
      await loadData();
    } catch (error) {
      alert(error.message);
    }
  }

  function editExam(exam) {
    setEditingId(exam.id);

    setForm({
      name: exam.name,
      exam_date: exam.exam_date
        ? exam.exam_date.slice(0, 16)
        : "",
      syllabus: exam.syllabus || "",
      priority: exam.priority || "medium",
      subject_id: exam.subject_id
        ? String(exam.subject_id)
        : "",
    });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function removeExam(id) {
    if (!confirm("Delete this exam?")) return;

    try {
      await deleteExam(id);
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

  const sortedExams = [...exams].sort(
    (a, b) =>
      new Date(a.exam_date) -
      new Date(b.exam_date)
  );

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header
          title="Exams"
          subtitle="Keep track of what is coming up."
        />

        <div className="two-column-layout">
          <section className="dashboard-card">
            <h2>
              {editingId
                ? "Edit Exam"
                : "Add Exam"}
            </h2>

            <p className="form-subtitle">
              Keep your exam schedule in one place.
            </p>

            <form onSubmit={handleSubmit}>
              <label>Exam name</label>
              <input
                name="name"
                value={form.name}
                onChange={changeForm}
                placeholder="e.g. Data Structures Midterm"
                required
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

              <label>Exam date</label>
              <input
                type="datetime-local"
                name="exam_date"
                value={form.exam_date}
                onChange={changeForm}
                required
              />

              <label>Priority</label>
              <select
                name="priority"
                value={form.priority}
                onChange={changeForm}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>

              <label>Syllabus</label>
              <textarea
                name="syllabus"
                value={form.syllabus}
                onChange={changeForm}
                placeholder="Topics covered..."
              />

              <div className="form-buttons">
                <button
                  className="primary-button"
                  type="submit"
                >
                  {editingId
                    ? "Save Changes"
                    : "Add Exam"}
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
              <h2>Upcoming Exams</h2>
              <span>{exams.length} total</span>
            </div>

            {loading ? (
              <div className="loading-box">
                Loading exams...
              </div>
            ) : sortedExams.length === 0 ? (
              <div className="large-empty">
                <div>▤</div>
                <h2>No exams yet</h2>
                <p>Add an exam to start planning.</p>
              </div>
            ) : (
              <div className="exam-cards">
                {sortedExams.map((exam) => {
                  const subject = getSubject(
                    exam.subject_id
                  );

                  return (
                    <div
                      className="exam-card"
                      key={exam.id}
                    >
                      <div className="exam-card-date">
                        <strong>
                          {new Date(
                            exam.exam_date
                          ).getDate()}
                        </strong>

                        <span>
                          {new Date(
                            exam.exam_date
                          ).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                            }
                          )}
                        </span>
                      </div>

                      <div className="exam-card-content">
                        <div className="exam-title-row">
                          <h3>{exam.name}</h3>

                          <span
                            className={`badge priority-${exam.priority}`}
                          >
                            {exam.priority}
                          </span>
                        </div>

                        {subject && (
                          <span className="exam-subject">
                            {subject.name}
                          </span>
                        )}

                        <p>
                          {new Date(
                            exam.exam_date
                          ).toLocaleString()}
                        </p>

                        {exam.syllabus && (
                          <div className="syllabus">
                            <strong>Syllabus:</strong>{" "}
                            {exam.syllabus}
                          </div>
                        )}

                        <div className="card-actions">
                          <button
                            onClick={() =>
                              editExam(exam)
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="danger-text"
                            onClick={() =>
                              removeExam(exam.id)
                            }
                          >
                            Delete
                          </button>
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
