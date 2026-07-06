# Wardrobe Manager Bot
# System Functional Design (SFD)
Version: 3.0
Based on: Phase 1 BRD v3.0

---

# Document Control

| Field | Value |
|---|---|
| Project | Wardrobe Manager Bot |
| Document Type | System Functional Design |
| Platform | Telegram (Exclusive) |
| Backend | Node.js + TypeScript |
| Database | MongoDB Atlas Free Tier |
| Hosting | Vercel Free Tier |
| Scheduler | Vercel Cron |
| Recommendation Engine | Deterministic, Rule-Based |
| AI/ML | None |
| Email | None |
| Version | 3.0 |
| Scope | Phase 1 MVP |

---

# 1. System Overview

Wardrobe Manager Bot is a **Telegram-only** wardrobe management system. The entire application is accessed through Telegram. There is no web interface, no mobile application, and no AI integration.

The system allows users to:

- Maintain wardrobe inventory via conversational Telegram interface
- Automatically generate all valid outfit combinations
- Receive deterministic daily outfit recommendations
- Track wear history and outfit rotation
- View wardrobe statistics and usage insights

The architecture is **serverless**, deployed on Vercel Free Tier, with MongoDB Atlas Free Tier for data persistence. The recommendation engine is entirely **rule-based and deterministic** — no AI, ML, or external intelligence services are used.

---

# 2. System Objectives

## Primary Objectives

- Provide a complete wardrobe management experience within Telegram.
- Generate deterministic outfit recommendations using a scoring formula.
- Maintain comprehensive wear history and rotation tracking.
- Operate at zero infrastructure cost on free-tier services.
- Deliver daily automated recommendations via Telegram notifications.

## Design Objectives

- Telegram-first architecture: every interaction happens in Telegram.
- Serverless architecture: no servers to manage or scale.
- Modular backend: each feature is an independent module.
- Deterministic engine: no randomness in scoring, reproducible results.
- Low operational cost: zero monthly spend.

---

