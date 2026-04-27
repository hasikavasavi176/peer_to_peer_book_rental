"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { Book } from "lucide-react";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    async function fetchListings() {
      try {
        const res = await fetch("/api/listings");
        const data = await res.json();
        setListings(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    if (status === "authenticated") fetchListings();
  }, [status]);

  if (status === "loading" || loading) {
    return <div className="container min-h-screen pt-20" style={{ color: "var(--text-muted)" }}>Loading books...</div>;
  }

  if (!session) return null;

  return (
    <>
      <Navbar />
      <div className="container" style={{ paddingTop: "40px", paddingBottom: "40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: "700" }}>Available Books</h1>
            <p style={{ color: "var(--text-muted)", marginTop: "4px" }}>Browse what other Pragati students have listed.</p>
          </div>
        </div>

        {listings.length === 0 ? (
          <div className="glass-card animate-fade-in" style={{ textAlign: "center", padding: "40px 20px" }}>
            <p style={{ color: "var(--text-muted)" }}>No books available right now.</p>
            <p style={{ fontSize: "0.9rem", marginTop: "8px" }}>Be the first to list a book!</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "24px" }}>
            {listings.map((item, idx) => (
              <Link href={`/dashboard/${item.id}`} key={item.id} style={{ textDecoration: "none" }}>
                <div className="glass-card animate-fade-in" style={{ animationDelay: `${idx * 0.1}s`, height: "100%", display: "flex", flexDirection: "column" }}>
                  {item.photoUrl ? (
                    <div style={{ width: "100%", height: "200px", borderRadius: "8px", overflow: "hidden", marginBottom: "16px" }}>
                      <img src={item.photoUrl} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  ) : (
                    <div style={{ width: "100%", height: "200px", borderRadius: "8px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
                      <Book size={48} color="var(--text-muted)" opacity={0.5} />
                    </div>
                  )}
                  <h3 style={{ fontSize: "1.2rem", fontWeight: "600", marginBottom: "8px", color: "var(--text-main)" }}>{item.title}</h3>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "0.9rem" }}>
                    <span style={{ color: "var(--accent-color)", fontWeight: "600" }}>₹{item.price} / {item.duration}</span>
                    <span style={{ background: "var(--glass-bg)", padding: "2px 8px", borderRadius: "12px", fontSize: "0.8rem", color: "var(--text-main)" }}>{item.condition}</span>
                  </div>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "auto" }}>
                    Listed by {item.user.name} ({item.user.branch})
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
