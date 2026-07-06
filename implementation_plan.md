# Platform-Agnostic Architecture Refactor

This plan outlines the steps to decouple the Wardrobe Manager bot from Vercel-specific serverless infrastructure and introduce a robust, platform-agnostic Express.js application layer. This will enable seamless deployments to Heroku, Railway, Render, Docker, and local environments, while preserving the existing Vercel compatibility.

## Open Questions
- Do you have a preference for the Docker base image? (I will use `node:20-alpine` for a lightweight, production-ready image by default).
- For local development, do you want `npm run dev` to start the Express server using `ts-node`/`nodemon` instead of `vercel dev`? (I will configure it to use standard `ts-node-dev` or `tsx` for better platform-agnostic local development).

## Proposed Changes

### Core Application Layer

#### [NEW] `src/app.ts`
- Initialize a global Express application.
- Apply JSON body parsing middleware.
- Register unified routes: `/api/health`, `/api/webhook`, and `/api/cron/daily`.
- Abstract the business logic from Vercel's `req/res` objects so the Express app can handle requests natively.

#### [NEW] `src/server.ts`
- The main entry point for Heroku, Docker, Railway, and Render.
- Imports `app` from `src/app.ts`.
- Binds to `process.env.PORT` (defaults to 3000).
- Implements graceful shutdown (handling `SIGTERM` and `SIGINT`) to safely close MongoDB connections.
- Logs startup metadata (Environment, Port, Node Version).

#### [NEW] `src/controllers/cron.controller.ts`
- Extract the cron batch-processing logic currently residing inside `api/cron/daily.ts`.
- This ensures both the Vercel Serverless Function and the Express route can execute the exact same business logic without duplication.

### Vercel Compatibility (Preserved)

#### [MODIFY] `api/webhook.ts`, `api/health.ts`, `api/cron/daily.ts`
- Refactor these to be thin wrappers. They will simply parse the Vercel-specific `VercelRequest` and delegate to the core controllers or directly to `BotRouter`/`CronController`.

### Deployment & Configuration

#### [MODIFY] `package.json`
- **Dependencies**: Add `express`.
- **Dev Dependencies**: Add `@types/express`, `ts-node`, `nodemon`.
- **Scripts**: 
  - `start`: `node dist/src/server.js` (Used by Heroku/Docker).
  - `build`: `tsc` (Standardized for all platforms).
  - `dev`: `nodemon --watch src --exec ts-node src/server.ts`.
- **Engines**: Pin to a specific major version `"node": "20.x"` to ensure Heroku buildpack stability.

#### [NEW] `Procfile`
- Defines the Heroku process type: `web: npm start`.

#### [NEW] `app.json`
- The Heroku deployment manifest (also powers the Deploy to Heroku button).
- Includes required environment variables (`BOT_TOKEN`, `MONGODB_URI`, `WEBHOOK_SECRET`, `CRON_SECRET`).
- Specifies the `heroku/nodejs` buildpack.

#### [NEW] `Dockerfile` & `docker-compose.yml`
- Multi-stage Docker build to keep the production image extremely lightweight.
- Stage 1: Install all dependencies and run `tsc`.
- Stage 2: Copy only `dist/`, `package.json`, and production `node_modules`.
- Expose port `3000` and define the `CMD`.

#### [NEW] `.slugignore` & `.dockerignore`
- Ignore `src/`, `api/`, `tsconfig.json`, and `.git` from the final production artifacts.

### Documentation

#### [MODIFY] `README.md`
- Complete rewrite.
- Add "Deploy to Heroku" button.
- Step-by-step guides for:
  - Local Development (Docker & Node)
  - Vercel Deployment
  - Heroku Deployment
  - Railway / Render Deployment
  - MongoDB & Telegram Bot Setup

## Verification Plan

### Automated Checks
- Run `npm run build` to ensure TypeScript compiles correctly across the new architecture.

### Manual Verification
- Review the `Dockerfile` to ensure it builds successfully.
- Verify that `src/server.ts` starts locally without errors.
- Ensure the existing `api/` directory remains intact for Vercel's zero-config deployments.
