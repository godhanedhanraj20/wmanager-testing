# Architecture Overview

## 1. System Architecture
Wardrobe Manager is a 3-tier Node.js application built to interface exclusively with Telegram. The system is designed around event-driven Webhooks and asynchronous Cron schedules to provide a responsive and decoupled recommendation engine.

## 2. Component Diagram
```mermaid
flowchart TD
    User([Telegram User]) -->|Message / Callback| TelegramAPI[Telegram Servers]
    TelegramAPI -->|POST /api/webhook| WebhookAuth[Webhook Auth Middleware]
    WebhookAuth --> StateGuard[StateGuard Interceptor]
    StateGuard --> BotRouter[Bot Router]

    BotRouter --> Controllers[Controllers]
    Controllers --> StateService[StateService]
    Controllers --> WardrobeService[WardrobeService]

    HerokuScheduler[Heroku Scheduler] -->|POST /cron/daily| CronController[Cron Controller]
    CronController --> RecoService[RecommendationService]

    RecoService --> CombService[CombinationService]
    RecoService --> Scoring[Color / Wear Math]
    RecoService --> NotificationService[NotificationService]

    NotificationService -->|POST SendMessage| TelegramAPI
```

## 3. Layer Diagram
The codebase adheres strictly to layered architecture to ensure separation of concerns.

1.  **Presentation Layer (`src/bot`)**: Parses raw strings from Telegram. Contains zero business logic.
2.  **Application Layer (`src/services`)**: Orchestrates the heavy lifting. Calls Repositories and Domain logic.
3.  **Domain Layer (`src/utils`)**: Pure mathematical logic (e.g., CIELAB color math). No external dependencies.
4.  **Data Layer (`src/repositories`)**: Abstractions over MongoDB Atlas.

## 4. Deployment Architecture
The entire application (Web endpoints, Webhooks, and Cron triggers) is deployed as a single Heroku `web` dyno. This dramatically simplifies CI/CD compared to a microservice split.

```mermaid
flowchart LR
    GitHub -->|Auto-Deploy| Heroku[Heroku Web Dyno]
    Heroku -->|Webhook Register| Telegram[Telegram API]
    HerokuScheduler[Heroku Scheduler Addon] -->|HTTP POST| Heroku
    Heroku --> MongoDB[(MongoDB Atlas)]
```