# 3. High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        TELEGRAM CLIENT                          │
│                    (User's Telegram App)                         │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           │ HTTPS (Webhook)
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                     TELEGRAM BOT API                            │
│                  (api.telegram.org)                              │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           │ POST /api/webhook
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                     VERCEL (Free Tier)                           │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                  API Routes (Serverless)                   │  │
│  │                                                           │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌──────────────────┐  │  │
│  │  │  /api/       │  │ /api/       │  │  /api/           │  │  │
│  │  │  webhook     │  │ cron/       │  │  health          │  │  │
│  │  │             │  │ daily       │  │                  │  │  │
│  │  └──────┬──────┘  └──────┬──────┘  └──────────────────┘  │  │
│  │         │                │                                │  │
│  └─────────┼────────────────┼────────────────────────────────┘  │
│            │                │                                    │
│  ┌─────────▼────────────────▼────────────────────────────────┐  │
│  │              APPLICATION LAYER                             │  │
│  │                                                           │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐    │  │
│  │  │   Bot    │  │ Command  │  │  Callback Query      │    │  │
│  │  │ Router   │  │ Handler  │  │  Handler             │    │  │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────────────────┘    │  │
│  │       │              │              │                      │  │
│  │  ┌────▼──────────────▼──────────────▼─────────────────┐   │  │
│  │  │              SERVICE LAYER                          │   │  │
│  │  │                                                     │   │  │
│  │  │  ┌────────────┐  ┌────────────┐  ┌──────────────┐  │   │  │
│  │  │  │   User     │  │ Wardrobe   │  │ Combination  │  │   │  │
│  │  │  │  Service   │  │  Service   │  │   Service    │  │   │  │
│  │  │  └────────────┘  └────────────┘  └──────────────┘  │   │  │
│  │  │  ┌────────────┐  ┌────────────┐  ┌──────────────┐  │   │  │
│  │  │  │ Recommend  │  │   Wear     │  │  Statistics  │  │   │  │
│  │  │  │  Service   │  │  Service   │  │   Service    │  │   │  │
│  │  │  └────────────┘  └────────────┘  └──────────────┘  │   │  │
│  │  │  ┌────────────┐                                     │   │  │
│  │  │  │Notification│                                     │   │  │
│  │  │  │  Service   │                                     │   │  │
│  │  │  └────────────┘                                     │   │  │
│  │  └─────────────────────────┬───────────────────────────┘   │  │
│  │                            │                                │  │
│  │  ┌─────────────────────────▼───────────────────────────┐   │  │
│  │  │              REPOSITORY LAYER                        │   │  │
│  │  │                                                     │   │  │
│  │  │  ┌──────────┐ ┌──────────┐ ┌──────────┐            │   │  │
│  │  │  │  User    │ │ Wardrobe │ │ Combo    │            │   │  │
│  │  │  │  Repo    │ │   Repo   │ │  Repo    │            │   │  │
│  │  │  └──────────┘ └──────────┘ └──────────┘            │   │  │
│  │  │  ┌──────────┐ ┌──────────┐                          │   │  │
│  │  │  │  Wear    │ │  Reco    │                          │   │  │
│  │  │  │  Repo    │ │  Repo    │                          │   │  │
│  │  │  └──────────┘ └──────────┘                          │   │  │
│  │  └─────────────────────────┬───────────────────────────┘   │  │
│  └────────────────────────────┼────────────────────────────────┘  │
└───────────────────────────────┼──────────────────────────────────┘
                                │
                                │ MongoDB Driver
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                  MONGODB ATLAS (Free Tier)                       │
│                                                                 │
│  ┌──────────┐ ┌──────────────┐ ┌──────────────┐                │
│  │  users   │ │wardrobe_items│ │ combinations │                │
│  └──────────┘ └──────────────┘ └──────────────┘                │
│  ┌──────────┐ ┌──────────────┐                                  │
│  │wear_     │ │recommendation│                                  │
│  │history   │ │_history      │                                  │
│  └──────────┘ └──────────────┘                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

# 4. Architecture Layers

## Layer 1: Presentation Layer (Telegram)

**Responsibility:**
- Receive user inputs via Telegram messages and callback queries
- Render responses using Telegram message formatting (Markdown)
- Display inline keyboards for navigation and actions
- Manage conversational state for multi-step flows

**Components:**
- Telegram Webhook Handler
- Command Router
- Callback Query Router
- Message Formatter
- Inline Keyboard Builder

**Constraints:**
- All UI is rendered as Telegram messages
- No HTML pages, no web views
- Maximum message length: 4,096 characters
- Maximum inline keyboard buttons per row: 8
- Maximum inline keyboard rows: variable (Telegram limit)

---

## Layer 2: Application Layer (Business Logic)

**Responsibility:**
- Process user requests
- Validate inputs
- Apply business rules
- Orchestrate service interactions
- Manage user conversation state

**Components:**
- User Service
- Wardrobe Service
- Combination Service
- Recommendation Service
- Wear History Service
- Statistics Service
- Notification Service
- State Manager

---

## Layer 3: Data Layer (Repository + Database)

**Responsibility:**
- Abstract database operations
- Provide clean data access interface
- Handle MongoDB connections and queries
- Manage indexes and data integrity

**Components:**
- User Repository
- Wardrobe Repository
- Combination Repository
- Wear History Repository
- Recommendation History Repository
- Database Connection Manager

---

# 5. Component Architecture

## 5.1 Bot Router

The Bot Router is the entry point for all Telegram interactions. It receives webhook updates and routes them to the appropriate handler.

```
Telegram Update
      │
      ▼
  ┌────────────────┐
  │   Bot Router   │
  └───────┬────────┘
          │
    ┌─────┼───────────────────┐
    │     │                   │
    ▼     ▼                   ▼
┌───────┐ ┌──────────┐  ┌──────────────┐
│Command│ │ Message  │  │Callback Query│
│Handler│ │ Handler  │  │   Handler    │
└───────┘ └──────────┘  └──────────────┘
```

**Update Types Handled:**

| Update Type | Handler | Description |
|---|---|---|
| /start | Command Handler | Registration or welcome-back |
| /help | Command Handler | Display help text |
| /profile | Command Handler | Display profile |
| /wardrobe | Command Handler | Open wardrobe menu |
| /recommend | Command Handler | Generate instant recommendation |
| /stats | Command Handler | Display statistics |
| /history | Command Handler | Display wear history |
| /settings | Command Handler | Open settings menu |
| Text Message | Message Handler | Process multi-step input |
| Callback Query | Callback Handler | Process inline keyboard taps |

---

## 5.2 State Manager

The State Manager tracks the user's current conversation state for multi-step flows (e.g., adding a wardrobe item requires multiple inputs).

**State Storage:** In-memory Map (per serverless invocation) + MongoDB fallback for persistence across cold starts.

**State Schema:**

```json
{
  "userId": "ObjectId",
  "telegramId": "string",
  "currentState": "IDLE | ADDING_ITEM | EDITING_ITEM | CONFIRMING_DELETE",
  "stateData": {
    "step": "CATEGORY | NAME | COLOR | BRAND | NOTES | CONFIRM",
    "partialItem": {
      "category": "string",
      "name": "string",
      "color": "string",
      "brand": "string",
      "notes": "string"
    },
    "editingItemId": "ObjectId",
    "deletingItemId": "ObjectId"
  },
  "expiresAt": "Date (TTL: 10 minutes)"
}
```

**State Transitions:**

```
                IDLE
                 │
        ┌────────┼────────────────┐
        │        │                │
        ▼        ▼                ▼
  ADDING_ITEM  EDITING_ITEM  CONFIRMING_DELETE
        │        │                │
   (multi-step)  (multi-step)     │
        │        │                │
        ▼        ▼                ▼
      IDLE     IDLE             IDLE
```

**State Timeout:** If no input is received for 10 minutes, state resets to IDLE.

---

## 5.3 User Service

**Responsibility:** Manage user lifecycle — registration, profile updates, preferences.

**Operations:**

| Operation | Input | Output | Triggers |
|---|---|---|---|
| Register | Telegram Update | User Document | Welcome message |
| Get Profile | User ID | User Document | — |
| Update Name | User ID, Name | Updated User | Confirmation |
| Update Notification Time | User ID, Time | Updated User | Confirmation |
| Update Timezone | User ID, Timezone | Updated User | Confirmation |
| Toggle Notifications | User ID, Boolean | Updated User | Confirmation |

---

## 5.4 Wardrobe Service

**Responsibility:** CRUD operations on wardrobe items. Triggers combination regeneration on changes.

**Operations:**

| Operation | Input | Output | Side Effects |
|---|---|---|---|
| Add Item | User ID, Item Data | Wardrobe Item | Regenerate combinations |
| Edit Item | Item ID, Updates | Updated Item | Regenerate combinations (if color changed) |
| Delete Item | Item ID | Deleted Flag | Remove related combinations, regenerate |
| Get All Items | User ID | Item List | — |
| Get By Category | User ID, Category | Item List | — |
| Get By Color | User ID, Color | Item List | — |
| Get Item Count | User ID | Number | — |

---

## 5.5 Combination Service

**Responsibility:** Generate, store, and manage all valid outfit combinations.

**Combination Generation Algorithm:**

```
FUNCTION generateCombinations(userId):
    upperItems = getWardrobeItems(userId, categoryGroup = "UPPER_WEAR")
    lowerItems = getWardrobeItems(userId, categoryGroup = "LOWER_WEAR")

    existingCombinations = getCombinations(userId)

    newCombinations = []

    FOR EACH upper IN upperItems:
        FOR EACH lower IN lowerItems:
            IF combinationExists(existingCombinations, upper._id, lower._id):
                CONTINUE

            colorScore = getColorCompatibilityScore(upper.color, lower.color)

            combination = {
                userId: userId,
                upperItemId: upper._id,
                lowerItemId: lower._id,
                upperColor: upper.color,
                lowerColor: lower.color,
                colorCompatibilityScore: colorScore,
                wearCount: 0,
                lastWornDate: null,
                isActive: true
            }
            newCombinations.push(combination)

    deleteStaleCombinations(userId, upperItems, lowerItems)
    insertCombinations(newCombinations)

    RETURN count(newCombinations)
```

**Color Compatibility Engine:**

The color compatibility engine uses a predefined lookup table. Each (upperColor, lowerColor) pair maps to a score from 0 to 10.

```
FUNCTION getColorCompatibilityScore(upperColor, lowerColor):
    key = normalize(upperColor) + "_" + normalize(lowerColor)

    IF colorMatrix.has(key):
        RETURN colorMatrix.get(key)
    ELSE:
        RETURN 6  // Default: acceptable

// Sample entries:
colorMatrix = {
    "white_black":     10,
    "white_grey":      10,
    "white_khaki":     10,
    "white_navy":      10,
    "navy_grey":        9,
    "navy_khaki":       9,
    "navy_black":       8,
    "grey_black":       9,
    "grey_khaki":       8,
    "grey_grey":        4,
    "cream_black":      9,
    "cream_grey":       8,
    "cream_khaki":      7,
    "sage_green_black": 8,
    "sage_green_khaki": 8,
    "sage_green_grey":  7,
    "burgundy_black":   9,
    "burgundy_grey":    8,
    "burgundy_khaki":   7,
    "charcoal_khaki":   8,
    "charcoal_grey":    5,
    "light_blue_black": 9,
    "light_blue_khaki": 8,
    "light_blue_grey":  7,
    "olive_black":      8,
    "olive_khaki":      7,
    "mustard_black":    7,
    "mustard_grey":     7,
    "teal_black":       8,
    "teal_grey":        7
}
```

---

## 5.6 Recommendation Service

**Responsibility:** Select the optimal outfit combination using the deterministic scoring formula.

**Scoring Algorithm:**

```
FUNCTION calculateScore(combination, allCombinations, currentDate):
    score = 0

    // Component 1: Days Since Last Worn (×2)
    IF combination.lastWornDate IS NULL:
        daysSinceWorn = 30  // Treat never-worn as 30 days
    ELSE:
        daysSinceWorn = daysBetween(combination.lastWornDate, currentDate)

    score += daysSinceWorn * 2

    // Component 2: Unused Bonus (+15)
    IF combination.wearCount == 0:
        score += 15

    // Component 3: Recent Wear Penalty
    IF daysSinceWorn <= 3:
        score -= 50
    ELSE IF daysSinceWorn <= 7:
        score -= 20

    // Component 4: Color Compatibility Bonus (0–10)
    score += combination.colorCompatibilityScore

    // Component 5: Rotation Fairness Bonus (+10)
    avgWearCount = average(allCombinations.map(c => c.wearCount))
    IF combination.wearCount < avgWearCount:
        score += 10

    RETURN score


FUNCTION getRecommendation(userId):
    combinations = getActiveCombinations(userId)

    IF combinations.length == 0:
        RETURN {error: "No combinations available"}

    // Get last 3 days of wear history
    recentHistory = getWearHistory(userId, days = 3)
    recentCombinationIds = recentHistory.map(h => h.combinationId)

    // Filter out recently worn (hard exclusion for last 3 days)
    eligible = combinations.filter(c => !recentCombinationIds.includes(c._id))

    // If all are excluded (small wardrobe), fallback to all except yesterday
    IF eligible.length == 0:
        yesterdayHistory = getWearHistory(userId, days = 1)
        yesterdayCombinationIds = yesterdayHistory.map(h => h.combinationId)
        eligible = combinations.filter(c => !yesterdayCombinationIds.includes(c._id))

    // If still empty (very small wardrobe), use all
    IF eligible.length == 0:
        eligible = combinations

    // Score all eligible combinations
    currentDate = today()
    scored = eligible.map(c => {
        score: calculateScore(c, combinations, currentDate),
        combination: c
    })

    // Sort by score descending
    scored.sort((a, b) => b.score - a.score)

    // Select top scorer (break ties deterministically by combination ID)
    topScore = scored[0].score
    tied = scored.filter(s => s.score == topScore)
    selected = tied.sort((a, b) => a.combination._id - b.combination._id)[0]

    RETURN selected.combination
```

**Alternative Recommendation:**

When user requests "Another One", the system:
1. Excludes the current recommendation from eligible set.
2. Runs the scoring algorithm on remaining combinations.
3. Returns the next-best combination.

---

## 5.7 Wear History Service

**Responsibility:** Record and query outfit wear events.

**Operations:**

| Operation | Input | Output |
|---|---|---|
| Record Wear | User ID, Combination ID, Source | Wear Record |
| Get History | User ID, Limit, Offset | Wear Record List |
| Get History By Date Range | User ID, Start Date, End Date | Wear Record List |
| Get Recent (N days) | User ID, Days | Wear Record List |
| Get History By Item | User ID, Item ID | Wear Record List |

**On Record Wear — Side Effects:**
1. Combination wear count +1
2. Combination last worn date updated
3. Upper item wear count +1
4. Upper item last worn date updated
5. Lower item wear count +1
6. Lower item last worn date updated
7. Recommendation history updated (wasWorn = true)

---

## 5.8 Statistics Service

**Responsibility:** Calculate and format wardrobe statistics.

**Statistics Calculations:**

| Statistic | Calculation |
|---|---|
| Total Items | COUNT(wardrobe_items WHERE userId AND isActive) |
| Items By Category | GROUP BY category, COUNT |
| Items By Color | GROUP BY color, COUNT |
| Total Combinations | COUNT(combinations WHERE userId AND isActive) |
| Most Worn Items | TOP 5 wardrobe_items ORDER BY wearCount DESC |
| Least Worn Items | BOTTOM 5 wardrobe_items ORDER BY wearCount ASC |
| Most Worn Combinations | TOP 5 combinations ORDER BY wearCount DESC |
| Rotation Fairness | STDDEV(wardrobe_items.wearCount) — lower is better |
| Total Outfits Worn | COUNT(wear_history WHERE userId) |
| Recommendation Acceptance Rate | COUNT(wasWorn=true) / COUNT(all) × 100 |
| Avg Wear Count Per Item | SUM(wearCount) / COUNT(items) |

---

## 5.9 Notification Service

**Responsibility:** Send Telegram messages for daily recommendations and system notifications.

**Channel:** Telegram only. No email. No SMS. No push.

**Operations:**

| Operation | Description |
|---|---|
| Send Recommendation | Send daily outfit recommendation with action buttons |
| Send Welcome | Send registration confirmation |
| Send Confirmation | Send action confirmation (item added, item deleted, etc.) |
| Send Error | Send user-facing error message |

---

# 6. Telegram Conversation Flows

## 6.1 Registration Flow

```
USER                                    BOT
 │                                       │
 │─── /start ──────────────────────────▶│
 │                                       │── Check telegramId in DB
 │                                       │
 │                    ┌──────────────────┤
 │                    │ User exists?     │
 │                    │                  │
 │                 NO │              YES │
 │                    │                  │
 │                    ▼                  ▼
 │              Create User         Send Welcome Back
 │              Profile             + Main Menu
 │                    │
 │                    ▼
 │              Send Welcome
 │              Message +
 │◀─────────── Onboarding Guide ────────│
 │                                       │
```

---

## 6.2 Add Item Flow

```
USER                                    BOT
 │                                       │
 │─── /wardrobe ───────────────────────▶│
 │                                       │
 │◀──── Wardrobe Menu ──────────────────│
 │      [📋 View] [➕ Add]              │
 │      [✏ Edit] [🗑 Delete]            │
 │                                       │
 │─── Tap [➕ Add] ─────────────────────▶│
 │                                       │── Set state: ADDING_ITEM, step: CATEGORY
 │◀──── Select Category ───────────────│
 │      [Shirt] [T-Shirt] [Polo]        │
 │      [Jeans] [Trouser] [Chino]       │
 │      [Shorts] [Shoes]               │
 │      [❌ Cancel]                      │
 │                                       │
 │─── Tap [Shirt] ──────────────────────▶│
 │                                       │── Store category, step: NAME
 │◀──── Enter item name ───────────────│
 │                                       │
 │─── "Oxford White" ──────────────────▶│
 │                                       │── Validate name, step: COLOR
 │◀──── Select color ──────────────────│
 │      [White] [Black] [Navy]          │
 │      [Grey] [Cream] [Beige]          │
 │      [Khaki] [Olive] ...             │
 │      [❌ Cancel]                      │
 │                                       │
 │─── Tap [White] ──────────────────────▶│
 │                                       │── Store color, step: CONFIRM
 │◀──── Confirm Item ──────────────────│
 │      Category: Shirt                  │
 │      Name: Oxford White               │
 │      Color: White                     │
 │      [✅ Save] [❌ Cancel]            │
 │                                       │
 │─── Tap [✅ Save] ────────────────────▶│
 │                                       │── Save item to DB
 │                                       │── Regenerate combinations
 │                                       │── Reset state to IDLE
 │◀──── ✅ Item added! ────────────────│
 │      Combinations updated.            │
 │      [➕ Add Another] [📋 View]      │
 │                                       │
```

---

## 6.3 Daily Recommendation Flow

```
CRON                                    BOT                                   USER
 │                                       │                                     │
 │── Trigger /api/cron/daily ──────────▶│                                     │
 │                                       │── Fetch all active users            │
 │                                       │   with notificationEnabled=true     │
 │                                       │                                     │
 │                                       │── FOR EACH user:                    │
 │                                       │   │                                 │
 │                                       │   │── Load combinations             │
 │                                       │   │── Calculate scores              │
 │                                       │   │── Select top combination        │
 │                                       │   │── Store in recommendation_history│
 │                                       │   │                                 │
 │                                       │   │── Send Telegram Message ───────▶│
 │                                       │   │   ☀ Good Morning, {Name}!      │
 │                                       │   │   Today's Recommendation:       │
 │                                       │   │   👔 Top: White Shirt           │
 │                                       │   │   👖 Bottom: Khaki Chino        │
 │                                       │   │   Score: 67                     │
 │                                       │   │   Last Worn: Never              │
 │                                       │   │   [✅ Wore It] [🔄 Another]    │
 │                                       │                                     │
 │                                       │                                     │
 │                                       │◀───── Tap [✅ Wore It] ────────────│
 │                                       │── Record wear history               │
 │                                       │── Update combination wearCount      │
 │                                       │── Update item wearCounts            │
 │                                       │── Update recommendation wasWorn     │
 │                                       │── Send confirmation ──────────────▶│
 │                                       │   ✅ Outfit recorded!              │
 │                                       │                                     │
 │                                       │        OR                           │
 │                                       │                                     │
 │                                       │◀───── Tap [🔄 Another] ────────────│
 │                                       │── Exclude current recommendation    │
 │                                       │── Recalculate scores                │
 │                                       │── Select next-best combination      │
 │                                       │── Send new recommendation ────────▶│
 │                                       │                                     │
```

---

## 6.4 View Wardrobe Flow

```
USER                                    BOT
 │                                       │
 │─── /wardrobe ───────────────────────▶│
 │                                       │
 │◀──── Wardrobe Menu ──────────────────│
 │      [📋 View All] [➕ Add]          │
 │      [✏ Edit] [🗑 Delete]            │
 │                                       │
 │─── Tap [📋 View All] ───────────────▶│
 │                                       │
 │◀──── Wardrobe Inventory ────────────│
 │                                       │
 │      👔 Shirts (3)                    │
 │      • White Shirt (worn 5×)          │
 │      • Navy Shirt (worn 3×)           │
 │      • Grey Shirt (worn 2×)           │
 │                                       │
 │      👖 Trousers (2)                  │
 │      • Black Trouser (worn 4×)        │
 │      • Khaki Chino (worn 1×)          │
 │                                       │
 │      👟 Shoes (1)                     │
 │      • Brown Derby (worn 8×)          │
 │                                       │
 │      Total: 6 items                   │
 │      Combinations: 6                  │
 │                                       │
 │      [By Category] [By Color]         │
 │      [🔙 Back]                        │
 │                                       │
```

---

## 6.5 Mark As Worn Flow (Manual)

```
USER                                    BOT
 │                                       │
 │─── /wardrobe ───────────────────────▶│
 │                                       │
 │◀──── Wardrobe Menu ──────────────────│
 │                                       │
 │─── Tap [👔 Mark Worn] ──────────────▶│
 │                                       │
 │◀──── Select Top Item ───────────────│
 │      [White Shirt] [Navy Shirt]      │
 │      [Grey Shirt]                     │
 │      [❌ Cancel]                      │
 │                                       │
 │─── Tap [White Shirt] ───────────────▶│
 │                                       │
 │◀──── Select Bottom Item ────────────│
 │      [Black Trouser] [Khaki Chino]   │
 │      [❌ Cancel]                      │
 │                                       │
 │─── Tap [Khaki Chino] ──────────────▶│
 │                                       │── Find/create combination
 │                                       │── Record wear history
 │                                       │── Update counts
 │◀──── ✅ Recorded! ──────────────────│
 │      White Shirt + Khaki Chino        │
 │      [🔙 Main Menu]                  │
 │                                       │
```

---

## 6.6 Statistics Flow

```
USER                                    BOT
 │                                       │
 │─── /stats ──────────────────────────▶│
 │                                       │
 │◀──── Statistics Dashboard ──────────│
 │                                       │
 │      📊 Wardrobe Statistics           │
 │      ──────────────────               │
 │      📦 Total Items: 6               │
 │      🔗 Total Combinations: 6        │
 │      👔 Total Outfits Worn: 23       │
 │      📈 Avg Wear/Item: 3.8           │
 │      ⚖ Rotation Score: 1.2 (Good)   │
 │                                       │
 │      [Top Worn] [Least Worn]          │
 │      [Combinations] [History]         │
 │      [🔙 Main Menu]                  │
 │                                       │
```

---

# 7. Database Architecture

## 7.1 Collection Schema Overview

```
┌─────────────────────────────────────────────────────────┐
│                     MongoDB Atlas                        │
│                   (wardrobe_manager)                      │
│                                                         │
│  ┌──────────┐       ┌──────────────┐                    │
│  │  users   │───1:N─│wardrobe_items│                    │
│  └────┬─────┘       └──────┬───────┘                    │
│       │                     │                            │
│       │              ┌──────┴───────┐                    │
│       │              │              │                    │
│       │         upperItemId    lowerItemId               │
│       │              │              │                    │
│       │              ▼              ▼                    │
│       │        ┌──────────────┐                          │
│       ├───1:N──│ combinations │                          │
│       │        └──────┬───────┘                          │
│       │               │                                  │
│       │         combinationId                            │
│       │               │                                  │
│       │               ▼                                  │
│       │        ┌──────────────┐                          │
│       ├───1:N──│ wear_history │                          │
│       │        └──────────────┘                          │
│       │                                                  │
│       │        ┌────────────────────┐                    │
│       └───1:N──│recommendation_    │                    │
│                │history            │                    │
│                └────────────────────┘                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 7.2 Collection: users

```json
{
  "_id": "ObjectId",
  "telegramId": "string (unique, indexed)",
  "telegramUsername": "string",
  "name": "string",
  "notificationTime": "string (HH:mm, default '08:00')",
  "timezone": "string (default 'Asia/Kolkata')",
  "notificationEnabled": "boolean (default true)",
  "isActive": "boolean (default true)",
  "itemCount": "number (default 0, denormalized)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

**Indexes:**
- `{ telegramId: 1 }` — unique
- `{ isActive: 1, notificationEnabled: 1 }` — for cron queries

---

## 7.3 Collection: wardrobe_items

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (indexed)",
  "name": "string",
  "category": "string (enum: Shirt, T-Shirt, Polo, Jeans, Trouser, Chino, Shorts, Shoes)",
  "categoryGroup": "string (enum: UPPER_WEAR, LOWER_WEAR, FOOTWEAR)",
  "color": "string (from predefined palette)",
  "brand": "string (optional)",
  "notes": "string (optional)",
  "wearCount": "number (default 0)",
  "lastWornDate": "Date (nullable)",
  "isActive": "boolean (default true)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

**Indexes:**
- `{ userId: 1, isActive: 1 }` — primary query
- `{ userId: 1, categoryGroup: 1 }` — for combination generation
- `{ userId: 1, wearCount: 1 }` — for statistics

---

## 7.4 Collection: combinations

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (indexed)",
  "upperItemId": "ObjectId (ref: wardrobe_items)",
  "lowerItemId": "ObjectId (ref: wardrobe_items)",
  "upperColor": "string",
  "lowerColor": "string",
  "colorCompatibilityScore": "number (0–10)",
  "wearCount": "number (default 0)",
  "lastWornDate": "Date (nullable)",
  "isActive": "boolean (default true)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

**Indexes:**
- `{ userId: 1, isActive: 1 }` — primary query
- `{ userId: 1, upperItemId: 1, lowerItemId: 1 }` — unique compound
- `{ userId: 1, lastWornDate: 1 }` — for recommendation scoring

---

## 7.5 Collection: wear_history

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (indexed)",
  "combinationId": "ObjectId (ref: combinations)",
  "upperItemId": "ObjectId (ref: wardrobe_items)",
  "lowerItemId": "ObjectId (ref: wardrobe_items)",
  "wearDate": "Date (indexed)",
  "source": "string (enum: recommendation, manual)",
  "createdAt": "Date"
}
```

**Indexes:**
- `{ userId: 1, wearDate: -1 }` — recent history queries
- `{ userId: 1, combinationId: 1 }` — combination history

---

## 7.6 Collection: recommendation_history

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (indexed)",
  "combinationId": "ObjectId (ref: combinations)",
  "score": "number",
  "wasWorn": "boolean (default false)",
  "recommendedAt": "Date",
  "wornAt": "Date (nullable)"
}
```

**Indexes:**
- `{ userId: 1, recommendedAt: -1 }` — recent recommendations
- `{ userId: 1, wasWorn: 1 }` — acceptance rate calculation

---

## 7.7 Collection: user_states

```json
{
  "_id": "ObjectId",
  "telegramId": "string (unique, indexed)",
  "currentState": "string (enum: IDLE, ADDING_ITEM, EDITING_ITEM, CONFIRMING_DELETE)",
  "stateData": "object (schema varies by state)",
  "expiresAt": "Date (TTL index: auto-delete after 10 minutes)"
}
```

**Indexes:**
- `{ telegramId: 1 }` — unique
- `{ expiresAt: 1 }` — TTL index (MongoDB auto-deletes expired documents)

---

# 8. Sequence Diagrams

## 8.1 User Registration Sequence

```
User          Telegram API        Webhook Handler       User Service        User Repository       MongoDB
 │                │                     │                    │                    │                   │
 │── /start ─────▶│                     │                    │                    │                   │
 │                │── POST /webhook ───▶│                    │                    │                   │
 │                │                     │── register() ─────▶│                    │                   │
 │                │                     │                    │── findByTelegram() ▶│                   │
 │                │                     │                    │                    │── find() ─────────▶│
 │                │                     │                    │                    │◀── null ───────────│
 │                │                     │                    │◀── null ───────────│                   │
 │                │                     │                    │── createUser() ────▶│                   │
 │                │                     │                    │                    │── insertOne() ────▶│
 │                │                     │                    │                    │◀── success ────────│
 │                │                     │                    │◀── user ───────────│                   │
 │                │                     │◀── user ───────────│                    │                   │
 │                │                     │── sendMessage() ──▶│                    │                   │
 │                │◀─── Welcome Msg ────│                    │                    │                   │
 │◀── Display ────│                     │                    │                    │                   │
 │                │                     │                    │                    │                   │
```

---

## 8.2 Recommendation Generation Sequence

```
Vercel Cron    Cron Handler     User Service    Combination Svc    Recommendation Svc    Notification Svc    Telegram API
 │                │                 │                │                    │                    │                │
 │── trigger ────▶│                 │                │                    │                    │                │
 │                │── getActive() ─▶│                │                    │                    │                │
 │                │◀── users[] ─────│                │                    │                    │                │
 │                │                 │                │                    │                    │                │
 │                │── FOR EACH user:│                │                    │                    │                │
 │                │  │              │                │                    │                    │                │
 │                │  │── getCombos() ───────────────▶│                    │                    │                │
 │                │  │◀── combos[] ─────────────────│                    │                    │                │
 │                │  │              │                │                    │                    │                │
 │                │  │── getRecommendation(combos) ─────────────────────▶│                    │                │
 │                │  │◀── recommendation ──────────────────────────────│                    │                │
 │                │  │              │                │                    │                    │                │
 │                │  │── storeRecoHistory() ────────────────────────────▶│                    │                │
 │                │  │              │                │                    │                    │                │
 │                │  │── sendRecommendation() ──────────────────────────────────────────────▶│                │
 │                │  │              │                │                    │                    │── sendMsg() ──▶│
 │                │  │              │                │                    │                    │◀── ok ─────────│
 │                │  │              │                │                    │                    │                │
 │                │◀─── done ──────│                │                    │                    │                │
 │◀── 200 OK ────│                 │                │                    │                    │                │
```

---

## 8.3 Mark As Worn Sequence

```
User          Telegram API        Webhook Handler       Wear Service     Combination Repo     Wardrobe Repo    Wear History Repo
 │                │                     │                    │                │                  │                │
 │── Tap          │                     │                    │                │                  │                │
 │ [✅ Wore It]──▶│                     │                    │                │                  │                │
 │                │── callback_query ──▶│                    │                │                  │                │
 │                │                     │── markWorn() ─────▶│                │                  │                │
 │                │                     │                    │                │                  │                │
 │                │                     │                    │── updateCombo() ──────────────────▶│                │
 │                │                     │                    │  (wearCount+1, lastWornDate=now)  │                │
 │                │                     │                    │◀── ok ─────────│                  │                │
 │                │                     │                    │                │                  │                │
 │                │                     │                    │── updateItem(upper) ─────────────────────────────▶│
 │                │                     │                    │  (wearCount+1, lastWornDate=now)                  │
 │                │                     │                    │◀── ok ────────────────────────────────────────────│
 │                │                     │                    │                │                  │                │
 │                │                     │                    │── updateItem(lower) ─────────────────────────────▶│
 │                │                     │                    │  (wearCount+1, lastWornDate=now)                  │
 │                │                     │                    │◀── ok ────────────────────────────────────────────│
 │                │                     │                    │                │                  │                │
 │                │                     │                    │── insertWearHistory() ───────────────────────────────────────▶│
 │                │                     │                    │◀── ok ───────────────────────────────────────────────────────│
 │                │                     │                    │                │                  │                │
 │                │                     │◀── success ────────│                │                  │                │
 │                │◀── ✅ Recorded! ────│                    │                │                  │                │
 │◀── Display ────│                     │                    │                │                  │                │
```

---

# 9. State Diagrams

## 9.1 User State Machine

```
                    ┌───────────┐
         /start     │           │
        ─────────▶  │  NEW_USER │
                    │           │
                    └─────┬─────┘
                          │
                   Auto-register
                          │
                          ▼
                    ┌───────────┐
                    │           │
                    │  ACTIVE   │◀──── (re-activate)
                    │           │
                    └─────┬─────┘
                          │
                 Toggle notifications OFF
                          │
                          ▼
                    ┌───────────┐
                    │ ACTIVE    │
                    │ (notif    │──── Toggle ON ──▶ ACTIVE (notif ON)
                    │  OFF)     │
                    └───────────┘
```

---

## 9.2 Add Item State Machine

```
       ┌──────┐
       │ IDLE │
       └──┬───┘
          │
    Tap [➕ Add]
          │
          ▼
    ┌──────────┐
    │ SELECT   │──── [❌ Cancel] ──▶ IDLE
    │ CATEGORY │
    └────┬─────┘
         │
    Tap category
         │
         ▼
    ┌──────────┐
    │ ENTER    │──── [❌ Cancel] ──▶ IDLE
    │ NAME     │
    └────┬─────┘
         │
    Type name (valid)
         │
         ▼
    ┌──────────┐
    │ SELECT   │──── [❌ Cancel] ──▶ IDLE
    │ COLOR    │
    └────┬─────┘
         │
    Tap color
         │
         ▼
    ┌──────────┐
    │ CONFIRM  │──── [❌ Cancel] ──▶ IDLE
    │ ITEM     │
    └────┬─────┘
         │
    Tap [✅ Save]
         │
         ▼
    ┌──────────┐
    │ SAVED    │──── Auto ──▶ IDLE
    └──────────┘
```

---

## 9.3 Recommendation State Machine

```
    ┌──────────────┐
    │ NO           │
    │ RECOMMENDATION│
    └──────┬───────┘
           │
    Cron trigger / /recommend
           │
           ▼
    ┌──────────────┐
    │ RECOMMENDATION│
    │ SENT          │
    └──┬──────┬────┘
       │      │
  [✅ Wore It]  [🔄 Another]
       │      │
       ▼      ▼
  ┌────────┐  ┌──────────────┐
  │RECORDED│  │ ALTERNATIVE  │
  │        │  │ SENT         │
  └───┬────┘  └──┬──────┬────┘
      │          │      │
      │    [✅ Wore It]  [🔄 Another]
      │          │      │
      ▼          ▼      ▼
    IDLE     RECORDED  ALTERNATIVE SENT (loop)
```

---

# 10. Cron Architecture

## 10.1 Daily Recommendation Cron

**Vercel Cron Configuration (vercel.json):**

```json
{
  "crons": [
    {
      "path": "/api/cron/daily",
      "schedule": "0 2 * * *"
    }
  ]
}
```

**Note:** The cron runs at 02:30 UTC. Each user's recommendation is generated but delivered based on their configured notification time. Since Vercel Free Tier allows only 1 cron job per day, the cron generates all recommendations in a single batch.

**Execution Flow:**

```
┌──────────────┐
│ Vercel Cron  │
│ 02:30 UTC    │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│ /api/cron/daily  │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ Fetch Active     │
│ Users            │
│ (notif=true)     │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ FOR EACH user:   │
│                  │
│ 1. Load combos   │
│ 2. Score combos  │
│ 3. Select best   │
│ 4. Store in reco │
│    history       │
│ 5. Send Telegram │
│    message       │
│ 6. Log result    │
│                  │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ Log batch        │
│ completion       │
│ Return 200       │
└──────────────────┘
```

**Error Handling:**
- If recommendation generation fails for one user, log error and continue to next user.
- If Telegram API fails, log error and continue (no retry in Phase 1).
- Batch completion is logged regardless of individual failures.

**Vercel Free Tier Constraint:**
- Maximum execution time: 10 seconds per serverless function.
- For large user bases, batch processing may need chunking.
- Phase 1 target: up to 500 users per batch.

---

# 11. Recommendation Engine Architecture

## 11.1 Engine Overview

```
┌─────────────────────────────────────────────────────────┐
│              RECOMMENDATION ENGINE                       │
│                                                         │
│  ┌─────────────────┐                                    │
│  │  Combination     │                                    │
│  │  Loader          │── Load all active combinations     │
│  └────────┬─────────┘                                    │
│           │                                              │
│           ▼                                              │
│  ┌─────────────────┐                                    │
│  │  History         │                                    │
│  │  Filter          │── Exclude recently worn (3 days)   │
│  └────────┬─────────┘                                    │
│           │                                              │
│           ▼                                              │
│  ┌─────────────────┐                                    │
│  │  Score           │                                    │
│  │  Calculator      │── Apply scoring formula            │
│  └────────┬─────────┘                                    │
│           │                                              │
│           ▼                                              │
│  ┌─────────────────┐                                    │
│  │  Ranker          │── Sort by score descending         │
│  └────────┬─────────┘                                    │
│           │                                              │
│           ▼                                              │
│  ┌─────────────────┐                                    │
│  │  Selector        │── Pick top scorer                  │
│  │                  │   (deterministic tie-break)        │
│  └────────┬─────────┘                                    │
│           │                                              │
│           ▼                                              │
│  ┌─────────────────┐                                    │
│  │  Output          │── Return recommendation            │
│  │  Formatter       │   with score breakdown             │
│  └──────────────────┘                                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 11.2 Scoring Formula Breakdown

```
Score = (DaysSinceLastWorn × 2)
      + UnusedBonus
      − RecentWearPenalty
      + ColorCompatibilityBonus
      + RotationFairnessBonus
```

**Component Details:**

| Component | Condition | Value |
|---|---|---|
| Days Since Last Worn | Never worn → 30 days; Otherwise → actual days | × 2 |
| Unused Bonus | wearCount == 0 | +15 |
| Recent Wear Penalty | Last worn ≤ 3 days ago | −50 |
| Recent Wear Penalty | Last worn ≤ 7 days ago | −20 |
| Recent Wear Penalty | Last worn > 7 days ago | 0 |
| Color Compatibility | From color matrix lookup | +0 to +10 |
| Rotation Fairness | Combination wearCount < average | +10 |

**Example Calculation:**

Combination: White Shirt + Khaki Chino
- Last Worn: 12 days ago → DaysSinceLastWorn = 12 → 12 × 2 = 24
- Wear Count: 2 → Unused Bonus = 0
- Last worn 12 days ago → Recent Wear Penalty = 0
- Color Compatibility (White + Khaki) = 10
- Average combination wear count = 4, this combo = 2 → Rotation Fairness = +10

**Total Score = 24 + 0 − 0 + 10 + 10 = 44**

---

# 12. API Design

## 12.1 Webhook Endpoint

### POST /api/webhook

**Purpose:** Receive all Telegram Bot API updates.

**Authentication:** Telegram webhook secret header verification.

**Request:** Telegram Update object (see Telegram Bot API docs).

**Response:** `200 OK` (always, per Telegram requirements).

**Processing:**
1. Verify webhook secret.
2. Parse update type (message, callback_query).
3. Route to appropriate handler.
4. Process and respond via Telegram API.

---

## 12.2 Cron Endpoint

### GET /api/cron/daily

**Purpose:** Generate and send daily recommendations.

**Authentication:** Vercel Cron secret header (`CRON_SECRET`).

**Response:** `200 OK` with batch results.

**Response Body:**

```json
{
  "success": true,
  "totalUsers": 42,
  "sent": 40,
  "failed": 2,
  "duration": "3.2s"
}
```

---

## 12.3 Health Endpoint

### GET /api/health

**Purpose:** Health check for monitoring.

**Response:**

```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2025-01-15T08:00:00Z"
}
```

---

# 13. Telegram Command Design

## 13.1 Command Registry

| Command | Purpose | Response Type |
|---|---|---|
| /start | Register or welcome back | Message + inline keyboard |
| /help | Display help and commands | Message |
| /menu | Display main menu | Message + inline keyboard |
| /profile | View profile information | Message + inline keyboard |
| /wardrobe | Open wardrobe management | Message + inline keyboard |
| /recommend | Generate instant recommendation | Message + inline keyboard |
| /stats | View wardrobe statistics | Message + inline keyboard |
| /history | View wear history | Message + inline keyboard |
| /settings | Open settings | Message + inline keyboard |

---

## 13.2 Callback Query Actions

| Callback Data | Action |
|---|---|
| `menu_wardrobe` | Open wardrobe menu |
| `menu_recommend` | Generate recommendation |
| `menu_stats` | Open statistics |
| `menu_history` | Open wear history |
| `menu_settings` | Open settings |
| `wardrobe_view` | View all items |
| `wardrobe_view_category` | View by category |
| `wardrobe_view_color` | View by color |
| `wardrobe_add` | Start add item flow |
| `wardrobe_edit` | Start edit item flow |
| `wardrobe_delete` | Start delete item flow |
| `wardrobe_mark_worn` | Start mark worn flow |
| `cat_{category}` | Select category |
| `color_{color}` | Select color |
| `item_{id}` | Select item |
| `confirm_save` | Confirm item save |
| `confirm_delete` | Confirm item delete |
| `reco_wore_it_{id}` | Mark recommendation as worn |
| `reco_another_{id}` | Request alternative |
| `history_page_{n}` | Paginate history |
| `stats_top_worn` | Show top worn items |
| `stats_least_worn` | Show least worn items |
| `stats_combinations` | Show combination stats |
| `settings_time` | Change notification time |
| `settings_toggle_notif` | Toggle notifications |
| `settings_timezone` | Change timezone |
| `cancel` | Cancel current operation |
| `back_menu` | Return to main menu |
| `back_wardrobe` | Return to wardrobe menu |

---

# 14. Error Handling Strategy

## 14.1 User-Facing Errors

| Error Scenario | Bot Response |
|---|---|
| Empty wardrobe (no items) | "Your wardrobe is empty! Tap ➕ Add to add your first item." |
| No upper wear items | "You need at least one top (shirt, t-shirt, polo) to get recommendations." |
| No lower wear items | "You need at least one bottom (jeans, trouser, chino, shorts) to get recommendations." |
| No combinations available | "No outfit combinations available. Add items in both top and bottom categories." |
| Invalid item name | "Item name must be 2–100 characters." |
| Duplicate item name | "You already have an item named '{name}'. Please use a different name." |
| Item limit reached | "Wardrobe limit reached (100 items). Remove items before adding new ones." |
| Invalid notification time | "Please enter time in HH:mm format (e.g., 08:00)." |
| Unexpected input during flow | "I didn't understand that. Please use the buttons above or type /menu to start over." |

---

## 14.2 System Errors

| Error Scenario | Handling |
|---|---|
| Database connection failure | Log error, respond: "Something went wrong. Please try again in a moment." |
| Telegram API failure | Log error, skip user (cron) or retry once (interactive) |
| Webhook verification failure | Return 401, log suspicious request |
| Cron authentication failure | Return 401, log unauthorized cron attempt |
| Unhandled exception | Log full stack trace, respond with generic error |

---

## 14.3 Error Response Template

```
❌ Oops! Something went wrong.

