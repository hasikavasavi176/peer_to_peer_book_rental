"use client";

import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { MessageCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function ListingDetailsPage() {
  const { data: session, status } = useSession();
  const { id } = useParams();
  const router = useRouter();
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    async function fetchDetails() {
      try {
        const res = await fetch(`/api/listings?id=${id}`);
        const data = await res.json();
        setListing(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    if (status === "authenticated" && id) fetchDetails();
  }, [status, id]);

  const handleMessage = async () => {
    // We will redirect to messages page prefilled or initiate a chat
    router.push(`/dashboard/messages?user=${listing.userId}&listing=${listing.id}`);
  };

  if (status === "loading" || loading) return <div className="container min-h-screen pt-20">Loading details...</div>;
  if (!listing) return <div className="container min-h-screen pt-20">Listing not found</div>;

  const isOwner = session?.user?.id === listing.userId;

  return (
    <>
      <Navbar />
      <div className="container py-10">
        <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", marginBottom: "24px" }}>
          <ArrowLeft size={16} /> Back to Books
        </Link>
        
        <div className="glass-panel" style={{ padding: "40px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px" }}>
          <div>
            {listing.photoUrl ? (
              <img src={listing.photoUrl} alt="Book cover" style={{ width: "100%", borderRadius: "12px", boxShadow: "var(--glass-shadow)" }} />
            ) : (
              <div style={{ width: "100%", height: "400px", borderRadius: "12px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "1.2rem" }}>No image provided</span>
              </div>
            )}
          </div>
          
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ background: "rgba(15, 23, 42, 0.6)", padding: "8px 16px", borderRadius: "20px", display: "inline-block", width: "fit-content", marginBottom: "16px", color: "var(--accent-color)" }}>
              {listing.status}
            </div>
            <h1 style={{ fontSize: "2.5rem", fontWeight: "700", marginBottom: "16px" }}>{listing.title}</h1>
            
            <div style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "24px", color: "var(--text-main)" }}>
              ₹{listing.price} <span style={{ fontSize: "1rem", color: "var(--text-muted)", fontWeight: "400" }}>for {listing.duration}</span>
            </div>

            <p style={{ color: "var(--text-muted)", lineHeight: "1.6", marginBottom: "32px" }}>
              {listing.description}
            </p>

            <div style={{ background: "rgba(255,255,255,0.03)", padding: "20px", borderRadius: "12px", marginBottom: "32px", border: "1px solid var(--glass-border)" }}>
              <h3 style={{ marginBottom: "12px", fontSize: "1.1rem" }}>Lister Details</h3>
              <div style={{ display: "grid", gap: "8px", color: "var(--text-muted)", fontSize: "0.95rem" }}>
                <div><strong>Name:</strong> {listing.user.name}</div>
                <div><strong>Branch:</strong> {listing.user.branch}</div>
                <div><strong>Condition:</strong> {listing.condition}</div>
                <div><strong>Listing Date:</strong> {new Date(listing.createdAt).toLocaleDateString()}</div>
              </div>
            </div>

            <div style={{ marginTop: "auto" }}>
              {!isOwner ? (
                <button className="primary" style={{ width: "100%", padding: "16px", fontSize: "1.1rem" }} onClick={handleMessage}>
                  <MessageCircle size={20} /> Message Lister
                </button>
              ) : (
                <div style={{ textAlign: "center", color: "var(--text-muted)", background: "rgba(255,255,255,0.05)", padding: "16px", borderRadius: "8px" }}>
                  This is your listing.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
