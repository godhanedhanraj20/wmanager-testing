# Environment Validation

Based on the audit of the RC-1 codebase, the following environment variables are utilized by the application:

*   `WEBHOOK_SECRET`: Used in `src/app.ts` to authenticate incoming POST requests from Telegram.
*   `CRON_SECRET`: Used in `src/app.ts` to authenticate the incoming GET/POST from the Heroku Scheduler.
*   `PORT`: Standard Heroku/Express port binding. Used in `src/server.ts`.
*   `NODE_ENV`: Used in `src/server.ts` and `src/utils/logger.ts` to toggle development vs production behavior.
*   `MONGODB_URI`: Used in `src/config/database.ts` to connect to Atlas.
*   `BOT_TOKEN`: Used in `src/config/telegram.ts` to construct the Telegram API base URL.

**Validation Status:**
*   All environment variables mentioned above are accurately documented in the `README.md`.
*   The `APP_URL` variable documented in the `README.md` for Webhook Auto-Registration does not appear to be actively used in `src/server.ts` or `src/config/index.ts` (as the bootloader logic was stubbed/documented but not fully implemented in the codebase yet). This is a known technical debt item.
*   `ADMIN_IDS` is documented as optional and is not currently actively blocking boot.
*   The core required secrets (`BOT_TOKEN`, `MONGODB_URI`) throw synchronous errors if missing when their respective modules initialize.

**Conclusion:** The environment configuration matches the documentation, with the exception of the pending `APP_URL` webhook bootloader implementation.
