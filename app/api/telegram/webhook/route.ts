import { NextRequest, NextResponse } from "next/server";
import { getConversation, setConversation, saveWorkflow } from "@/lib/state";
import { generateWorkflowFromBrief } from "@/lib/generator";
import { sendTelegramMessage } from "@/lib/telegram";

export const dynamic = "force-dynamic";

function envOrThrow(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export async function GET() {
  return NextResponse.json({ ok: true });
}

export async function POST(req: NextRequest) {
  const token = envOrThrow("TELEGRAM_BOT_TOKEN");
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (webhookSecret) {
    const header = req.headers.get("x-telegram-bot-api-secret-token");
    if (header !== webhookSecret) {
      return NextResponse.json({ ok: false, error: "invalid secret" }, { status: 401 });
    }
  }

  const update = await req.json();
  const message = update?.message || update?.edited_message;
  const chatId: number | undefined = message?.chat?.id;
  const text: string | undefined = message?.text;

  if (!chatId || !text) {
    return NextResponse.json({ ok: true });
  }

  const chatKey = String(chatId);
  const state = getConversation(chatKey);
  const lower = text.trim().toLowerCase();

  // Commands
  if (lower === "/start" || lower === "/new") {
    setConversation(chatKey, { step: "awaiting_brief", brief: undefined, trigger: undefined, action: undefined });
    await sendTelegramMessage(token, chatId, [
      "*n8n AI Workflow Architect*",
      "Describe your workflow brief in one sentence.",
      "Example: `When a new row is added to Google Sheets, send a Slack message`"
    ].join("\n"));
    return NextResponse.json({ ok: true });
  }

  if (lower === "/help") {
    await sendTelegramMessage(token, chatId, [
      "*Commands*",
      "- `/new` start a new workflow",
      "- `/help` show help",
      "",
      "Flow: brief ? trigger ? action ? generate"
    ].join("\n"));
    return NextResponse.json({ ok: true });
  }

  // Conversation flow
  if (state.step === "awaiting_brief" || state.step === "idle") {
    setConversation(chatKey, { brief: text, step: "awaiting_trigger" });
    await sendTelegramMessage(token, chatId, "Got it. What should be the trigger? (e.g., `Cron`, `Webhook`, `Google Sheets Trigger`)");
    return NextResponse.json({ ok: true });
  }

  if (state.step === "awaiting_trigger") {
    setConversation(chatKey, { trigger: text, step: "awaiting_action" });
    await sendTelegramMessage(token, chatId, "Noted. What action do you want? (e.g., `Slack`, `Email`, `HTTP Request`)");
    return NextResponse.json({ ok: true });
  }

  if (state.step === "awaiting_action") {
    // finalize
    const finalBrief = `${state.brief ?? ""} | Trigger: ${state.trigger ?? ""} | Action: ${text}`;
    const gen = generateWorkflowFromBrief(finalBrief);
    saveWorkflow(gen);
    setConversation(chatKey, { step: "completed" });

    const baseUrl = process.env.PUBLIC_BASE_URL || "https://agentic-034ac349.vercel.app";
    const downloadUrl = `${baseUrl}/api/workflows/${gen.id}`;
    const summary = [
      "*Workflow generated!*",
      `ID: \`${gen.id}\``,
      "",
      "*Download JSON*",
      downloadUrl,
      "",
      "*Docs (summary)*",
      gen.docs.slice(0, 800) + (gen.docs.length > 800 ? "..." : ""),
      "",
      "*Usage*",
      gen.usage
    ].join("\n");
    await sendTelegramMessage(token, chatId, summary);
    await sendTelegramMessage(token, chatId, "Send `/new` to create another workflow.");
    return NextResponse.json({ ok: true });
  }

  // Fallback: restart flow
  setConversation(chatKey, { step: "awaiting_brief" });
  await sendTelegramMessage(token, chatId, "Let's start over. Please provide a one-sentence brief for your workflow.");
  return NextResponse.json({ ok: true });
}
