"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import StatCard from "../../components/StatCard";

import {
  getTasks,
  getSubjects,
  getExams,
  getStudySessions,
} from "../../lib/api";

export default function Dashboard() {
  const router = useRouter();

  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    async function loadData() {
      try {
        const [
          tasksData,
          subjectsData,
          examsData,
          sessionsData,
        ] = await Promise.all([
          getTasks(),
          getSubjects(),
          getExams(),
          getStudySessions(),
        ]);

        setTasks(tasksData);
        setSubjects(subjectsData);
        setExams(examsData);
        setSessions(sessionsData);
      } catch (error) {
        if (
          error.message.toLowerCase().includes("credentials") ||
          error.message.toLowerCase().includes("token")
        ) {
          localStorage.removeItem("access_token");
          router.replace("/login");
        }
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [router]);

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status !== "completed"
  ).length;

  const totalStudyMinutes = sessions.reduce(
    (total, session) => total + (session.duration || 0),
    0
  );

  const upcomingExams = [...exams]
    .filter(
      (exam) => new Date(exam.exam_date) >= new Date()
    )
    .sort(
      (a, b) =>
        new Date(a.exam_date) -
        new Date(b.exam_date)
    )
    .slice(0, 4);

  const recentTasks = [...tasks]
    .sort(
      (a, b) =>
        new Date(b.created_at) -
        new Date(a.created_at)
    )
    .slice(0, 5);

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header
          title="Dashboard"
          subtitle="Here's what's happening with your studies."
        />

        <section className="stats-grid">
          <StatCard
            title="Total Tasks"
            value={tasks.length}
            description={`${pendingTasks} still pending`}
            icon="✓"
          />

          <StatCard
            title="Completed"
            value={completedTasks}
            description="Tasks completed"
            icon="●"
          />

          <StatCard
            title="Subjects"
            value={subjects.length}
            description="Active subjects"
            icon="▣"
          />

          <StatCard
            title="Study Time"
            value={`${Math.floor(totalStudyMinutes / 60)}h ${
              totalStudyMinutes % 60
            }m`}
            description="Total recorded"
            icon="◷"
          />
        </section>

        <div className="dashboard-grid">
          <section className="dashboard-card">
            <div className="section-header">
              <div>
                <h2>Recent Tasks</h2>
                <p>Your latest tasks</p>
              </div>

              <button
                className="text-button"
                onClick={() => router.push("/tasks")}
              >
                View all →
              </button>
            </div>

            {recentTasks.length === 0 ? (
              <div className="empty-state">
                <span>✓</span>
                <p>No tasks yet.</p>
              </div>
            ) : (
              <div className="mini-task-list">
                {recentTasks.map((task) => (
                  <div
                    className="mini-task"
                    key={task.id}
                  >
                    <div
                      className={`mini-status ${
                        task.status
                      }`}
                    />

                    <div>
                      <strong>{task.title}</strong>
                      <span>
                        {task.priority} priority
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="dashboard-card">
            <div className="section-header">
              <div>
                <h2>Upcoming Exams</h2>
                <p>Don't let these sneak up on you.</p>
              </div>

              <button
                className="text-button"
                onClick={() => router.push("/exams")}
              >
                View all →
              </button>
            </div>

            {upcomingExams.length === 0 ? (
              <div className="empty-state">
                <span>▤</span>
                <p>No upcoming exams.</p>
              </div>
            ) : (
              <div className="exam-list">
                {upcomingExams.map((exam) => (
                  <div
                    className="exam-item"
                    key={exam.id}
                  >
                    <div className="exam-date">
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
                          { month: "short" }
                        )}
                      </span>
                    </div>

                    <div>
                      <strong>{exam.name}</strong>
                      <span>{exam.priority} priority</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="dashboard-card">
          <div className="section-header">
            <div>
              <h2>Study Overview</h2>
              <p>Your recorded study sessions</p>
            </div>

            <button
              className="text-button"
              onClick={() =>
                router.push("/study-sessions")
              }
            >
              View sessions →
            </button>
          </div>

          <div className="overview-row">
            <div className="overview-stat">
              <span>Sessions</span>
              <strong>{sessions.length}</strong>
            </div>

            <div className="overview-stat">
              <span>Total time</span>
              <strong>
                {Math.floor(totalStudyMinutes / 60)}h{" "}
                {totalStudyMinutes % 60}m
              </strong>
            </div>

            <div className="overview-stat">
              <span>Subjects</span>
              <strong>{subjects.length}</strong>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
