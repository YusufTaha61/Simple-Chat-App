"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Chat({ username }) {
  const router = useRouter();
  const [messages, setMessages] = useState([]);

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
  }, []);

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

      <ul>
        {messages.map((m) => (
          <li key={m.id}>
            <strong>{m.username}</strong>{" "}
            <small>{new Date(m.createdAt).toLocaleString()}</small>
            <div>{m.text}</div>
          </li>
        ))}
        {messages.length === 0 && <li>No messages yet.</li>}
      </ul>
    </main>
  );
}
