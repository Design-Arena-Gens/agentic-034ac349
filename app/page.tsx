'use client';
import Link from "next/link";
import { generateWorkflowFromBrief } from "@/lib/generator";
import { useState } from "react";

export default function HomePage() {
  return (
    <main style={{ padding: "40px 20px", maxWidth: 900, margin: "0 auto" }}>
      <h1 style={{ fontSize: 34, marginBottom: 12 }}>n8n AI Workflow Architect</h1>
      <p style={{ opacity: 0.85, marginBottom: 24 }}>
        Telegram-based assistant that turns simple briefs into: workflow JSON, technical docs, and usage instructions.
      </p>
      <section style={{ border: "1px solid #243043", borderRadius: 12, padding: 16, marginBottom: 24 }}>
        <h3 style={{ marginTop: 0 }}>Quick Demo (local)</h3>
        <ClientGenerator />
      </section>
      <section style={{ border: "1px solid #243043", borderRadius: 12, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Telegram Setup</h3>
        <ol>
          <li>Create a bot via BotFather and get <code>TELEGRAM_BOT_TOKEN</code>.</li>
          <li>Deploy this app. Then set webhook: open <code>/api/telegram/set-webhook</code> with your secret params.</li>
          <li>Chat your bot. Use <code>/start</code> or <code>/new</code>.</li>
        </ol>
        <p>
          Production URL: <code>https://agentic-034ac349.vercel.app</code>
        </p>
      </section>
    </main>
  );
}

function ClientGenerator() {
  const [brief, setBrief] = useState("When a new row is added to Google Sheets, send a Slack message.");
  const [result, setResult] = useState<null | { id: string; workflow: any; docs: string; usage: string }>(null);
  return (
    <div>
      <textarea
        style={{ width: "100%", minHeight: 100, padding: 12, borderRadius: 8, background: "#0f172a", color: "#e6edf3", border: "1px solid #243043" }}
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
      />
      <button
        style={{ marginTop: 12, padding: "10px 14px", background: "#2563eb", color: "white", border: "none", borderRadius: 8, cursor: "pointer" }}
        onClick={() => setResult(generateWorkflowFromBrief(brief))}
      >
        Generate
      </button>
      {result && (
        <div style={{ marginTop: 16 }}>
          <h4>Workflow JSON</h4>
          <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(result.workflow, null, 2)}</pre>
          <h4>Docs</h4>
          <pre style={{ whiteSpace: "pre-wrap" }}>{result.docs}</pre>
          <h4>Usage</h4>
          <pre style={{ whiteSpace: "pre-wrap" }}>{result.usage}</pre>
        </div>
      )}
    </div>
  );
}
