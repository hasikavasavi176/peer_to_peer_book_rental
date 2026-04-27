"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function CreateListingPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    condition: "Good",
    price: "",
    duration: "1 Semester",
    photoUrl: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || "Failed to create listing");
      }
      
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  return (
    <>
      <Navbar />
      <div className="container min-h-screen py-10">
        <div className="glass-panel mx-auto" style={{ maxWidth: "600px", padding: "40px" }}>
          <h2 style={{ fontSize: "1.8rem", fontWeight: "700", marginBottom: "12px" }}>List a Book for Rent</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "32px", fontSize: "0.95rem" }}>
            Provide details about the book you want to lend to peers. Honest conditions help maintain trust in Pragati Peer Rentals.
          </p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {error && <div style={{ color: "#ef4444", background: "rgba(239, 68, 68, 0.1)", padding: "12px", borderRadius: "8px", textAlign: "center", border: "1px solid rgba(239, 68, 68, 0.2)" }}>{error}</div>}
            
            <div>
              <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Book Title</label>
              <input type="text" name="title" required value={formData.title} onChange={handleChange} placeholder="e.g. Engineering Mathematics by B.S. Grewal" />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Description & Author</label>
              <textarea name="description" required value={formData.description} onChange={handleChange} rows={3} placeholder="Provide author name and any specifics..."></textarea>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Condition</label>
                <select name="condition" value={formData.condition} onChange={handleChange} required>
                  <option value="Like New">Like New</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair (some highlights/notes)</option>
                  <option value="Poor">Poor (missing pages)</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Expected Rental Price (₹)</label>
                <input type="text" name="price" required value={formData.price} onChange={handleChange} placeholder="e.g. 50" />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Maximum Rental Duration</label>
                <select name="duration" value={formData.duration} onChange={handleChange} required>
                  <option value="1 Week">1 Week</option>
                  <option value="1 Month">1 Month</option>
                  <option value="1 Semester">1 Semester</option>
                  <option value="1 Year">1 Year</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "8px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Photo URL (Optional)</label>
                <input type="url" name="photoUrl" value={formData.photoUrl} onChange={handleChange} placeholder="https://ik.imagekit.io/..." />
              </div>
            </div>
            
            <button type="submit" className="primary" disabled={loading} style={{ marginTop: "12px" }}>
              {loading ? "Listing Book..." : "List Book"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
