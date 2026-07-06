# 👔 Wardrobe Manager Telegram Bot

[![Deploy](https://www.herokucdn.com/deploy/button.svg)](https://www.heroku.com/deploy?template=https://github.com/godhanedhanraj20/wardrobe-manager)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fgodhanedhanraj20%2Fwardrobe-manager)

A platform-agnostic, deterministic, AI-powered (but LLM-free) Wardrobe Manager bot that lives entirely inside Telegram. It catalogues your clothes, computes Cartesian combinations for outfits, scores them using a color matrix, and automatically sends daily recommendations.

---

## 🌟 Features

- **Add Clothes**: Stateful, conversational UI to add upper and lower wear items.
- **Auto-Combinations**: Instantly computes all mathematically viable outfit combinations when new clothes are added.
- **Smart Recommender**: A deterministic scoring engine that factors in:
  - Days since last worn
  - Fair rotation algorithms (Standard Deviation penalization)
  - Color compatibility scoring matrix
  - Immediate reuse penalties
- **Wear Tracking**: Logs daily outfits and provides paginated history.
- **Analytics Dashboard**: Tracks your top worn items, least worn items, and recommendation acceptance rates.
- **Platform Agnostic**: Deploy seamlessly to Heroku, Vercel, Railway, Render, or Docker.

---

## 🏗 Architecture & Project Structure

The project is built with **Node.js, TypeScript, and MongoDB Atlas**. 

It features an abstracted Express.js core that allows it to run as a long-lived process (Heroku/Docker) or as serverless functions (Vercel).

```text
├── api/                  # Vercel Serverless Function Endpoints
├── src/                  
│   ├── app.ts            # Express Application Core
│   ├── server.ts         # Heroku/Docker Long-lived Entry Point
│   ├── bot/              # Telegram Webhook Routers & Callbacks
│   ├── engine/           # Recommender & Scoring Algorithms
│   ├── services/         # Business Logic Layer
│   └── repositories/     # MongoDB Data Access Layer
├── app.json              # Heroku Deployment Manifest
├── Dockerfile            # Multi-stage Production Image
├── docker-compose.yml    # Local/VPS Deployment configuration
└── Procfile              # Heroku Process definitions
```

---

## ⚙️ Environment Variables

Regardless of where you deploy, you will need to set these environment variables:

| Variable | Description | Required |
| :--- | :--- | :--- |
| `BOT_TOKEN` | Your Telegram Bot Token from [@BotFather](https://t.me/botfather). | Yes |
| `MONGODB_URI` | Your MongoDB Atlas connection string. | Yes |
| `WEBHOOK_SECRET` | A random string used to verify Telegram payloads. | Yes |
| `CRON_SECRET` | A random string to secure the cron endpoint. | Yes |

---

## 🚀 Deployment Guides

### 1. Telegram Bot Setup
1. Message [@BotFather](https://t.me/botfather) on Telegram.
2. Send `/newbot` and follow the prompts.
3. Save the HTTP API Token.

### 2. MongoDB Setup
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/).
2. Create a database user and allow access from `0.0.0.0/0`.
3. Copy the Node.js connection string.

---

### Option A: Heroku Deployment (Recommended)

1. Click the purple **Deploy to Heroku** button at the top of this README.
2. Fill in the requested Environment Variables.
3. Click **Deploy**. Heroku will automatically provision the app, build the TypeScript code, and start the web process.
4. **Setup Webhook**: Open your browser and navigate to:
   `https://api.telegram.org/bot[YOUR_BOT_TOKEN]/setWebhook?url=https://[YOUR_HEROKU_APP_NAME].herokuapp.com/api/webhook&secret_token=[YOUR_WEBHOOK_SECRET]`
5. **Setup Cron**: Add the Heroku Scheduler add-on, and set it to run daily using the command: 
   `curl -X GET -H "Authorization: Bearer [YOUR_CRON_SECRET]" https://[YOUR_HEROKU_APP_NAME].herokuapp.com/api/cron/daily`

---

### Option B: Vercel Deployment (Serverless)

1. Fork this repository and import it into Vercel.
2. Go to **Settings > General** and ensure the Build Command is disabled or empty. (Vercel will natively compile the `api/` endpoints).
3. Add the Environment Variables.
4. **Setup Webhook**:
   `https://api.telegram.org/bot[YOUR_BOT_TOKEN]/setWebhook?url=https://[YOUR_VERCEL_DOMAIN].vercel.app/api/webhook&secret_token=[YOUR_WEBHOOK_SECRET]`
5. **Setup Cron**: Vercel handles cron jobs automatically via the included `vercel.json` file.

---

### Option C: Docker Deployment

Ideal for a personal VPS (like DigitalOcean or Linode).

1. Clone the repository to your server.
2. Create a `.env` file matching the Environment Variables table above.
3. Run `docker-compose up -d --build`.
4. Expose the port through a reverse proxy (like Nginx or Caddy) to get an HTTPS domain.
5. Set the Telegram Webhook manually as shown in Option A.
6. Setup a standard Linux `cron` job on your server to curl your endpoint:
   `0 * * * * curl -X GET -H "Authorization: Bearer [YOUR_CRON_SECRET]" http://localhost:3000/api/cron/daily`

---

### Option D: Railway / Render Deployment

Both Railway and Render natively support the Heroku `Procfile` and standard Node.js `package.json` scripts.
1. Connect your GitHub repository to the platform.
2. Set the Environment Variables.
3. The platform will run `npm run build` followed by `npm start`.
4. Set up the webhook and an external cron trigger (like cron-job.org) targeting your new URL.

---

## 💻 Local Development

1. Ensure Node.js 20+ and MongoDB are installed locally (or use an Atlas URI).
2. Run `npm install`.
3. Start the development server using `tsx`:
   ```bash
   npm run dev
   ```
4. Use `ngrok` to expose your local port 3000 to the internet so Telegram can hit your webhook:
   ```bash
   ngrok http 3000
   ```
5. Set the Telegram webhook to your generated `ngrok` URL.

---

## 🛠 Troubleshooting & FAQ

**Q: My bot isn't responding on Telegram.**
A: Verify your Webhook is set correctly. Visit `https://api.telegram.org/bot[TOKEN]/getWebhookInfo`. Ensure there are no pending update errors.

**Q: The Vercel build fails with an Output Directory error.**
A: Ensure your Vercel project Settings have the "Build Command" explicitly overridden and left completely empty. Vercel must only build the `api/` endpoints, not a static site.

**Q: I get "Unauthorized" from the Webhook or Cron endpoints.**
A: Make sure you are passing the exact `WEBHOOK_SECRET` in the Telegram URL configuration, and passing the `Authorization: Bearer [CRON_SECRET]` header to the cron job runner.
