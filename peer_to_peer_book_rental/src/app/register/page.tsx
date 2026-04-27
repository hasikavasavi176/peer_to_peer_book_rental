"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    rollNumber: "",
    email: "",
    name: "",
    section: "",
    branch: "",
    phone: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || "Something went wrong");
      }
      
      router.push("/login");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  return (
    <div className="container min-h-screen flex items-center justify-center pt-10 pb-10">
      <div className="glass-panel" style={{ maxWidth: "550px", width: "100%", padding: "40px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <div style={{ background: 'var(--accent-glow)', padding: '16px', borderRadius: '50%' }}>
              <BookOpen size={32} color="var(--accent-color)" />
            </div>
          </div>
          <h1 className="nav-brand">Pragati Peer Rentals</h1>
          <p style={{ color: "var(--text-muted)", marginTop: "8px" }}>Create your exclusive student account</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          {error && <div style={{ gridColumn: "1 / -1", color: "#ef4444", background: "rgba(239, 68, 68, 0.1)", padding: "12px", borderRadius: "8px", textAlign: "center", border: "1px solid rgba(239, 68, 68, 0.2)" }}>{error}</div>}
          
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Full Name</label>
            <input type="text" name="name" required value={formData.name} onChange={handleChange} />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Roll Number</label>
            <input type="text" name="rollNumber" placeholder="21A31A0501" required value={formData.rollNumber} onChange={handleChange} />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>College Email</label>
            <input type="email" name="email" placeholder="student@pragati.ac.in" required value={formData.email} onChange={handleChange} />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Branch</label>
            <input type="text" name="branch" placeholder="CSE" required value={formData.branch} onChange={handleChange} />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Section</label>
            <input type="text" name="section" placeholder="A" required value={formData.section} onChange={handleChange} />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Phone Number</label>
            <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Password</label>
            <input type="password" name="password" required value={formData.password} onChange={handleChange} />
          </div>
          
          <button type="submit" className="primary" disabled={loading} style={{ gridColumn: "1 / -1", marginTop: "12px" }}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "24px", color: "var(--text-muted)", fontSize: "0.9rem" }}>
          Already have an account? <Link href="/login" style={{ fontWeight: 600 }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}
