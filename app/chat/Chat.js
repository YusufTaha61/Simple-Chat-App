"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function Chat({ username }) {
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  async function loadMessages() {
    const res = await fetch("/api/messages", { cache: "no-store" });
    if (res.status === 401) return router.push("/login");
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages);
    }
  }

  useEffect(() => {
    loadMessages();
    // Simple polling: ask the server for new messages every 3 seconds
    const timer = setInterval(loadMessages, 3000);
    return () => clearInterval(timer);
  }, []);

  // Keep the list scrolled to the newest message
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages.length]);

  async function sendMessage(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    setSending(false);
    if (res.ok) {
      setText("");
      loadMessages();
    }
  }

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <main>
      <header>
        <h1>Chat</h1>
        <span>
          {username} <button onClick={logout}>Log out</button>
        </span>
      </header>

      <ul ref={listRef}>
        {messages.map((m) => (
          <li key={m.id}>
            <strong>{m.username}</strong>{" "}
            <small>{new Date(m.createdAt).toLocaleString()}</small>
            <div>{m.text}</div>
          </li>
        ))}
        {messages.length === 0 && <li>No messages yet.</li>}
      </ul>

      <form onSubmit={sendMessage}>
        <input
          placeholder="Write a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
        />
        <button type="submit" disabled={sending}>Send</button>
      </form>
    </main>
  );
}
