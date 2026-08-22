"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { name: "Dashboard", href: "/dashboard", icon: "⌂" },
  { name: "Tasks", href: "/tasks", icon: "✓" },
  { name: "Subjects", href: "/subjects", icon: "▣" },
  { name: "Exams", href: "/exams", icon: "▤" },
  { name: "Study Sessions", href: "/study-sessions", icon: "◷" },
  { name: "Settings", href: "/settings", icon: "⚙" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-mark">S</div>
        <div>
          <h2>StudyOS</h2>
          <span>Study smarter.</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${active ? "active" : ""}`}
            >
              <span className="nav-icon">{link.icon}</span>
              {link.name}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <div className="tip-icon">✦</div>
          <div>
            <strong>Stay consistent</strong>
            <p>Small progress adds up.</p>
          </div>
        </div>
      </div>
    </aside>
  );
}