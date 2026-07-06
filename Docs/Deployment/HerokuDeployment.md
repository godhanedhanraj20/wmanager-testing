# Wardrobe Manager Bot: Heroku Deployment Runbook

## 1. Overview

This document is the official deployment runbook for the Wardrobe Manager Bot.

**Why Heroku?**
The Wardrobe Manager uses a stateful conversation model with Telegram, coupled with memory-heavy candidate generation for outfit recommendations. Attempting to run this on Serverless architectures (like Vercel) results in HTTP timeouts and dropped connections. Heroku provides a simple, unified `web` dyno approach combined with a dedicated Scheduler for cron jobs, making it the ideal single-source deployment platform for this phase.

**Supported Deployment Model:** Standard Heroku Node.js buildpack.
**Supported Node.js Version:** 20.x (enforced via `package.json`).
**Supported Database:** MongoDB Atlas (v6.0+).

```mermaid
flowchart LR
    Developer[Developer] --> GitPush[git push]
    GitPush --> GitHub[GitHub Repo]
    GitHub --> AutoDeploy[Auto Deploy]
    AutoDeploy --> Heroku[Heroku Web Dyno]
    Heroku <--> HTTPS[Telegram API Webhook]
    Heroku <--> MongoDriver[MongoDB Atlas]
    HerokuScheduler[Heroku Scheduler] -.-> HTTPTrigger[HTTP Trigger]
    HTTPTrigger -.-> Heroku
```

---

## 2. Deployment Architecture

The application runs as a monolithic Node.js/Express service on a single Heroku dyno.

*   **Web Dyno:** Handles both incoming Telegram Webhooks (via POST) and background Cron triggers (via HTTP GET from the Scheduler).
*   **Heroku Scheduler:** Acts as a dumb trigger. It simply fires an HTTP request to the web dyno daily to kick off the recommendation engine.
*   **MongoDB Atlas:** The database is hosted externally on MongoDB Atlas (free tier is acceptable for low-volume) and accessed via connection string.
*   **Telegram API:** Reaches out to the Web Dyno over HTTPS to deliver user messages.

```mermaid
sequenceDiagram
    participant User as Telegram User
    participant Telegram as Telegram Servers
    participant Heroku as Heroku Web Dyno
    participant Mongo as MongoDB Atlas
    participant Scheduler as Heroku Scheduler

    Scheduler->>Heroku: HTTP GET /api/cron/daily
    Heroku->>Mongo: Generate Recommendations
    Heroku->>Telegram: Deliver Outfits
    Telegram->>User: Message Arrives

    User->>Telegram: Clicks "Wore It"
    Telegram->>Heroku: POST /api/webhook
    Heroku->>Mongo: Update WearHistory
```

---

## 3. Prerequisites

Before beginning deployment, ensure you have the following ready:

1.  **Heroku Account:** A verified Heroku account (a credit card is required for basic/hobby dynos and scheduler add-ons).
2.  **GitHub Repository:** A cloned version of the Wardrobe Manager repository.
3.  **MongoDB Atlas Cluster:** A configured M0 (Free) or dedicated cluster. You need the connection string.
4.  **Telegram Bot Token:** Generated via `@BotFather` on Telegram.
5.  **Secure Strings Generator:** A method to generate two secure 32-character random strings (e.g., `openssl rand -hex 32` or a password manager) for `WEBHOOK_SECRET` and `CRON_SECRET`.

---

## 4. Repository Preparation

The repository is pre-configured for Heroku. Do not alter these files unless necessary.

*   **`Procfile`**: Contains `web: npm start`. This tells Heroku how to boot the app.
*   **`app.json`**: Provides default configuration metadata if using the "Deploy to Heroku" button.
*   **`package.json`**: Defines `engines: { "node": "20.x" }` and the `build` scripts. Heroku will automatically run `npm run build` during deployment.
*   **`.env.example`**: Defines the required variables.

---

## 5. Create Heroku Application