{Error Description}

Please try again or type /menu to return to the main menu.
```

---

# 15. Logging Design

## 15.1 Log Levels

| Level | Usage |
|---|---|
| INFO | Successful operations: registration, item added, recommendation sent |
| WARN | Validation failures, missing data, skipped users |
| ERROR | Database failures, Telegram API failures, unhandled exceptions |

## 15.2 Events Logged

| Event | Level | Data |
|---|---|---|
| User Registered | INFO | telegramId, name |
| Item Created | INFO | userId, itemName, category |
| Item Deleted | INFO | userId, itemId |
| Combinations Generated | INFO | userId, count |
| Recommendation Generated | INFO | userId, combinationId, score |
| Recommendation Sent | INFO | userId, telegramId |
| Recommendation Worn | INFO | userId, combinationId |
| Cron Batch Started | INFO | timestamp |
| Cron Batch Completed | INFO | totalUsers, sent, failed, duration |
| Validation Failure | WARN | userId, field, value |
| User Skipped (no combos) | WARN | userId, reason |
| DB Connection Error | ERROR | error message, stack |
| Telegram API Error | ERROR | userId, error message |
| Unhandled Exception | ERROR | error message, stack |

---

# 16. Security Design

## 16.1 Authentication & Authorization

| Mechanism | Purpose |
|---|---|
| Telegram Webhook Secret | Verify webhook requests from Telegram |
| Vercel Cron Secret | Verify cron requests from Vercel |
| Telegram ID Matching | User can only access own data |

## 16.2 Data Protection

- All secrets stored in Vercel environment variables.
- MongoDB connection via TLS/SSL.
- No sensitive data logged (no tokens, no connection strings).
- Input validation and sanitization on all user inputs.
- MongoDB injection prevention via parameterized queries.

## 16.3 Access Control

- Each user can only access their own wardrobe, history, and statistics.
- All database queries include `userId` filter.
- No admin panel in Phase 1 (admin access via MongoDB Atlas UI).

---

# 17. Performance Design

## 17.1 Target Metrics

| Metric | Target |
|---|---|
| Bot command response | < 2 seconds |
| Recommendation generation | < 3 seconds |
| Combination regeneration (50 items) | < 5 seconds |
| Daily notification batch (100 users) | < 10 seconds (Vercel function limit) |
| Database query | < 500ms |
| Availability | 99% |

## 17.2 Optimization Strategies

- Denormalized `itemCount` on user document to avoid COUNT queries.
- Denormalized `upperColor` and `lowerColor` on combination document for display without joins.
- MongoDB indexes on all query patterns.
- Connection pooling via MongoDB connection caching in serverless context.
- Batch processing in cron to minimize function invocations.

---

# 18. Folder Structure

```
wardrobe-manager-bot/
│
├── api/
│   ├── webhook.ts              # Telegram webhook handler
│   ├── cron/
│   │   └── daily.ts            # Daily recommendation cron
│   └── health.ts               # Health check endpoint
│
├── src/
│   ├── bot/
│   │   ├── router.ts           # Update type router
│   │   ├── commands/
│   │   │   ├── start.ts        # /start handler
│   │   │   ├── help.ts         # /help handler
│   │   │   ├── menu.ts         # /menu handler
│   │   │   ├── profile.ts      # /profile handler
│   │   │   ├── wardrobe.ts     # /wardrobe handler
│   │   │   ├── recommend.ts    # /recommend handler
│   │   │   ├── stats.ts        # /stats handler
│   │   │   ├── history.ts      # /history handler
│   │   │   └── settings.ts     # /settings handler
│   │   ├── callbacks/
│   │   │   ├── wardrobe.ts     # Wardrobe callback handlers
│   │   │   ├── recommendation.ts # Recommendation callbacks
│   │   │   ├── stats.ts        # Statistics callbacks
│   │   │   ├── history.ts      # History callbacks
│   │   │   ├── settings.ts     # Settings callbacks
│   │   │   └── navigation.ts   # Menu navigation callbacks
│   │   ├── messages/
│   │   │   └── handler.ts      # Free-text message handler (multi-step flows)
│   │   └── keyboards/
│   │       ├── main-menu.ts    # Main menu keyboard
│   │       ├── wardrobe.ts     # Wardrobe keyboards
│   │       ├── categories.ts   # Category selection keyboard
│   │       ├── colors.ts       # Color selection keyboard
│   │       └── common.ts       # Shared keyboard components
│   │
│   ├── services/
│   │   ├── user.service.ts
│   │   ├── wardrobe.service.ts
│   │   ├── combination.service.ts
│   │   ├── recommendation.service.ts
│   │   ├── wear.service.ts
│   │   ├── statistics.service.ts
│   │   ├── notification.service.ts
│   │   └── state.service.ts
│   │
│   ├── repositories/
│   │   ├── user.repository.ts
│   │   ├── wardrobe.repository.ts
│   │   ├── combination.repository.ts
│   │   ├── wear-history.repository.ts
│   │   ├── recommendation-history.repository.ts
│   │   └── state.repository.ts
│   │
│   ├── models/
│   │   ├── user.model.ts
│   │   ├── wardrobe-item.model.ts
│   │   ├── combination.model.ts
│   │   ├── wear-history.model.ts
│   │   ├── recommendation-history.model.ts
│   │   └── user-state.model.ts
│   │
│   ├── engine/
│   │   ├── combination-generator.ts   # Combination generation logic
│   │   ├── scoring.ts                 # Recommendation scoring formula
│   │   ├── color-matrix.ts            # Color compatibility data
│   │   └── recommender.ts             # Orchestrates recommendation flow
│   │
│   ├── config/
│   │   ├── database.ts         # MongoDB connection
│   │   ├── telegram.ts         # Telegram API client
│   │   ├── categories.ts       # Category definitions
│   │   ├── colors.ts           # Color palette definitions
│   │   └── constants.ts        # App-wide constants
│   │
│   ├── utils/
│   │   ├── formatter.ts        # Telegram message formatting
│   │   ├── validator.ts        # Input validation helpers
│   │   ├── date.ts             # Date utility functions
│   │   └── logger.ts           # Structured logger
│   │
│   └── types/
│       ├── telegram.types.ts   # Telegram API type definitions
│       ├── state.types.ts      # State management types
│       └── index.ts            # Shared type exports
│
├── vercel.json                 # Vercel config + cron schedule
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

