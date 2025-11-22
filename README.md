# n8n AI Workflow Architect (Telegram)

Telegram-based AI assistant that turns simple natural language briefs into three artifacts:
1) n8n workflow JSON, 2) technical documentation, 3) usage instructions.

Production URL target: `https://agentic-034ac349.vercel.app`

## Stack
- Next.js 14 (App Router, TypeScript)
- Serverless API routes for Telegram webhook
- Lightweight in-memory state with optional `/tmp` persistence

## Environment Variables
- `TELEGRAM_BOT_TOKEN` (required): Bot token from BotFather
- `TELEGRAM_WEBHOOK_SECRET` (optional): Secret to validate Telegram webhook header
- `PUBLIC_BASE_URL` (optional): Defaults to the production URL above

## Local Development
```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Telegram Webhook
After deployment, set the webhook (uses `PUBLIC_BASE_URL`):
```
GET /api/telegram/set-webhook
```
This calls Telegram `setWebhook` to: `https://<base>/api/telegram/webhook`

## Conversation Flow
- `/start` or `/new` → assistant asks for brief → trigger → action → generates results
- Sends download link for workflow JSON and short docs/usage back to the chat

## API Endpoints
- `POST /api/telegram/webhook` — Telegram updates
- `GET  /api/telegram/set-webhook` — convenience endpoint to set webhook
- `GET  /api/workflows/:id` — download generated workflow JSON

## Deployment (Vercel)
```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-034ac349
```
Then verify:
```bash
curl https://agentic-034ac349.vercel.app
```

## Notes
- State is stored in-memory with periodic writes to `/tmp`. On serverless cold starts, old state may not persist.
- Review generated workflows and update node credentials in n8n before activating.