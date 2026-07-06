# Wardrobe Manager Bot
# Business Requirements Document (BRD)
Version: 3.0 (MVP / Phase 1)

---

# 1. Document Information

| Field | Value |
|---|---|
| Project Name | Wardrobe Manager Bot |
| Product Type | Telegram Bot |
| Architecture | Telegram-First, Serverless |
| Runtime | Node.js (TypeScript) |
| Deployment | Vercel Free Tier |
| Database | MongoDB Atlas Free Tier |
| Notification Channel | Telegram Only |
| Recommendation Engine | Deterministic, Rule-Based |
| Target Release | Phase 1 MVP |
| Document Type | Business Requirements Document |

---

# 2. Executive Summary

Wardrobe Manager Bot is a **Telegram-only** wardrobe management system. The entire product operates inside Telegram. There is no web application, no mobile application, no AI, no machine learning, no image recognition, and no external recommendation services.

The system provides:

- Wardrobe inventory management
- Deterministic outfit combination generation
- Rule-based daily outfit recommendations
- Wear history tracking
- Outfit rotation enforcement
- Color-aware combination scoring
- Wardrobe usage statistics

The goal of Phase 1 is **intentional simplicity**. The product must be lightweight, zero-cost to operate, and deliver value entirely within the Telegram interface.

---

# 3. Product Vision

"A personal wardrobe manager that lives completely inside Telegram."

### Core Principles

1. Telegram is the only interface.
2. No AI. No ML. No LLM. No external intelligence.
3. All recommendations are deterministic and reproducible.
4. The system runs on free-tier infrastructure.
5. The user experience must be conversational and intuitive.

---

# 4. Problem Statement

Many people own sufficient clothing but:

- Wear the same combinations repeatedly
- Forget available outfit combinations
- Spend excessive time deciding what to wear
- Cannot track clothing usage patterns
- Lack visibility into wardrobe utilization
- Have no system to enforce outfit rotation

Existing wardrobe applications are complex, require photo uploads, demand AI subscriptions, or require installing a dedicated mobile application.

The proposed solution provides a lightweight, free, conversational wardrobe management experience that lives entirely inside Telegram.

---

# 5. Business Objectives

## Primary Objectives

1. Reduce daily outfit decision time to under 30 seconds.
2. Improve clothing utilization across the entire wardrobe.
3. Increase wardrobe visibility through categorized inventory.
4. Automate daily outfit suggestions using deterministic rules.
5. Maintain complete outfit rotation and wear history.
6. Ensure fair rotation across all wardrobe items.

## Secondary Objectives

1. Improve user engagement through daily Telegram notifications.
2. Build a modular foundation for future features (laundry tracking, occasion-based outfits).
3. Validate product-market fit before investing in advanced development.
4. Demonstrate that useful wardrobe management requires zero AI.

---

# 6. Project Scope

## In Scope

### User Management

- User registration via Telegram /start command
- Profile management (name, notification time, timezone)
- Notification preferences

### Wardrobe Management

- Add clothing items (name, category, color)
- Edit clothing items
- Delete clothing items
- View clothing inventory (all items, by category, by color)

### Category Management

- Predefined category groups (Upper Wear, Lower Wear, Footwear)
- Category-based filtering and display

### Color Management

- Predefined color palette for item entry
- Color-based filtering
- Color compatibility matrix for combination scoring

### Combination Generation Engine

- Automatic generation of all valid outfit combinations from wardrobe items
- Cross-category pairing (Upper Wear × Lower Wear)
- Combination storage in database
- Regeneration on wardrobe changes (add/edit/delete)

### Recommendation Engine (Deterministic)

- Rule-based outfit recommendation
- Scoring formula based on recency, wear count, and rotation fairness
- No AI, no ML, no external services
- Reproducible, deterministic output

### Daily Outfit Recommendation

- Automated daily recommendation via Vercel Cron
- Delivered as Telegram message
- User can accept (mark as worn) or request alternative

### Wear History Tracking

- Mark outfit as worn
- Track wear date, items worn, combination used
- Maintain complete history per user

### Outfit Rotation Tracking

- Track rotation fairness across all items
- Identify over-worn and under-worn items
- Rotation metrics in statistics

### Telegram Notifications

- Daily recommendation notification
- Configurable notification time

