# Database Architecture

Wardrobe Manager uses MongoDB. In Phase 2, the schema architecture evolved from a flat structure heavily reliant on Mongoose, to a normalized, event-driven structure utilizing strict TypeScript interfaces.

## Additive Schema Rule
To prevent breaking existing user data, schema changes must be **additive**. No fields from Phase 1 should be dropped; they should merely be ignored by Phase 2 application logic.

## Collections & Relationships

```mermaid
erDiagram
    USERS ||--o{ USER_STATES : "owns active flow"
    USERS ||--o{ WARDROBE_ITEMS : "owns"
    WARDROBE_ITEMS ||--o{ WEAR_HISTORIES : "appears in"
    USERS ||--o{ RECOMMENDATION_HISTORIES : "receives"
```

### 1. `users`
Tracks Telegram metadata and high-level configuration.
*   **Indexes:** `telegramId` (Unique).

### 2. `wardrobe_items`
Represents physical clothing.
*   **Key Fields:** `colorHex` (Phase 2 deterministic color), `category`, `subCategory`.
*   **Lifecycle:** Items are never deleted. They are toggled with an `archived: true` flag to preserve historical data integrity.
*   **Indexes:** `{ userId: 1, category: 1, archived: 1 }`

### 3. `user_states`
Ephemeral collection powering the bot's conversational flow.
*   **Key Fields:** `currentStep`, `payloadData`.
*   **Lifecycle:** Created when a user starts a flow (e.g., `/add_v2`). Deleted when the flow completes.
*   **Indexes:** `expiresAt` (TTL Index - automatically purges documents after 1 hour).

### 4. `wear_histories`
Immutable event log.
*   **Key Fields:** `wardrobeItemId`, `dateWorn`.
*   **Lifecycle:** Append-only. Never updated or deleted.
*   **Growth Expectation:** High volume. Will grow roughly by (Users * 2) records per day.
*   **Indexes:** `{ wardrobeItemId: 1, dateWorn: -1 }` (Critical for the recommendation engine decay penalty logic).

### 5. `recommendation_histories`
Logs the engine's output and user feedback.
*   **Key Fields:** `status` (Enum: DELIVERED, ACCEPTED, REJECTED, EXPIRED).
*   **Lifecycle:** Created by the cron job. Status mutated by user Telegram callbacks.

## Code Examples

### Recording a Wear Event (Event Sourcing Pattern)
```typescript
// Inside wear.service.ts
async function logWear(userId: string, topId: string, bottomId: string) {
    // We insert two independent records rather than a complex array push
    await wearHistoryRepo.insertMany([
        { userId, wardrobeItemId: topId, dateWorn: new Date() },
        { userId, wardrobeItemId: bottomId, dateWorn: new Date() }
    ]);
}
```
