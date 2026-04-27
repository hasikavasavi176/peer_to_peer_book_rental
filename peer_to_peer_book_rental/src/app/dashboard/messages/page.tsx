"use client";

import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import Navbar from "@/components/Navbar";
import { Suspense } from "react";
import { MessageCircle } from "lucide-react";

function MessagesContent() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [inbox, setInbox] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<{listingId: string, partnerId: string, partnerName: string, listingTitle: string} | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [draft, setDraft] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Read URL params for starting a new chat from a listing
  const paramListing = searchParams.get("listing");
  const paramUser = searchParams.get("user");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchInbox = async () => {
    const res = await fetch("/api/messages");
    if (res.ok) {
      const data = await res.json();
      setInbox(data);
    }
  };

  const fetchMessages = async (listingId: string, partnerId: string) => {
    const res = await fetch(`/api/messages?listingId=${listingId}&partnerId=${partnerId}`);
    if (res.ok) {
      const data = await res.json();
      setMessages(data);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchInbox();
    }
  }, [status]);

  useEffect(() => {
    if (paramListing && paramUser && status === "authenticated") {
      setActiveChat({
        listingId: paramListing,
        partnerId: paramUser,
        partnerName: "Partner", // We fetch exact name dynamically inside chat or we can just pass it
        listingTitle: "Listing" 
      });
      fetchMessages(paramListing, paramUser);
    }
  }, [paramListing, paramUser, status]);

  const selectChat = (chat: any) => {
    setActiveChat({
      listingId: chat.listingId,
      partnerId: chat.partnerId,
      partnerName: chat.partnerName,
      listingTitle: chat.listingTitle
    });
    fetchMessages(chat.listingId, chat.partnerId);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeChat) return;

    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: draft,
        listingId: activeChat.listingId,
        receiverId: activeChat.partnerId
      })
    });

    if (res.ok) {
      setDraft("");
      fetchMessages(activeChat.listingId, activeChat.partnerId);
      fetchInbox(); // update latest message in sidebar
    }
  };

  // Setup simple polling for latest messages if active chat
  useEffect(() => {
    if (!activeChat) return;
    const interval = setInterval(() => {
      fetchMessages(activeChat.listingId, activeChat.partnerId);
    }, 5000);
    return () => clearInterval(interval);
  }, [activeChat]);

  if (status === "loading") return <div className="container min-h-screen pt-20">Loading...</div>;

  return (
    <>
      <Navbar />
      <div className="container py-10">
        <h1 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "24px" }}>Messages</h1>
        
        <div className="glass-panel" style={{ display: "flex", height: "70vh", overflow: "hidden" }}>
          
          {/* Inbox Sidebar */}
          <div style={{ width: "300px", borderRight: "1px solid var(--glass-border)", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "16px", borderBottom: "1px solid var(--glass-border)", background: "rgba(0,0,0,0.2)" }}>
              <h3 style={{ fontWeight: 600 }}>Active Chats</h3>
            </div>
            <div style={{ flex: 1, overflowY: "auto" }}>
              {inbox.length === 0 ? (
                <div style={{ padding: "24px", color: "var(--text-muted)", textAlign: "center", fontSize: "0.9rem" }}>No messages yet</div>
              ) : (
                inbox.map((chat, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => selectChat(chat)}
                    style={{ 
                      padding: "16px", 
                      borderBottom: "1px solid rgba(255,255,255,0.05)", 
                      cursor: "pointer",
                      background: activeChat?.listingId === chat.listingId && activeChat?.partnerId === chat.partnerId ? "rgba(59, 130, 246, 0.1)" : "transparent"
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>{chat.partnerName}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--accent-color)" }}>Re: {chat.listingTitle}</div>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: "4px" }}>
                      {chat.latestMessage}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            {activeChat ? (
              <>
                <div style={{ padding: "16px 24px", borderBottom: "1px solid var(--glass-border)", background: "rgba(0,0,0,0.2)" }}>
                  <h3 style={{ fontWeight: 600 }}>{activeChat.partnerName}</h3>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>About: {activeChat.listingTitle}</div>
                </div>
                
                <div style={{ flex: 1, padding: "24px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px" }}>
                  {messages.map(m => {
                    const isMe = m.senderId === session?.user?.id;
                    return (
                      <div key={m.id} style={{ alignSelf: isMe ? "flex-end" : "flex-start", maxWidth: "70%" }}>
                        <div style={{
                          background: isMe ? "var(--accent-color)" : "rgba(255,255,255,0.1)",
                          color: isMe ? "#fff" : "var(--text-main)",
                          padding: "10px 16px",
                          borderRadius: "16px",
                          borderBottomRightRadius: isMe ? "4px" : "16px",
                          borderBottomLeftRadius: isMe ? "16px" : "4px"
                        }}>
                          {m.content}
                        </div>
                        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "4px", textAlign: isMe ? "right" : "left" }}>
                          {new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      </div>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <div style={{ padding: "20px", borderTop: "1px solid var(--glass-border)", background: "rgba(0,0,0,0.2)" }}>
                  <form onSubmit={sendMessage} style={{ display: "flex", gap: "12px" }}>
                    <input 
                      type="text" 
                      placeholder="Type a message..." 
                      value={draft}
                      onChange={e => setDraft(e.target.value)}
                      style={{ flex: 1, background: "rgba(15,23,42,0.8)" }}
                    />
                    <button type="submit" className="primary" style={{ padding: "12px 24px" }}>Send</button>
                  </form>
                </div>
              </>
            ) : (
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", flexDirection: "column", gap: "12px" }}>
                <div style={{ background: "rgba(255,255,255,0.05)", padding: "24px", borderRadius: "50%" }}>
                  <MessageCircle size={48} opacity={0.5} />
                </div>
                <div>Select a chat to start messaging</div>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}

export default function MessagesInboxPage() {
  return (
    <Suspense fallback={<div className="container min-h-screen pt-20">Loading Messages...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