### Statistics Dashboard

- Total wardrobe size
- Items by category
- Items by color
- Most worn items
- Least worn items
- Total combinations generated
- Recommendation history
- Rotation fairness score

### Recommendation History

- Log of all recommendations sent
- Whether recommendation was accepted/worn
- Historical recommendation patterns

---

## Out of Scope

The following features are **intentionally and permanently excluded from Phase 1**:

| Feature | Reason |
|---|---|
| Web Application | Telegram-only architecture |
| Mobile Application | Telegram-only architecture |
| Artificial Intelligence | Deterministic engine only |
| Machine Learning | Deterministic engine only |
| LLM Integration (OpenAI, Gemini) | Deterministic engine only |
| Photo Upload | No image processing |
| Image Recognition | No image processing |
| Fashion Trend Analysis | No external data sources |
| Shopping Recommendations | Out of MVP scope |
| Weather Integration | Out of MVP scope |
| Email Notifications | Telegram handles all notifications |
| Travel Planner | Out of MVP scope |
| Voice Commands | Out of MVP scope |
| Web Dashboard | Telegram-only architecture |
| Laundry Tracking | Phase 2 feature |

---

# 7. Stakeholders

## Product Owner

Responsible for product vision, feature prioritization, and acceptance criteria.

## End Users

Individuals who want daily wardrobe recommendations delivered through Telegram.

## Development Team

Responsible for implementation, testing, and deployment.

---

# 8. User Personas

## Persona 1: Office Professional

**Profile:** Working professional with a moderate wardrobe (15–30 items).

**Needs:**
- Quick daily outfit recommendation before leaving for work
- Avoid repeating outfits within the same week
- Track what was worn on which day

**Pain Points:**
- Limited morning decision time
- Repeats the same 3–4 combinations despite owning more clothes
- Cannot remember what was worn earlier in the week

---

## Persona 2: College Student

**Profile:** Student with a smaller wardrobe (8–15 items).

**Needs:**
- Maximize variety from limited clothing
- Simple outfit rotation

**Pain Points:**
- Forgets available combinations
- Defaults to the same outfits

---

## Persona 3: Minimalist

**Profile:** Person who intentionally owns few items (5–10 items).

**Needs:**
- Maximize utilization of every item
- Ensure even rotation across all items

**Pain Points:**
- Wants data on how evenly clothes are being used
- Wants to identify items that are rarely worn (candidates for removal)

---

# 9. Functional Requirements

## FR-001: User Registration

**Description:** User registers by sending /start to the Telegram bot.

**Inputs:**
- Telegram ID (auto-captured)
- Telegram Username (auto-captured)
- First Name (auto-captured from Telegram profile)

**Process:**
1. Check if Telegram ID already exists in database.
2. If exists, display welcome-back message and main menu.
3. If new, create user profile with defaults.
4. Send registration confirmation with onboarding instructions.

**Outputs:**
- User profile created in database
- Confirmation message displayed
- Main menu presented

**Acceptance Criteria:**
- Profile stored with correct Telegram ID
- Duplicate registration handled gracefully
- Confirmation message displayed within 2 seconds

---

## FR-002: Profile Management

**Description:** User can view and update profile settings.

**Viewable Fields:**
- Name
- Telegram Username
- Notification Time
- Timezone
- Registration Date
- Wardrobe Item Count

**Editable Fields:**
- Display Name
- Notification Time (HH:mm format)
- Timezone
- Telegram Notifications (enabled/disabled)

**Acceptance Criteria:**
- Updated information persisted immediately
- Validation errors shown with clear messages
- Profile view displays accurate current data

---

## FR-003: Add Clothing Item

**Description:** User adds clothing items to their wardrobe.

**Supported Category Groups:**

| Group | Categories |
|---|---|
| Upper Wear | Shirt, T-Shirt, Polo |
| Lower Wear | Jeans, Trouser, Chino, Shorts |
| Footwear | Shoes |

**Supported Colors:**

White, Black, Navy, Grey, Cream, Beige, Khaki, Olive, Sage Green, Burgundy, Maroon, Light Blue, Sky Blue, Charcoal, Brown, Tan, Coral, Lavender, Teal, Mustard

