"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "../lib/api";

export default function Header({title,subtitle}) {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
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
    <header className="header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>

      <div className="header-right">
        {user && (
          <div className="user-info">
            <div className="avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>

            <div className="user-name">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
        )}

        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}