---

# 19. Technology Stack Summary

| Layer | Technology | Tier |
|---|---|---|
| Bot Platform | Telegram Bot API | Free |
| Runtime | Node.js + TypeScript | — |
| Hosting | Vercel | Free |
| Database | MongoDB Atlas | Free (512 MB) |
| Scheduler | Vercel Cron | Free (1/day) |
| Email | None | — |
| AI/ML | None | — |
| Monitoring | Vercel Logs | Free |

---

# 20. MVP Release Scope

## Included

✅ User Registration (via /start)
✅ Profile Management
✅ Wardrobe CRUD (Add, Edit, Delete, View)
✅ Category Management (predefined categories)
✅ Color Management (predefined palette)
✅ Combination Generation Engine
✅ Color Compatibility Scoring Matrix
✅ Deterministic Recommendation Engine
✅ Daily Recommendation (Vercel Cron → Telegram)
✅ Wear History Tracking
✅ Recommendation History
✅ Statistics Dashboard
✅ Outfit Rotation Tracking
✅ Conversational State Management

## Excluded

❌ AI/ML Features
❌ Image Upload
❌ Weather Integration
❌ Shopping Suggestions
❌ Email Notifications
❌ Mobile App
❌ Web Dashboard
❌ Laundry Tracking

---

# 21. Future Extension Points

## Phase 2

- Laundry Tracking (mark items in laundry, exclude from recommendations)
- Occasion-Based Tagging (casual, formal, semi-formal)
- Seasonal Wardrobe Rotation
- Email Notifications (via Resend, optional)

## Phase 3

- Footwear in Combination Engine
- Accessory Tracking
- Multi-Outfit-Per-Day Support

## Phase 4

- Advanced Analytics and Trends
- Wardrobe Cost Tracking
- Item Lifecycle Management

---

End of System Functional Design.