**Required Fields:**
- Item Name (2–100 characters)
- Category (from predefined list)
- Color (from predefined palette)

**Optional Fields:**
- Brand (0–100 characters)
- Notes (0–500 characters)

**Post-Add Trigger:**
- Regenerate outfit combinations for this user.

**Acceptance Criteria:**
- Item visible in wardrobe inventory after creation
- Combinations regenerated after item addition
- Validation errors displayed for invalid inputs

---

## FR-004: Edit Clothing Item

**Description:** User can modify clothing item details.

**Editable Fields:**
- Name
- Color
- Brand
- Notes

**Restricted Fields (not editable):**
- Category (requires delete + re-add)
- User ID
- Created Date

**Post-Edit Trigger:**
- Regenerate outfit combinations if color changed.

**Acceptance Criteria:**
- Changes reflected immediately in wardrobe view
- Combinations regenerated when color changes
- Edit confirmation displayed

---

## FR-005: Delete Clothing Item

**Description:** User can permanently remove clothing items.

**Process:**
1. User selects item to delete.
2. System displays confirmation prompt with item details.
3. User confirms deletion.
4. Item removed from database.
5. Combinations involving this item are removed.
6. Wear history records are preserved (item marked as deleted).

**Acceptance Criteria:**
- Item removed permanently after confirmation
- Combinations regenerated
- Wear history preserved
- Deletion cannot be undone

---

## FR-006: View Wardrobe

**Description:** User can view their complete wardrobe inventory.

**View Modes:**
- All Items (grouped by category)
- By Category (filter to specific category)
- By Color (filter to specific color)

**Display Format:**
- Category header with item count
- Item name + color for each item
- Wear count per item

**Acceptance Criteria:**
- Correct inventory displayed
- Category grouping is accurate
- Empty wardrobe shows helpful message

---

## FR-007: Combination Generation Engine

**Description:** System automatically generates all valid outfit combinations from the user's wardrobe.

**Combination Rules:**
- Each combination consists of one Upper Wear item + one Lower Wear item.
- Combinations are generated as a Cartesian product of Upper Wear × Lower Wear.
- Each combination is scored for color compatibility.

**Example:**

Given wardrobe:
- Shirts: White, Navy, Grey, Cream, Sage Green
- Pants: Black, Grey, Khaki

Generated combinations:
- White + Black
- White + Grey
- White + Khaki
- Navy + Black
- Navy + Grey
- Navy + Khaki
- Grey + Black
- Grey + Grey (flagged: same-color pairing)
- Grey + Khaki
- Cream + Black
- Cream + Grey
- Cream + Khaki
- Sage Green + Black
- Sage Green + Grey
- Sage Green + Khaki

Total: 15 combinations

**Stored Per Combination:**
- Combination ID
- User ID
- Upper Item ID
- Lower Item ID
- Color Compatibility Score
- Wear Count
- Last Worn Date
- Recommendation Score
- Is Active (boolean)
- Created Date

**Regeneration Triggers:**
- Item added
- Item deleted
- Item color changed

**Acceptance Criteria:**
- All valid combinations generated
- Combinations stored in database
- Regeneration occurs on wardrobe changes
- Same-color pairings flagged but not excluded

---

## FR-008: Recommendation Engine (Deterministic)

**Description:** System selects the best outfit combination to recommend using a deterministic scoring formula.

**Scoring Formula:**

```
Score = (DaysSinceLastWorn × 2) + UnusedBonus − RecentWearPenalty + ColorCompatibilityBonus + RotationFairnessBonus
```

**Scoring Components:**

| Component | Calculation | Weight |
|---|---|---|
| Days Since Last Worn | Number of days since combination was last worn. If never worn, use 30. | ×2 |
| Unused Bonus | If combination has never been worn, add +15 | +15 |
| Recent Wear Penalty | If worn in last 3 days, subtract −50. If worn in last 7 days, subtract −20. | −50 / −20 |
| Color Compatibility Bonus | Based on color compatibility matrix score (0–10) | +0 to +10 |
| Rotation Fairness Bonus | If both items are in the bottom 50% of wear count, add +10 | +10 |

**Selection Process:**
1. Load all active combinations for user.
2. Calculate score for each combination.
3. Sort by score descending.
4. Select top-scoring combination.
5. If tie, select randomly among tied combinations.

