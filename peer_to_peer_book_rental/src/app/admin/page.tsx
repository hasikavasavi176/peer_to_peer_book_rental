"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Trash2, ShieldAlert } from "lucide-react";

export default function AdminDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState("listings");

  const [listings, setListings] = useState<any[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [settings, setSettings] = useState({ backgroundColor: "#0f172a", accentColor: "#3b82f6" });
  
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (status === "unauthenticated" || (status === "authenticated" && session?.user?.role !== "ADMIN")) {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  const fetchData = async () => {
    if (tab === "listings") {
      const res = await fetch("/api/admin/listings");
      setListings(await res.json());
    } else if (tab === "chats") {
      const res = await fetch("/api/admin/chats");
      setChats(await res.json());
    } else if (tab === "settings") {
      const res = await fetch("/api/admin/settings");
      setSettings(await res.json());
    }
  };

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role === "ADMIN") {
      fetchData();
    }
  }, [status, tab]);

  const deleteListing = async (id: string) => {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    await fetch(`/api/admin/listings?id=${id}`, { method: "DELETE" });
    fetchData();
  };

  const saveSettings = async () => {
    await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings)
    });
    alert("Settings saved. Refresh the page to see changes.");
  };

  if (status === "loading" || session?.user?.role !== "ADMIN") return null;

  return (
    <>
      <Navbar />
      <div className="container py-10">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "32px" }}>
          <ShieldAlert size={32} color="#ef4444" />
          <h1 style={{ fontSize: "2rem", fontWeight: "700" }}>Admin Control Panel</h1>
        </div>

        <div style={{ display: "flex", gap: "16px", marginBottom: "32px" }}>
          {["listings", "chats", "settings"].map(t => (
            <button 
              key={t}
              className={tab === t ? "primary" : "secondary"}
              onClick={() => setTab(t)}
              style={{ textTransform: "capitalize" }}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="glass-panel" style={{ padding: "32px", minHeight: "50vh" }}>
          
          {tab === "listings" && (
            <div>
              <h2 style={{ marginBottom: "16px" }}>Manage Listigs</h2>
              <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--glass-border)", color: "var(--text-muted)" }}>
                    <th style={{ padding: "12px" }}>Title</th>
                    <th style={{ padding: "12px" }}>Lister</th>
                    <th style={{ padding: "12px" }}>Date</th>
                    <th style={{ padding: "12px" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map(l => (
                    <tr key={l.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td style={{ padding: "12px" }}>{l.title}</td>
                      <td style={{ padding: "12px" }}>{l.user.name} ({l.user.rollNumber})</td>
                      <td style={{ padding: "12px" }}>{new Date(l.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: "12px" }}>
                        <button onClick={() => deleteListing(l.id)} style={{ background: "transparent", color: "#ef4444", border: "none", cursor: "pointer" }}><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "chats" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h2>Chat History / Conflict Resolution</h2>
                <input 
                  type="text" 
                  placeholder="Search roll number or name..." 
                  value={search} 
                  onChange={e => setSearch(e.target.value)} 
                  style={{ width: "300px" }}
                />
              </div>
              <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: "8px", padding: "16px", maxHeight: "60vh", overflowY: "auto" }}>
                {chats.filter(c => 
                  c.sender.rollNumber.includes(search) || 
                  c.sender.name.toLowerCase().includes(search.toLowerCase()) ||
                  c.receiver.rollNumber.includes(search) || 
                  c.receiver.name.toLowerCase().includes(search.toLowerCase())
                ).map(c => (
                  <div key={c.id} style={{ padding: "12px", borderBottom: "1px solid var(--glass-border)", display: "flex", gap: "16px" }}>
                    <div style={{ width: "150px", fontSize: "0.85rem", color: "var(--text-muted)" }}>
                      {new Date(c.timestamp).toLocaleString()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <strong>{c.sender.name} ({c.sender.rollNumber})</strong> to <strong>{c.receiver.name} ({c.receiver.rollNumber})</strong>
                      <div style={{ marginTop: "4px", background: "rgba(255,255,255,0.05)", padding: "8px", borderRadius: "6px", fontFamily: "monospace" }}>
                        {c.content}
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--accent-color)", marginTop: "4px" }}>Listing: {c.listing.title}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div style={{ maxWidth: "500px" }}>
              <h2 style={{ marginBottom: "24px" }}>App Branding</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "8px" }}>Background Color (HEX)</label>
                  <div style={{ display: "flex", gap: "12px" }}>
                     <input type="color" value={settings.backgroundColor || "#0f172a"} onChange={e => setSettings({...settings, backgroundColor: e.target.value})} style={{ width: "50px", padding: "0", height: "40px" }} />
                     <input type="text" value={settings.backgroundColor || "#0f172a"} onChange={e => setSettings({...settings, backgroundColor: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "8px" }}>Accent Color (HEX)</label>
                  <div style={{ display: "flex", gap: "12px" }}>
                     <input type="color" value={settings.accentColor || "#3b82f6"} onChange={e => setSettings({...settings, accentColor: e.target.value})} style={{ width: "50px", padding: "0", height: "40px" }} />
                     <input type="text" value={settings.accentColor || "#3b82f6"} onChange={e => setSettings({...settings, accentColor: e.target.value})} />
                  </div>
                </div>
                <button className="primary" onClick={saveSettings}>Save Theme</button>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
