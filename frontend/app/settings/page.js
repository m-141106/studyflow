"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";

import { getCurrentUser } from "../../lib/api";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      router.replace("/login");
      return;
    }

    async function loadUser() {
      try {
        const data = await getCurrentUser();
        setUser(data);
      } catch {
        localStorage.removeItem("access_token");
        router.replace("/login");
      }
    }

    loadUser();
  }, [router]);

  function logout() {
    localStorage.removeItem("access_token");
    router.replace("/login");
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header
          title="Settings"
          subtitle="Manage your StudyOS account."
        />

        <section className="dashboard-card settings-card">
          <h2>Profile</h2>

          {user && (
            <div className="profile-info">
              <div className="profile-avatar">
                {user.name
                  ?.charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <h3>{user.name}</h3>
                <p>{user.email}</p>
              </div>
            </div>
          )}
        </section>

        <section className="dashboard-card danger-card">
          <h2>Account</h2>

          <p>
            Logging out will remove your current
            session from this browser.
          </p>

          <button
            className="danger-button"
            onClick={logout}
          >
            Log out
          </button>
        </section>
      </main>
    </div>
  );
}