**Constraints:**
- Must not recommend yesterday's exact combination.
- Must not recommend same combination twice in 3 days.

**Acceptance Criteria:**
- Recommendation generated deterministically
- Score calculation is reproducible
- Yesterday's combination excluded
- Highest-scoring combination selected

---

## FR-009: Daily Recommendation Delivery

**Description:** System sends a daily outfit recommendation to each active user.

**Trigger:** Vercel Cron job

**Default Time:** 08:00 AM (user-configurable)

**Channel:** Telegram message only

**Message Format:**
```
☀ Good Morning, {Name}!

Today's Outfit Recommendation:

👔 Top: {Item Name} ({Color})
👖 Bottom: {Item Name} ({Color})

Score: {Score}
Last Worn: {Date or "Never"}

[✅ Wore It] [🔄 Another One]
```

**Actions:**
- "Wore It" → marks combination as worn, updates history
- "Another One" → generates next-best recommendation

**Acceptance Criteria:**
- Notification delivered at configured time
- Correct recommendation displayed
- Action buttons functional
- Alternative recommendation available on request

---

## FR-010: Mark Outfit As Worn

**Description:** User confirms that they wore the recommended (or any) outfit.

**System Updates:**
- Combination wear count +1
- Upper item wear count +1
- Lower item wear count +1
- Combination last worn date updated
- Wear history record created

**Stored Data:**
- User ID
- Combination ID
- Upper Item ID
- Lower Item ID
- Wear Date
- Source (recommendation / manual)

**Acceptance Criteria:**
- Wear count incremented correctly for all entities
- History record created with correct date
- Confirmation message displayed

---

## FR-011: Wear History

**Description:** User can view their outfit wear history.

**Display:**
- Chronological list (most recent first)
- Date + outfit combination per entry
- Paginated (10 entries per page)

**Filters:**
- Last 7 days
- Last 30 days
- By specific item

**Acceptance Criteria:**
- Accurate historical data displayed
- Pagination works correctly
- Filters return correct results

---

## FR-012: Wardrobe Statistics

**Description:** System generates wardrobe usage statistics.

**Statistics:**
- Total clothing items
- Items by category (with counts)
- Items by color (with counts)
- Total combinations generated
- Most worn items (top 5)
- Least worn items (bottom 5)
- Most worn combinations (top 5)
- Least worn combinations (bottom 5)
- Average wear count per item
- Rotation fairness score (standard deviation of wear counts)
- Days since last wardrobe update
- Total outfits worn

**Acceptance Criteria:**
- All statistics calculated correctly
- Empty wardrobe handled gracefully
- Statistics reflect current data

---

## FR-013: Recommendation History

**Description:** User can view history of all recommendations received.

**Display:**
- Date + recommended combination
- Whether it was worn (accepted) or skipped
- Score at time of recommendation

**Acceptance Criteria:**
- Complete recommendation history displayed
- Acceptance status accurate
- Chronological ordering

---

# 10. Business Rules

## BR-001
Each clothing item belongs to exactly one category.

## BR-002
Deleted items cannot be restored. Deletion is permanent.

## BR-003
Recommendation must not repeat yesterday's exact combination.

## BR-004
Recommendation must not repeat any combination worn in the last 3 days.

## BR-005
Wear count increases only when user explicitly confirms outfit usage.

## BR-006
Combinations are automatically regenerated when wardrobe items are added, deleted, or have their color changed.

## BR-007
Users with fewer than 1 Upper Wear item and 1 Lower Wear item cannot receive recommendations.

## BR-008
Inactive users (notification disabled) do not receive daily recommendations but can request manual recommendations.

## BR-009
Wear history is preserved even after item deletion. Deleted items are shown as "(deleted)" in history.

## BR-010
Maximum wardrobe size: 100 items per user (free tier constraint).

## BR-011
Colors must be selected from the predefined palette. Custom colors are not supported in Phase 1.

## BR-012
Footwear is tracked in wardrobe but not included in combination generation in Phase 1.

---

# 11. User Flows

## New User Journey

```
1. User discovers bot (link / search)
2. User sends /start
3. System checks Telegram ID → not found
4. System creates profile with Telegram defaults
5. System sends welcome message + onboarding guide
6. User adds first wardrobe items via /wardrobe → Add Item
7. System generates combinations after each addition
8. User receives first daily recommendation next morning
9. User taps "Wore It" or "Another One"
10. System tracks wear history
```

