import { NextRequest, NextResponse } from "next/server";
import { setTelegramWebhook } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return NextResponse.json({ ok: false, error: "Missing TELEGRAM_BOT_TOKEN" }, { status: 500 });
  }
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET || undefined;
  const base = process.env.PUBLIC_BASE_URL || "https://agentic-034ac349.vercel.app";
  const url = `${base}/api/telegram/webhook`;

  try {
    const res = await setTelegramWebhook(token, url, secret);
    return NextResponse.json({ ok: true, result: res, url, secretSet: Boolean(secret) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e), url }, { status: 500 });
  }
}