### Dashboard Method
1. Log in to the [Heroku Dashboard](https://dashboard.heroku.com/).
2. Click **New** -> **Create new app**.
3. Choose a unique App name (e.g., `my-wardrobe-manager`) and select your region (US or Europe).
4. Go to the **Deploy** tab.
5. Connect your GitHub account and search for your cloned repository.
6. Enable Automatic Deploys from the `main` branch.

### Stack Selection
Leave the stack at the default (Heroku-22 or Heroku-24). The Node.js buildpack will be automatically detected.

---

## 6. Configure Environment Variables

Navigate to your Heroku app's **Settings** tab and click **Reveal Config Vars**. You must input the following variables:

| Variable | Purpose | Required | Example | Security Notes |
|---|---|---|---|---|
| `WEBHOOK_URL` | Used when manual setup scripts run (or future auto-registration). | **No** | `https://my-bot.herokuapp.com/api/webhook` | Do not append trailing slashes. |
| `NODE_ENV` | Sets execution environment. | **Yes** | `production` | Prevents dev-logging and enables production optimizations. |
| `BOT_TOKEN` | Authenticates outgoing requests to Telegram. | **Yes** | `12345:ABCDefGhIjKlMnOp` | Keep strictly secret. |
| `MONGODB_URI` | Connects to your Atlas cluster. | **Yes** | `mongodb+srv://admin:pass@cluster.mongodb.net/wardrobe?retryWrites=true&w=majority` | Create a specific DB user with minimal privileges. |
| `WEBHOOK_SECRET` | Validates that incoming webhooks are actually from Telegram. | **Yes** | `a1b2c3d4e5f6g7h8...` | Generate a random 32-character string. |
| `CRON_SECRET` | Authorizes the Heroku Scheduler to trigger heavy engine tasks. | **Yes** | `z9y8x7w6v5u4t3s2...` | Generate a random 32-character string. |

> **Warning:** Do not set `PORT`. Heroku dynamically assigns `PORT` on startup.

---

## 7. MongoDB Setup

1.  Log into MongoDB Atlas.
2.  **Database Access:** Create a new user specifically for the bot. Do not use your Atlas admin credentials in `MONGODB_URI`. Give the user "Read and write to any database" privileges.
3.  **Network Access:** Heroku IPs change dynamically. You must set your Network Access IP Allowlist to `0.0.0.0/0` (Allow access from anywhere).
4.  **Connection String:** Select "Connect your application" and copy the Node.js connection string. Ensure the string specifies the database name (e.g., `...mongodb.net/wardrobe_manager?...`).

---

## 8. Telegram Bot Setup

1.  Message `@BotFather` on Telegram.
2.  Send `/newbot` and follow the prompts.
3.  Copy the HTTP API Token (`BOT_TOKEN`).
4.  Send `/setcommands` to BotFather to populate the menu:
    ```text
    start - Start the bot
    menu - Open Main Menu
    add_v2 - Add new clothes
    wardrobe - View wardrobe
    recommend - Get outfit recommendation
    history - View wear history
    stats - View analytics
    settings - Bot settings
    help - Show help
    ```

**Webhook Setup:**
Currently, webhook registration must be triggered manually via a browser or cURL once your Heroku app is running.

> **Planned Improvement:** Future phases will implement auto-registration on server boot.

*Registration Command:*
Replace the bracketed variables with your actual values:
```bash
curl "https://api.telegram.org/bot[BOT_TOKEN]/setWebhook?url=https://[YOUR_HEROKU_APP_NAME].herokuapp.com/api/webhook&secret_token=[WEBHOOK_SECRET]"
```
You should receive a JSON response: `{"ok":true,"result":true,"description":"Webhook was set"}`.

---

## 9. Build & Deploy

1.  In the Heroku Dashboard **Deploy** tab, click **Deploy Branch**.
2.  Click **View build log**.
3.  You should see Heroku install dependencies via `npm install` and execute `npm run build` (which compiles TypeScript).
4.  Once finished, the web process will boot. Check the **View Logs** under the "More" menu.
5.  You should see output similar to:
    ```text
    Initializing database connection...
    Server started successfully { port: 12345, env: 'production' }
    ```

---

## 10. Scheduler Setup

The daily outfit recommendations require a background trigger.

1.  In your Heroku App Dashboard, go to the **Resources** tab.
2.  Under **Add-ons**, search for and add **Heroku Scheduler** (Standard / Free).
3.  Click the Heroku Scheduler link to open its dashboard.
4.  Click **Add Job**.
5.  **Schedule:** Choose "Every day at..." and pick a time (e.g., `12:00 PM UTC` corresponds to 8:00 AM EST).
6.  **Run Command:**
    ```bash
    curl -X GET -H "Authorization: Bearer $CRON_SECRET" https://YOUR_APP_NAME.herokuapp.com/api/cron/daily
    ```
7.  Click **Save Job**.

---

## 11. Post Deployment Validation

Run through this checklist to ensure the application is functioning correctly in production:

- [ ] **Application Boots:** Check Heroku logs. No fatal errors or crash loops.
- [ ] **MongoDB Connected:** Logs explicitly state "Initializing database connection...".
- [ ] **Webhook Registered:** Manual cURL command returned `{"ok":true}`.
- [ ] **Bot Responds:** Send `/start` to the bot in Telegram. It replies immediately.
- [ ] **Add Flow Works:** Send `/add_v2`, click a category, and verify the state persists and finishes.
- [ ] **Scheduler Reachable:** Run the curl command from Step 10 locally to trigger the cron manually. Verify it returns `HTTP 200` or `202`.
- [ ] **Recommendation Works:** Trigger `/recommend` manually via bot command and verify an outfit is returned.
- [ ] **History Works:** Click "Wore It" on a recommendation. Ensure the bot acknowledges it without error.

---

## 12. Health Verification

The application exposes a public health endpoint.

*   **Endpoint:** `GET https://YOUR_APP_NAME.herokuapp.com/health`
*   **Expected Response:** `{"status":"ok"}`
*   **Manual Verification:** Visit the URL in your browser. If it returns the JSON, the Express server is up and listening.
*   **Logs:** Any failures during startup (e.g., missing ENV vars) will crash the server before the health endpoint becomes available. Use `heroku logs --tail` to verify.

---

## 13. Updating the Bot

### Deploying New Versions
Heroku handles rolling updates automatically. When you push to `main` (if auto-deploy is enabled) or click "Deploy Branch":
1.  Heroku spins up a new hidden container.
2.  It runs `npm run build`.
3.  If successful, it boots the new container.
4.  Once the new container is listening on the `PORT`, Heroku routes traffic to it and gracefully shuts down the old container (sending a `SIGTERM`).

### Database Compatibility
Because the architecture uses **Additive Schema Evolution**, deploying new database features will not break existing rows.

### Rollback Strategy
If a deployment fails critically:
1.  Open the Heroku Dashboard -> **Activity** tab.
2.  Find the previous successful release.
3.  Click **Roll back to here**.
4.  The application will instantly revert to the previous code state without requiring a database rollback.

---

## 14. Monitoring

For a production environment, proactive monitoring is required.

*   **Heroku Logs:** Use the Heroku CLI: `heroku logs --tail -a YOUR_APP_NAME`. This is the primary source of truth for all application errors.
*   **Scheduler Logs:** Scheduler output appears in the main Heroku log stream. Look for lines starting with `scheduler.X`.
*   **MongoDB:** Monitor the Atlas Dashboard for connection spikes or slow query warnings.
*   **Recommended Practices:**
    *   Add the **Papertrail** add-on to Heroku for persistent, searchable log history.
    *   Set up alerts in Papertrail for keywords like `error`, `unauthorized`, or `fatal`.

---

## 15. Troubleshooting

| Symptoms | Cause | Resolution |
|---|---|---|
| Application won't boot (Error R10/H10) | Missing Environment Variables or `PORT` binding issue. | Verify `.env` vars in Heroku. Ensure `app.listen(process.env.PORT)` is used, not a hardcoded port. |
| Application boots but crashes immediately | MongoDB Authentication Failed | Verify `MONGODB_URI` password is correct and Atlas IP Access allows `0.0.0.0/0`. |
| Bot not receiving updates (No replies) | Webhook misconfigured or dropped. | Rerun the manual Webhook Registration cURL command (Step 8). |
| Telegram 401 Unauthorized in logs | Invalid `BOT_TOKEN`. | Double-check the token in Heroku config vars matches BotFather exactly. |
| Telegram 429 Too Many Requests | Sending too many messages simultaneously (e.g., during cron). | Expected behavior at scale. The `RecommendationSender` implements backoff logic to handle this. |
| Cron returns 401 Unauthorized | Missing or mismatched `CRON_SECRET`. | Ensure the curl header `Authorization: Bearer SECRET` exactly matches the Heroku Config Var. |
| Build failures / TS Errors | TypeScript compilation failed. | Check the Heroku Build Logs. Fix the TS errors locally, push to GitHub, and redeploy. |

---

## 16. Security Best Practices

*   **Environment Variables:** Never commit `.env` to Git. Keep `WEBHOOK_SECRET` and `CRON_SECRET` complex and unguessable.
*   **Webhook Authentication:** The `WEBHOOK_SECRET` is verified using the `x-telegram-bot-api-secret-token` header. Do not disable this middleware check.
*   **MongoDB Users:** Do not use your primary Atlas account credentials. Create a restricted user (`wardrobe_bot_user`) that only has access to the `wardrobe_manager` database.
*   **Admin IDs:** To restrict access to administrative bot commands, populate the `ADMIN_IDS` environment variable.
*   **Rate Limiting:** (Phase 3 Planned) Protect the `/api/webhook` endpoint with IP-based rate limiting, allowing only known Telegram IP ranges.

---

## 17. Backup & Recovery

*   **MongoDB Backups:** Configure automated daily snapshots in the MongoDB Atlas dashboard.
*   **Restoring Database:** If data corruption occurs, restore from the Atlas snapshot. The Node.js application is stateless and requires no action during a database restore.
*   **Recovering Environment Variables:** If Heroku config vars are accidentally deleted, refer back to your secure password manager where you generated the secrets. Telegram tokens can be revoked and regenerated via BotFather if compromised.

---

## 18. Performance Notes

*   **Memory Considerations:** The current `CandidateGenerationService` generates Cartesian combinations in memory. This is fine for standard wardrobes (< 200 items). For massive wardrobes, this may trigger Heroku R14 (Memory Quota Exceeded) errors.
*   **Scheduler Limitations:** The `/cron/daily-reco` endpoint is an HTTP request. Heroku routers drop connections that take longer than 30 seconds. The cron controller *must* trigger the job asynchronously and return a 202 immediately to prevent router timeouts.
*   **Future Scaling:** To support thousands of users, the cron job should be migrated off the `web` dyno and onto a message queue (BullMQ) processed by a dedicated `worker` dyno.

---

## 19. Operational Runbook

### Daily Checks
1. Check Heroku metrics for memory usage spikes during the cron execution time.
2. Check Papertrail for `error` level logs.

### Restarting Dynos
If the application is stuck in a weird state:
`heroku restart -a YOUR_APP_NAME`

### Checking Logs
`heroku logs --tail -a YOUR_APP_NAME`

### Recovering from Deployment Failures
If a bad commit was deployed and breaks the bot:
1. Go to Heroku Dashboard -> Activity.
2. Rollback to the previous release.
3. Re-register the webhook if the URL changed.

---

## 20. FAQ

**Q: Why isn't my bot replying to `/start`?**
A: Your webhook is likely misconfigured. Run the `getWebhookInfo` Telegram API command in your browser to verify the URL Telegram is trying to reach.

**Q: Can I run this on Vercel?**
A: No. Phase 2 explicitly migrated away from Serverless to support the heavy memory requirements of the recommendation engine and stateful nature of the bot.

**Q: Do I need a paid Heroku account?**
A: To use the Heroku Scheduler, you generally need a verified account (credit card on file). The Eco/Basic dynos are extremely cheap and sufficient for personal or beta usage.

---

## 21. Appendix

*   [README](../../README.md)
*   [System Overview](../Architecture/SystemOverview.md)
*   [Recommendation Pipeline](../Architecture/RecommendationPipeline.md)
*   [Database Schema](../Architecture/DatabaseSchema.md)