## Returning User Journey

```
1. User receives daily Telegram notification
2. User views recommendation
3. User taps "Wore It" → wear history updated
4. OR User taps "Another One" → alternative shown
5. User optionally checks /stats for usage insights
6. User optionally manages wardrobe via /wardrobe
```

## Wardrobe Management Journey

```
1. User sends /wardrobe
2. System displays wardrobe menu (View, Add, Edit, Delete)
3. User selects action
4. System guides through conversational flow
5. System confirms action
6. System regenerates combinations if needed
7. User returns to wardrobe menu
```

---

# 12. Data Requirements

## User Collection

| Field | Type | Required |
|---|---|---|
| _id | ObjectId | Auto |
| telegramId | String | Yes |
| telegramUsername | String | No |
| name | String | Yes |
| notificationTime | String (HH:mm) | Yes (default: "08:00") |
| timezone | String | Yes (default: "Asia/Kolkata") |
| notificationEnabled | Boolean | Yes (default: true) |
| isActive | Boolean | Yes (default: true) |
| createdAt | Date | Auto |
| updatedAt | Date | Auto |

## Wardrobe Items Collection

| Field | Type | Required |
|---|---|---|
| _id | ObjectId | Auto |
| userId | ObjectId | Yes |
| name | String | Yes |
| category | String (enum) | Yes |
| categoryGroup | String (enum) | Yes |
| color | String (enum) | Yes |
| brand | String | No |
| notes | String | No |
| wearCount | Number | Yes (default: 0) |
| lastWornDate | Date | No |
| isActive | Boolean | Yes (default: true) |
| createdAt | Date | Auto |
| updatedAt | Date | Auto |

## Combinations Collection

| Field | Type | Required |
|---|---|---|
| _id | ObjectId | Auto |
| userId | ObjectId | Yes |
| upperItemId | ObjectId | Yes |
| lowerItemId | ObjectId | Yes |
| upperColor | String | Yes |
| lowerColor | String | Yes |
| colorCompatibilityScore | Number (0–10) | Yes |
| wearCount | Number | Yes (default: 0) |
| lastWornDate | Date | No |
| isActive | Boolean | Yes (default: true) |
| createdAt | Date | Auto |
| updatedAt | Date | Auto |

## Wear History Collection

| Field | Type | Required |
|---|---|---|
| _id | ObjectId | Auto |
| userId | ObjectId | Yes |
| combinationId | ObjectId | Yes |
| upperItemId | ObjectId | Yes |
| lowerItemId | ObjectId | Yes |
| wearDate | Date | Yes |
| source | String (enum: recommendation, manual) | Yes |
| createdAt | Date | Auto |

## Recommendation History Collection

| Field | Type | Required |
|---|---|---|
| _id | ObjectId | Auto |
| userId | ObjectId | Yes |
| combinationId | ObjectId | Yes |
| score | Number | Yes |
| wasWorn | Boolean | Yes (default: false) |
| recommendedAt | Date | Yes |
| wornAt | Date | No |

---

# 13. Non-Functional Requirements

## Performance

| Metric | Target |
|---|---|
| Bot command response | < 2 seconds |
| Recommendation generation | < 3 seconds |
| Combination regeneration (50 items) | < 5 seconds |
| Daily notification batch (100 users) | < 5 minutes |

## Availability

- Minimum 99% uptime target (dependent on Vercel and MongoDB Atlas SLAs).

## Reliability

- Daily cron job must execute consistently.
- Failed notifications must be logged (no retry in Phase 1).
- Database writes must be atomic where possible.

## Scalability

- Support minimum 500 users in Phase 1 (free tier constraint).
- Maximum 100 wardrobe items per user.
- Maximum 2,500 combinations per user (50 upper × 50 lower).

## Security

- Environment variables for all secrets (bot token, MongoDB URI).
- Input validation on all user inputs.
- User data isolation (user can only access own data).
- Telegram webhook secret for request verification.
- No sensitive data in logs.

## Maintainability

- Modular architecture with clear separation of concerns.
- TypeScript for type safety.
- Consistent error handling patterns.
- Structured logging.

