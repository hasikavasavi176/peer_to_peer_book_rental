"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { BookOpen, LogOut, Settings, PlusCircle, Inbox } from "lucide-react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="navbar">
      <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <BookOpen size={24} color="var(--accent-color)" />
        <span className="nav-brand">Pragati Peer Rentals</span>
      </Link>

      {session ? (
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <Link href="/dashboard/create" style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-main)" }}>
            <PlusCircle size={18} />
            <span style={{ fontSize: "0.9rem" }}>List Book</span>
          </Link>
          <Link href="/dashboard/messages" style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-main)" }}>
            <Inbox size={18} />
            <span style={{ fontSize: "0.9rem" }}>Messages</span>
          </Link>
          {session.user?.role === "ADMIN" && (
            <Link href="/admin" style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--accent-color)" }}>
              <Settings size={18} />
              <span style={{ fontSize: "0.9rem" }}>Admin</span>
            </Link>
          )}
          <button 
            onClick={() => signOut()} 
            style={{ 
              background: "transparent", 
              border: "1px solid var(--glass-border)", 
              color: "white", 
              padding: "6px 12px", 
              borderRadius: "6px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              cursor: "pointer"
            }}
          >
            <LogOut size={16} />
            <span style={{ fontSize: "0.9rem" }}>Logout</span>
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: "12px" }}>
          <Link href="/login" className="secondary" style={{ padding: "8px 16px", textDecoration: "none" }}>Log In</Link>
          <Link href="/register" className="primary" style={{ padding: "8px 16px", textDecoration: "none" }}>Register</Link>
        </div>
      )}
    </nav>
  );
}