---

# 14. Color Compatibility Matrix

The color compatibility engine uses a predefined matrix to score outfit pairings.

## Scoring Scale

| Score | Meaning |
|---|---|
| 10 | Excellent match |
| 8 | Good match |
| 6 | Acceptable match |
| 4 | Questionable match |
| 2 | Poor match |

## Example Pairings

| Upper Color | Lower Color | Score |
|---|---|---|
| White | Black | 10 |
| White | Grey | 10 |
| White | Khaki | 10 |
| White | Navy | 10 |
| Navy | Grey | 9 |
| Navy | Khaki | 9 |
| Navy | Black | 8 |
| Grey | Black | 9 |
| Grey | Khaki | 8 |
| Grey | Grey | 4 |
| Cream | Black | 9 |
| Cream | Khaki | 7 |
| Sage Green | Black | 8 |
| Sage Green | Khaki | 8 |
| Sage Green | Grey | 7 |
| Burgundy | Black | 9 |
| Burgundy | Grey | 8 |
| Burgundy | Khaki | 7 |

The complete matrix will be maintained as a configuration file. Unmatched pairings default to a score of 6.

---

# 15. Reporting Requirements

Users shall access the following reports via the /stats command:

| Report | Description |
|---|---|
| Wardrobe Summary | Total items, items by category, items by color |
| Top Worn Items | 5 most-worn items with wear counts |
| Least Worn Items | 5 least-worn items with wear counts |
| Top Combinations | 5 most-worn combinations |
| Rotation Score | Standard deviation of wear counts (lower = more even) |
| Usage Timeline | Wear events over last 30 days |
| Recommendation Stats | Total recommendations, acceptance rate |

---

# 16. MVP Success Criteria

The MVP shall be considered successful when:

1. User can register via /start without errors.
2. User can add, edit, view, and delete wardrobe items.
3. System generates valid outfit combinations automatically.
4. System delivers daily outfit recommendations via Telegram.
5. Recommendation scoring is deterministic and avoids recent repeats.
6. User can mark outfits as worn and view wear history.
7. User can view wardrobe statistics and recommendation history.
8. System operates on Vercel Free Tier + MongoDB Atlas Free Tier with zero cost.
9. Bot response time is under 3 seconds for all operations.
10. System handles edge cases gracefully (empty wardrobe, single category, etc.).

---

# 17. Technical Constraints

| Constraint | Value |
|---|---|
| Hosting | Vercel Free Tier |
| Database | MongoDB Atlas Free Tier (512 MB) |
| Bot Platform | Telegram Bot API |
| Language | TypeScript |
| Runtime | Node.js |
| Scheduler | Vercel Cron (1 per day on free tier) |
| Budget | Zero operational cost |
| AI/ML | None. Explicitly excluded. |
| Email Service | None. Telegram only. |

---

# 18. Future Phases

## Phase 2

- Laundry tracking (mark items as "in laundry", exclude from recommendations)
- Occasion-based outfit tagging (casual, formal, semi-formal)
- Seasonal wardrobe management
- Email notifications via Resend (optional)

## Phase 3

- Footwear inclusion in combination engine
- Accessory tracking
- Multi-outfit-per-day support
- Wardrobe sharing between users

## Phase 4

- Advanced analytics and trends
- Wardrobe cost tracking
- Item lifecycle management (purchase date, retirement date)

---

# 19. MVP Deliverables

| Deliverable | Description |
|---|---|
| Telegram Bot | Fully functional bot with all Phase 1 commands |
| User Registration | Automatic registration via /start |
| Wardrobe CRUD | Add, edit, delete, view clothing items |
| Combination Engine | Automatic generation of all valid outfit combinations |
| Color Compatibility Matrix | Predefined color scoring for combination quality |
| Recommendation Engine | Deterministic scoring and selection algorithm |
| Daily Notification | Vercel Cron-triggered daily recommendation via Telegram |
| Wear Tracking | Mark as worn, history tracking, rotation metrics |
| Statistics Dashboard | Usage statistics, rotation scores, recommendation history |
| MongoDB Integration | All data persisted in MongoDB Atlas Free Tier |
| Vercel Deployment | Serverless deployment on Vercel Free Tier |

---

End of Business Requirements Document.
