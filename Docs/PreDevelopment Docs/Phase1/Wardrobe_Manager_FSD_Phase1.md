# Wardrobe Manager Bot
# Functional Specification Document (FSD)
Version: 3.0
Phase: MVP / Phase 1

---

# 1. Introduction

## 1.1 Purpose

This Functional Specification Document defines the **complete functional behavior** of the Wardrobe Manager Telegram Bot. Every user flow, Telegram menu, command, callback action, validation rule, database operation, error handling scenario, state transition, and edge case is documented here.

This document serves as the **implementation blueprint** — detailed enough for a development team or AI coding agent to build the entire project without additional clarification.

---

## 1.2 Scope

**Phase 1 MVP includes:**

- User Registration
- Profile Management
- Wardrobe CRUD (Add, Edit, Delete, View)
- Category Management
- Color Management
- Combination Generation Engine
- Color Compatibility Matrix
- Deterministic Recommendation Engine
- Daily Outfit Recommendation
- Wear History Tracking
- Recommendation History
- Statistics Dashboard
- Outfit Rotation Tracking
- Telegram Notifications

**Explicitly Excluded:**

- AI / ML / LLM
- Photo Uploads / Image Recognition
- Weather Integration
- Shopping Features
- Email Notifications
- Web Dashboard
- Mobile Application
- Laundry Tracking

---

## 1.3 Architecture Summary

| Component | Technology |
|---|---|
| Interface | Telegram Bot (exclusive) |
| Backend | Node.js + TypeScript |
| Hosting | Vercel Free Tier (serverless) |
| Database | MongoDB Atlas Free Tier |
| Scheduler | Vercel Cron |
| AI/ML | None |
| Email | None |

---

# 2. User Roles

## 2.1 Standard User

All Telegram users who interact with the bot.

**Permissions:**

- Register / manage own profile
- Manage own wardrobe (add, edit, delete, view)
- Receive recommendations
- Mark outfits as worn
- View own statistics and history
- Configure notification preferences

**Restrictions:**

- Cannot access other users' data
- Cannot exceed 100 wardrobe items
- Cannot bypass category/color predefined lists

---

## 2.2 System Administrator

No admin role exists in the bot interface in Phase 1. Administration is performed via:

- MongoDB Atlas UI (data inspection)
- Vercel Dashboard (logs, deployment, cron monitoring)

---

# 3. Complete Telegram Command Specification

## 3.1 /start

**Purpose:** Register new users or welcome returning users.

**Trigger:** User sends `/start` to the bot.

**Flow — New User:**

```
User sends /start
      │
      ▼
Bot extracts:
  - telegram_id
  - username
  - first_name
      │
      ▼
DB: Find user by telegramId
      │
      ├── NOT FOUND ──▶ Create user profile
      │                       │
      │                       ▼
      │                 Send welcome message:
      │                 ┌─────────────────────────────────┐
      │                 │ 👋 Welcome to Wardrobe Manager! │
      │                 │                                 │
      │                 │ I'm your personal wardrobe      │
      │                 │ assistant. I'll help you:        │
      │                 │                                 │
      │                 │ 👔 Organize your clothes         │
      │                 │ 🔄 Rotate outfits fairly         │
      │                 │ ⭐ Get daily recommendations     │
      │                 │ 📊 Track what you wear           │
      │                 │                                 │
      │                 │ Let's start by adding your       │
      │                 │ clothes! Tap the button below.   │
      │                 │                                 │
      │                 │ [➕ Add First Item] [📋 Menu]    │
      │                 └─────────────────────────────────┘
      │
      └── FOUND ──▶ Send welcome-back message:
                        ┌─────────────────────────────────┐
                        │ 👋 Welcome back, {name}!        │
                        │                                 │
                        │ 📦 {itemCount} items             │
                        │ 🔗 {comboCount} combinations     │
                        │ 👔 {totalWorn} outfits worn      │
                        │                                 │
                        │ [📋 Main Menu]                   │
                        └─────────────────────────────────┘
```

**Database Operation:**

```
// New user creation
db.users.insertOne({
  telegramId: update.from.id.toString(),
  telegramUsername: update.from.username || "",
  name: update.from.first_name || "User",
  notificationTime: "08:00",
  timezone: "Asia/Kolkata",
  notificationEnabled: true,
  isActive: true,
  itemCount: 0,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

---

## 3.2 /help

**Purpose:** Display all available commands and bot capabilities.

**Response:**

```
📖 Wardrobe Manager — Help

Commands:
──────────────
/start — Register or restart
/menu — Main menu
/wardrobe — Manage your wardrobe
/recommend — Get outfit recommendation
/stats — View statistics
/history — View wear history
/profile — View your profile
/settings — Change preferences
/help — This help message

Tips:
──────
• Add at least 1 top and 1 bottom to get recommendations
• Tap "✅ Wore It" to track your outfits
• Check /stats to see your rotation score
```

---

## 3.3 /menu

**Purpose:** Display the main navigation menu.

**Response:**

```
📋 Main Menu

What would you like to do?

[👔 My Wardrobe]    [➕ Add Item]
[⭐ Recommend]      [📝 Mark Worn]
[📊 Statistics]     [📜 History]
[👤 Profile]        [⚙ Settings]
[❓ Help]
```

**Callback Mappings:**

| Button | Callback Data |
|---|---|
| 👔 My Wardrobe | `menu_wardrobe` |
| ➕ Add Item | `wardrobe_add` |
| ⭐ Recommend | `menu_recommend` |
| 📝 Mark Worn | `wardrobe_mark_worn` |
| 📊 Statistics | `menu_stats` |
| 📜 History | `menu_history` |
| 👤 Profile | `menu_profile` |
| ⚙ Settings | `menu_settings` |
| ❓ Help | `menu_help` |

---

## 3.4 /wardrobe

**Purpose:** Open wardrobe management menu.

**Response:**

```
👔 Wardrobe Management

You have {itemCount} items in your wardrobe.
{comboCount} outfit combinations available.

[📋 View All]       [📂 By Category]
[🎨 By Color]       [➕ Add Item]
[✏ Edit Item]      [🗑 Delete Item]
[🔙 Main Menu]
```

---

## 3.5 /recommend

**Purpose:** Generate an instant outfit recommendation.

**Pre-conditions:**
- User must have at least 1 upper wear and 1 lower wear item.

**Response (success):**

```
⭐ Outfit Recommendation

👔 Top: {upperItemName} ({upperColor})
👖 Bottom: {lowerItemName} ({lowerColor})

📊 Score: {score}
🎨 Color Match: {colorCompatibilityScore}/10
📅 Last Worn: {lastWornDate or "Never"}
👔 Top worn {upperWearCount}× | 👖 Bottom worn {lowerWearCount}×

[✅ Wore It]  [🔄 Another One]  [🔙 Menu]
```

**Response (no items):**

```
⚠ Cannot generate recommendation.

You need at least:
• 1 top item (Shirt, T-Shirt, or Polo)
• 1 bottom item (Jeans, Trouser, Chino, or Shorts)

Currently you have:
• Tops: {upperCount}
• Bottoms: {lowerCount}

[➕ Add Item]  [🔙 Menu]
```

---

## 3.6 /stats

**Purpose:** Display wardrobe statistics dashboard.

**Response:**

```
📊 Wardrobe Statistics
──────────────────

📦 Total Items: {totalItems}
   👔 Tops: {upperCount} | 👖 Bottoms: {lowerCount} | 👟 Shoes: {shoeCount}

🔗 Total Combinations: {comboCount}
👔 Total Outfits Worn: {totalWorn}
📈 Avg Wear per Item: {avgWear}
⚖ Rotation Score: {rotationScore} ({rotationLabel})

[🏆 Top Worn Items]    [📉 Least Worn]
[🔗 Top Combinations]  [📈 Reco Stats]
[🔙 Main Menu]
```

**Rotation Score Labels:**

| Score (Std Dev) | Label |
|---|---|
| 0.0 – 1.0 | Excellent |
| 1.1 – 2.0 | Good |
| 2.1 – 3.0 | Fair |
| 3.1+ | Poor (some items are neglected) |

---

## 3.7 /history

**Purpose:** Display wear history.

**Response (page 1):**

```
📜 Wear History
──────────────

📅 {date1}
👔 {upperName} ({upperColor})
👖 {lowerName} ({lowerColor})
Source: {recommendation|manual}

📅 {date2}
👔 {upperName} ({upperColor})
👖 {lowerName} ({lowerColor})
Source: {recommendation|manual}

... (up to 10 entries per page)

Page {current}/{total}

[⬅ Prev]  [Next ➡]
[📅 Last 7 Days]  [📅 Last 30 Days]
[🔙 Main Menu]
```

---

## 3.8 /profile

**Purpose:** Display user profile information.

**Response:**

```
👤 Your Profile
──────────────

📛 Name: {name}
🆔 Username: @{telegramUsername}
📦 Wardrobe: {itemCount} items
🔗 Combinations: {comboCount}
🔔 Notifications: {enabled/disabled}
⏰ Notification Time: {notificationTime}
🌍 Timezone: {timezone}
📅 Member Since: {createdAt}

[✏ Edit Name]  [⚙ Settings]
[🔙 Main Menu]
```

---

## 3.9 /settings

**Purpose:** Manage bot preferences.

**Response:**

```
⚙ Settings
──────────

🔔 Notifications: {ON/OFF}
⏰ Time: {notificationTime}
🌍 Timezone: {timezone}

[🔔 Toggle Notifications]
[⏰ Change Time]
[🌍 Change Timezone]
[🔙 Main Menu]
```

---

# 4. Wardrobe Module — Detailed Specification

## 4.1 Categories

### Category Groups

| Group | Enum Value | Categories |
|---|---|---|
| Upper Wear | `UPPER_WEAR` | Shirt, T-Shirt, Polo |
| Lower Wear | `LOWER_WEAR` | Jeans, Trouser, Chino, Shorts |
| Footwear | `FOOTWEAR` | Shoes |

### Category Display

| Category | Emoji | Group |
|---|---|---|
| Shirt | 👔 | UPPER_WEAR |
| T-Shirt | 👕 | UPPER_WEAR |
| Polo | 🎽 | UPPER_WEAR |
| Jeans | 👖 | LOWER_WEAR |
| Trouser | 👖 | LOWER_WEAR |
| Chino | 👖 | LOWER_WEAR |
| Shorts | 🩳 | LOWER_WEAR |
| Shoes | 👟 | FOOTWEAR |

### Category-to-Group Mapping (Config)

```typescript
const CATEGORY_MAP = {
  "Shirt":   { group: "UPPER_WEAR", emoji: "👔" },
  "T-Shirt": { group: "UPPER_WEAR", emoji: "👕" },
  "Polo":    { group: "UPPER_WEAR", emoji: "🎽" },
  "Jeans":   { group: "LOWER_WEAR", emoji: "👖" },
  "Trouser": { group: "LOWER_WEAR", emoji: "👖" },
  "Chino":   { group: "LOWER_WEAR", emoji: "👖" },
  "Shorts":  { group: "LOWER_WEAR", emoji: "🩳" },
  "Shoes":   { group: "FOOTWEAR",   emoji: "👟" }
};
```

---

## 4.2 Colors

### Predefined Color Palette

| Color | Hex Reference |
|---|---|
| White | #FFFFFF |
| Black | #000000 |
| Navy | #000080 |
| Grey | #808080 |
| Charcoal | #36454F |
| Cream | #FFFDD0 |
| Beige | #F5F5DC |
| Khaki | #C3B091 |
| Brown | #8B4513 |
| Tan | #D2B48C |
| Olive | #808000 |
| Sage Green | #B2AC88 |
| Light Blue | #ADD8E6 |
| Sky Blue | #87CEEB |
| Burgundy | #800020 |
| Maroon | #800000 |
| Coral | #FF7F50 |
| Lavender | #E6E6FA |
| Teal | #008080 |
| Mustard | #FFDB58 |

### Color Keyboard Layout

```
Row 1: [White] [Black] [Navy] [Grey]
Row 2: [Charcoal] [Cream] [Beige] [Khaki]
Row 3: [Brown] [Tan] [Olive] [Sage Green]
Row 4: [Light Blue] [Sky Blue] [Burgundy] [Maroon]
Row 5: [Coral] [Lavender] [Teal] [Mustard]
Row 6: [❌ Cancel]
```

---

## 4.3 Add Item — Complete Flow

### Step 1: Initiate

**Trigger:** User taps `[➕ Add Item]` or callback `wardrobe_add`

**Action:**
1. Check user's current item count.
2. If itemCount >= 100, send error: "Wardrobe limit reached (100 items)."
3. Set user state to `ADDING_ITEM`, step `CATEGORY`.
4. Display category selection keyboard.

**Bot Response:**

```
➕ Add New Item

Select a category:

[👔 Shirt]    [👕 T-Shirt]   [🎽 Polo]
[👖 Jeans]    [👖 Trouser]   [👖 Chino]
[🩳 Shorts]   [👟 Shoes]
[❌ Cancel]
```

---

### Step 2: Select Category

**Trigger:** User taps a category button (callback: `cat_{category}`)

**Action:**
1. Store selected category in state.
2. Update step to `NAME`.
3. Prompt for item name.

**Bot Response:**

```
Category: {selectedCategory} ✅

Enter the item name:
(Example: "Oxford White", "Slim Fit Navy")
```

---

### Step 3: Enter Name

**Trigger:** User sends a text message.

**Validation:**

| Rule | Constraint | Error Message |
|---|---|---|
| Min Length | 2 characters | "Name must be at least 2 characters." |
| Max Length | 100 characters | "Name must be under 100 characters." |
| Allowed Characters | Letters, numbers, spaces, hyphens | "Name can only contain letters, numbers, spaces, and hyphens." |
| Duplicate Check | No duplicate name within same user + category | "You already have a {category} named '{name}'." |

**Action (valid):**
1. Store name in state.
2. Update step to `COLOR`.
3. Display color selection keyboard.

**Bot Response:**

```
Category: {category} ✅
Name: {name} ✅

Select the color:

[White] [Black] [Navy] [Grey]
[Charcoal] [Cream] [Beige] [Khaki]
[Brown] [Tan] [Olive] [Sage Green]
[Light Blue] [Sky Blue] [Burgundy] [Maroon]
[Coral] [Lavender] [Teal] [Mustard]
[❌ Cancel]
```

---

### Step 4: Select Color

**Trigger:** User taps a color button (callback: `color_{color}`)

**Action:**
1. Store selected color in state.
2. Update step to `CONFIRM`.
3. Display confirmation.

**Bot Response:**

```
📋 Confirm New Item

Category: {category}
Name: {name}
Color: {color}

[✅ Save]  [❌ Cancel]
```

---

### Step 5: Confirm Save

**Trigger:** User taps `[✅ Save]` (callback: `confirm_save`)

**Database Operation:**

```
// Insert wardrobe item
db.wardrobe_items.insertOne({
  userId: user._id,
  name: state.partialItem.name,
  category: state.partialItem.category,
  categoryGroup: CATEGORY_MAP[state.partialItem.category].group,
  color: state.partialItem.color,
  brand: "",
  notes: "",
  wearCount: 0,
  lastWornDate: null,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Update user item count
db.users.updateOne(
  { _id: user._id },
  { $inc: { itemCount: 1 }, $set: { updatedAt: new Date() } }
)

// Trigger combination regeneration
combinationService.regenerate(userId)
```

**Action:**
1. Save item to database.
2. Increment user itemCount.
3. Regenerate combinations for user.
4. Reset user state to IDLE.
5. Send success message.

**Bot Response:**

```
✅ Item Added!

{emoji} {name} ({color}) added to your wardrobe.

{newComboCount} new combinations generated.
Total combinations: {totalComboCount}

[➕ Add Another]  [📋 View Wardrobe]  [🔙 Menu]
```

---

### Cancel at Any Step

**Trigger:** User taps `[❌ Cancel]` (callback: `cancel`)

**Action:**
1. Reset user state to IDLE.
2. Clear partial data.
3. Return to wardrobe menu.

**Bot Response:**

```
❌ Cancelled.

[👔 Wardrobe Menu]  [📋 Main Menu]
```

---

## 4.4 View Wardrobe — Complete Flow

### View All Items

**Trigger:** Callback `wardrobe_view`

**Database Operation:**

```
db.wardrobe_items.find({ userId: user._id, isActive: true })
  .sort({ categoryGroup: 1, category: 1, name: 1 })
```

**Display Format:**

```
👔 My Wardrobe ({totalCount} items)
──────────────────

👔 Shirts ({shirtCount})
  • {name} — {color} (worn {wearCount}×)
  • {name} — {color} (worn {wearCount}×)

👕 T-Shirts ({tshirtCount})
  • {name} — {color} (worn {wearCount}×)

👖 Trousers ({trouserCount})
  • {name} — {color} (worn {wearCount}×)

👖 Jeans ({jeansCount})
  • {name} — {color} (worn {wearCount}×)

👟 Shoes ({shoeCount})
  • {name} — {color} (worn {wearCount}×)

🔗 {comboCount} combinations available

[📂 By Category]  [🎨 By Color]
[🔙 Wardrobe Menu]
```

**Empty Wardrobe Response:**

```
📦 Your wardrobe is empty!

Start by adding your clothes.
You'll need at least 1 top and 1 bottom
to get outfit recommendations.

[➕ Add First Item]  [🔙 Menu]
```

---

### View By Category

**Trigger:** Callback `wardrobe_view_category`

**Response:**

```
📂 View by Category

Select a category:

[👔 Shirts ({count})]
[👕 T-Shirts ({count})]
[🎽 Polos ({count})]
[👖 Jeans ({count})]
[👖 Trousers ({count})]
[👖 Chinos ({count})]
[🩳 Shorts ({count})]
[👟 Shoes ({count})]
[🔙 Back]
```

User taps a category → shows items in that category only.

---

### View By Color

**Trigger:** Callback `wardrobe_view_color`

**Response:**

```
🎨 View by Color

Select a color:

[White ({count})]  [Black ({count})]
[Navy ({count})]   [Grey ({count})]
... (only colors that exist in wardrobe)
[🔙 Back]
```

User taps a color → shows items in that color only.

---

## 4.5 Edit Item — Complete Flow

### Step 1: Select Item to Edit

**Trigger:** Callback `wardrobe_edit`

**Response:**

```
✏ Edit Item

Select the item to edit:

[{emoji} {name} ({color})]
[{emoji} {name} ({color})]
[{emoji} {name} ({color})]
... (all items, max 20 per page)
[❌ Cancel]
```

---

### Step 2: Select Field to Edit

**Trigger:** User taps an item (callback: `edit_item_{id}`)

**Response:**

```
✏ Editing: {name} ({color})

What would you like to change?

[📝 Name]  [🎨 Color]
[🏷 Brand]  [📋 Notes]
[❌ Cancel]
```

---

### Step 3: Edit Field

#### Edit Name

**Trigger:** Callback `edit_field_name_{id}`

**Response:** "Enter new name:"

**Validation:** Same as Add Item name validation.

**On Success:**
```
db.wardrobe_items.updateOne(
  { _id: itemId },
  { $set: { name: newName, updatedAt: new Date() } }
)
```

#### Edit Color

**Trigger:** Callback `edit_field_color_{id}`

**Response:** Display color keyboard.

**On Color Selected:**
```
db.wardrobe_items.updateOne(
  { _id: itemId },
  { $set: { color: newColor, updatedAt: new Date() } }
)
// Regenerate combinations (color changed)
combinationService.regenerate(userId)
```

#### Edit Brand

**Trigger:** Callback `edit_field_brand_{id}`

**Response:** "Enter brand name (or send 'none' to clear):"

**Validation:** Max 100 characters.

#### Edit Notes

**Trigger:** Callback `edit_field_notes_{id}`

**Response:** "Enter notes (or send 'none' to clear):"

**Validation:** Max 500 characters.

---

### Step 4: Confirmation

**Bot Response:**

```
✅ Updated!

{emoji} {name}
Color: {color}
Brand: {brand or "—"}
Notes: {notes or "—"}

[✏ Edit More]  [🔙 Wardrobe Menu]
```

---

## 4.6 Delete Item — Complete Flow

### Step 1: Select Item to Delete

**Trigger:** Callback `wardrobe_delete`

**Response:**

```
🗑 Delete Item

Select the item to remove:

[{emoji} {name} ({color})]
[{emoji} {name} ({color})]
...
[❌ Cancel]
```

---

### Step 2: Confirm Deletion

**Trigger:** User taps an item (callback: `delete_item_{id}`)

**Response:**

```
⚠ Confirm Deletion

Are you sure you want to delete:

{emoji} {name} ({color})
Category: {category}
Worn: {wearCount} times

This action cannot be undone.
Wear history will be preserved.

[🗑 Yes, Delete]  [❌ No, Keep It]
```

---

### Step 3: Execute Deletion

**Trigger:** Callback `confirm_delete_{id}`

**Database Operations:**

```
// Soft-delete item (mark as inactive)
db.wardrobe_items.updateOne(
  { _id: itemId },
  { $set: { isActive: false, updatedAt: new Date() } }
)

// Deactivate related combinations
db.combinations.updateMany(
  { userId: userId, $or: [{ upperItemId: itemId }, { lowerItemId: itemId }] },
  { $set: { isActive: false, updatedAt: new Date() } }
)

// Decrement user item count
db.users.updateOne(
  { _id: userId },
  { $inc: { itemCount: -1 }, $set: { updatedAt: new Date() } }
)
```

**Bot Response:**

```
✅ Deleted!

{name} ({color}) has been removed.
{removedComboCount} combinations removed.

[👔 Wardrobe Menu]  [📋 Main Menu]
```

---

# 5. Combination Generation Engine — Detailed Specification

## 5.1 Generation Rules

1. Combinations consist of **exactly 1 Upper Wear item + 1 Lower Wear item**.
2. Footwear is **NOT included** in combination generation in Phase 1.
3. All valid pairs are generated (Cartesian product).
4. Each pair receives a **color compatibility score** from the color matrix.
5. Combinations are stored in the `combinations` collection.
6. Regeneration is triggered on:
   - Item added
   - Item deleted
   - Item color changed

## 5.2 Generation Algorithm (Pseudocode)

```
FUNCTION regenerateCombinations(userId):
    // Get current active items
    upperItems = db.wardrobe_items.find({
        userId: userId,
        isActive: true,
        categoryGroup: "UPPER_WEAR"
    })

    lowerItems = db.wardrobe_items.find({
        userId: userId,
        isActive: true,
        categoryGroup: "LOWER_WEAR"
    })

    // Get existing active combinations
    existingCombos = db.combinations.find({
        userId: userId,
        isActive: true
    })

    // Build set of existing pairs for O(1) lookup
    existingPairs = new Set(
        existingCombos.map(c => c.upperItemId + "_" + c.lowerItemId)
    )

    // Build set of valid pairs (current wardrobe)
    validPairs = new Set()
    newCombinations = []

    FOR EACH upper IN upperItems:
        FOR EACH lower IN lowerItems:
            pairKey = upper._id + "_" + lower._id
            validPairs.add(pairKey)

            IF NOT existingPairs.has(pairKey):
                colorScore = getColorCompatibilityScore(upper.color, lower.color)
                newCombinations.push({
                    userId: userId,
                    upperItemId: upper._id,
                    lowerItemId: lower._id,
                    upperColor: upper.color,
                    lowerColor: lower.color,
                    colorCompatibilityScore: colorScore,
                    wearCount: 0,
                    lastWornDate: null,
                    isActive: true,
                    createdAt: new Date(),
                    updatedAt: new Date()
                })

    // Deactivate combinations that are no longer valid
    // (item deleted or changed)
    FOR EACH combo IN existingCombos:
        pairKey = combo.upperItemId + "_" + combo.lowerItemId
        IF NOT validPairs.has(pairKey):
            db.combinations.updateOne(
                { _id: combo._id },
                { $set: { isActive: false, updatedAt: new Date() } }
            )

    // Insert new combinations
    IF newCombinations.length > 0:
        db.combinations.insertMany(newCombinations)

    RETURN {
        newCount: newCombinations.length,
        deactivatedCount: deactivatedCount,
        totalActive: validPairs.size
    }
```

---

## 5.3 Color Compatibility Matrix — Complete

### Scoring Scale

| Score | Meaning | Description |
|---|---|---|
| 10 | Excellent | Classic, universally accepted pairing |
| 9 | Very Good | Strong complementary or neutral pairing |
| 8 | Good | Harmonious, widely acceptable |
| 7 | Above Average | Works well for most situations |
| 6 | Acceptable | Default score; neutral pairing |
| 5 | Below Average | Somewhat questionable |
| 4 | Questionable | Same-color or awkward pairing |
| 3 | Poor | Clashing or overly similar |

### Matrix (Upper Color → Lower Color)

| Upper \ Lower | Black | Grey | Khaki | Navy | Charcoal | Brown | Beige | Olive |
|---|---|---|---|---|---|---|---|---|
| **White** | 10 | 10 | 10 | 10 | 9 | 8 | 8 | 8 |
| **Black** | 4 | 8 | 7 | 7 | 4 | 6 | 7 | 6 |
| **Navy** | 8 | 9 | 9 | 4 | 7 | 7 | 8 | 7 |
| **Grey** | 9 | 4 | 8 | 8 | 5 | 7 | 7 | 7 |
| **Charcoal** | 5 | 6 | 8 | 7 | 4 | 7 | 8 | 7 |
| **Cream** | 9 | 8 | 7 | 8 | 8 | 8 | 5 | 7 |
| **Beige** | 8 | 7 | 5 | 7 | 7 | 5 | 4 | 6 |
| **Light Blue** | 9 | 7 | 8 | 6 | 8 | 7 | 8 | 7 |
| **Sky Blue** | 9 | 7 | 8 | 5 | 8 | 7 | 7 | 7 |
| **Sage Green** | 8 | 7 | 8 | 7 | 7 | 7 | 8 | 4 |
| **Olive** | 8 | 6 | 7 | 7 | 7 | 6 | 7 | 4 |
| **Burgundy** | 9 | 8 | 7 | 7 | 8 | 6 | 8 | 6 |
| **Maroon** | 9 | 7 | 7 | 7 | 8 | 5 | 7 | 6 |
| **Coral** | 8 | 7 | 7 | 8 | 7 | 6 | 7 | 5 |
| **Lavender** | 8 | 7 | 7 | 7 | 8 | 6 | 7 | 5 |
| **Teal** | 8 | 7 | 7 | 6 | 7 | 7 | 7 | 5 |
| **Mustard** | 7 | 7 | 5 | 8 | 7 | 6 | 6 | 6 |
| **Brown** | 7 | 6 | 6 | 7 | 7 | 4 | 5 | 6 |
| **Tan** | 8 | 7 | 5 | 7 | 7 | 5 | 4 | 6 |
| **Khaki** | 8 | 7 | 4 | 7 | 7 | 6 | 5 | 5 |

**Default (unlisted pair):** 6

**Implementation Note:** The matrix is stored as a flat configuration object where the key is `"{upperColor}_{lowerColor}"` (normalized to lowercase, spaces replaced with underscores) and the value is the score. For symmetric lookups where upper and lower colors are swapped, the same matrix is used (top-to-bottom only).

---

# 6. Recommendation Engine — Detailed Specification

## 6.1 Scoring Formula

```
Score = (DaysSinceLastWorn × 2)
      + UnusedBonus
      − RecentWearPenalty
      + ColorCompatibilityBonus
      + RotationFairnessBonus
```

## 6.2 Component Specifications

### Component 1: Days Since Last Worn

```
IF combination.lastWornDate IS NULL:
    daysSinceWorn = 30
ELSE:
    daysSinceWorn = floor((currentDate - combination.lastWornDate) / (1000 * 60 * 60 * 24))

score += daysSinceWorn * 2
```

**Rationale:** Items not worn recently should be prioritized. The ×2 multiplier makes recency the dominant scoring factor.

---

### Component 2: Unused Bonus

```
IF combination.wearCount == 0:
    score += 15
```

**Rationale:** New combinations that have never been worn should be surfaced early to encourage variety.

---

### Component 3: Recent Wear Penalty

```
IF daysSinceWorn <= 3:
    score -= 50
ELSE IF daysSinceWorn <= 7:
    score -= 20
```

**Rationale:** Heavy penalty for wearing the same combination within 3 days prevents immediate repetition. Moderate penalty within a week still discourages clustering.

---

### Component 4: Color Compatibility Bonus

```
score += combination.colorCompatibilityScore   // 0 to 10
```

**Rationale:** Better-matching color combinations should be slightly preferred over poorly matching ones.

---

### Component 5: Rotation Fairness Bonus

```
avgWearCount = mean(allUserCombinations.map(c => c.wearCount))
IF combination.wearCount < avgWearCount:
    score += 10
```

**Rationale:** Combinations that have been worn less than average should be boosted to enforce fair rotation across the entire wardrobe.

---

## 6.3 Complete Recommendation Algorithm (Pseudocode)

```
FUNCTION getRecommendation(userId):
    // Step 1: Load all active combinations
    allCombinations = db.combinations.find({
        userId: userId,
        isActive: true
    }).populate('upperItemId lowerItemId')

    IF allCombinations.length == 0:
        RETURN { error: "NO_COMBINATIONS", message: "No combinations available" }

    // Step 2: Load recent wear history (last 3 days)
    threeDaysAgo = currentDate - 3 days
    recentWearHistory = db.wear_history.find({
        userId: userId,
        wearDate: { $gte: threeDaysAgo }
    })
    recentCombinationIds = recentWearHistory.map(h => h.combinationId)

    // Step 3: Filter eligible combinations
    eligible = allCombinations.filter(c =>
        !recentCombinationIds.includes(c._id.toString())
    )

    // Step 3b: Fallback for small wardrobes
    IF eligible.length == 0:
        // Try excluding only yesterday
        yesterday = currentDate - 1 day
        yesterdayHistory = db.wear_history.find({
            userId: userId,
            wearDate: { $gte: yesterday }
        })
        yesterdayCombinationIds = yesterdayHistory.map(h => h.combinationId)
        eligible = allCombinations.filter(c =>
            !yesterdayCombinationIds.includes(c._id.toString())
        )

    // Step 3c: Ultimate fallback
    IF eligible.length == 0:
        eligible = allCombinations

    // Step 4: Calculate score for each eligible combination
    currentDate = new Date()
    scored = eligible.map(combo => ({
        combination: combo,
        score: calculateScore(combo, allCombinations, currentDate)
    }))

    // Step 5: Sort by score descending
    scored.sort((a, b) => b.score - a.score)

    // Step 6: Deterministic tie-break
    // If multiple combinations have the same top score,
    // select the one with the earliest creation date.
    // If still tied, select by ObjectId (string comparison).
    topScore = scored[0].score
    tied = scored.filter(s => s.score === topScore)

    IF tied.length > 1:
        tied.sort((a, b) => {
            dateDiff = a.combination.createdAt - b.combination.createdAt
            IF dateDiff !== 0: RETURN dateDiff
            RETURN a.combination._id.toString().localeCompare(b.combination._id.toString())
        })

    selected = tied[0]

    // Step 7: Store in recommendation history
    db.recommendation_history.insertOne({
        userId: userId,
        combinationId: selected.combination._id,
        score: selected.score,
        wasWorn: false,
        recommendedAt: new Date(),
        wornAt: null
    })

    RETURN {
        combination: selected.combination,
        score: selected.score,
        upperItem: selected.combination.upperItemId,
        lowerItem: selected.combination.lowerItemId
    }
```

---

## 6.4 Alternative Recommendation

When user taps `[🔄 Another One]`:

```
FUNCTION getAlternativeRecommendation(userId, excludeCombinationId):
    // Same as getRecommendation() but also exclude the specified combination
    allCombinations = db.combinations.find({
        userId: userId,
        isActive: true,
        _id: { $ne: excludeCombinationId }
    }).populate('upperItemId lowerItemId')

    // ... (same scoring and selection logic) ...

    IF allCombinations.length == 0:
        RETURN { error: "NO_ALTERNATIVE", message: "No other combinations available." }

    // ... continue with scoring ...
```

---

# 7. Wear Tracking — Detailed Specification

## 7.1 Mark As Worn (from Recommendation)

**Trigger:** User taps `[✅ Wore It]` (callback: `reco_wore_it_{combinationId}`)

**Database Operations (Atomic Sequence):**

```
// 1. Update combination
db.combinations.updateOne(
    { _id: combinationId },
    {
        $inc: { wearCount: 1 },
        $set: { lastWornDate: new Date(), updatedAt: new Date() }
    }
)

// 2. Update upper item
db.wardrobe_items.updateOne(
    { _id: combination.upperItemId },
    {
        $inc: { wearCount: 1 },
        $set: { lastWornDate: new Date(), updatedAt: new Date() }
    }
)

// 3. Update lower item
db.wardrobe_items.updateOne(
    { _id: combination.lowerItemId },
    {
        $inc: { wearCount: 1 },
        $set: { lastWornDate: new Date(), updatedAt: new Date() }
    }
)

// 4. Insert wear history
db.wear_history.insertOne({
    userId: userId,
    combinationId: combinationId,
    upperItemId: combination.upperItemId,
    lowerItemId: combination.lowerItemId,
    wearDate: new Date(),
    source: "recommendation",
    createdAt: new Date()
})

// 5. Update recommendation history
db.recommendation_history.updateOne(
    {
        userId: userId,
        combinationId: combinationId,
        wasWorn: false
    },
    {
        $set: { wasWorn: true, wornAt: new Date() }
    },
    { sort: { recommendedAt: -1 } }   // Most recent recommendation
)
```

**Bot Response:**

```
✅ Outfit Recorded!

👔 {upperName} ({upperColor})
👖 {lowerName} ({lowerColor})

This combination has been worn {wearCount} times.
Upper item worn {upperWearCount}× total.
Lower item worn {lowerWearCount}× total.

[📋 Main Menu]
```

---

## 7.2 Mark As Worn (Manual)

**Trigger:** Callback `wardrobe_mark_worn`

**Flow:**

1. Display list of upper wear items as buttons.
2. User selects upper item.
3. Display list of lower wear items as buttons.
4. User selects lower item.
5. System finds or creates the combination.
6. Execute same wear recording operations as 7.1.

**Step 1 — Select Top:**

```
📝 Mark Outfit as Worn

Select the top you wore:

[👔 {name} ({color})]
[👕 {name} ({color})]
[🎽 {name} ({color})]
...
[❌ Cancel]
```

**Step 2 — Select Bottom:**

```
👔 Top: {selectedUpperName} ✅

Select the bottom you wore:

[👖 {name} ({color})]
[👖 {name} ({color})]
...
[❌ Cancel]
```

**Step 3 — Confirmation:**

```
✅ Outfit Recorded!

👔 {upperName} ({upperColor})
👖 {lowerName} ({lowerColor})

[📋 Main Menu]
```

---

# 8. Statistics Module — Detailed Specification

## 8.1 Main Statistics Dashboard

**Trigger:** `/stats` or callback `menu_stats`

**Database Queries:**

```
// Total items
totalItems = db.wardrobe_items.countDocuments({ userId, isActive: true })
upperCount = db.wardrobe_items.countDocuments({ userId, isActive: true, categoryGroup: "UPPER_WEAR" })
lowerCount = db.wardrobe_items.countDocuments({ userId, isActive: true, categoryGroup: "LOWER_WEAR" })
shoeCount = db.wardrobe_items.countDocuments({ userId, isActive: true, categoryGroup: "FOOTWEAR" })

// Total combinations
comboCount = db.combinations.countDocuments({ userId, isActive: true })

// Total outfits worn
totalWorn = db.wear_history.countDocuments({ userId })

// Average wear per item
items = db.wardrobe_items.find({ userId, isActive: true })
avgWear = mean(items.map(i => i.wearCount))

// Rotation score (standard deviation of wear counts)
rotationScore = stddev(items.map(i => i.wearCount))
```

---

## 8.2 Top Worn Items

**Trigger:** Callback `stats_top_worn`

**Database Query:**

```
db.wardrobe_items.find({ userId, isActive: true })
    .sort({ wearCount: -1 })
    .limit(5)
```

**Display:**

```
🏆 Most Worn Items
──────────────────

1. {emoji} {name} ({color}) — {wearCount}×
2. {emoji} {name} ({color}) — {wearCount}×
3. {emoji} {name} ({color}) — {wearCount}×
4. {emoji} {name} ({color}) — {wearCount}×
5. {emoji} {name} ({color}) — {wearCount}×

[📉 Least Worn]  [🔙 Statistics]
```

---

## 8.3 Least Worn Items

**Trigger:** Callback `stats_least_worn`

**Database Query:**

```
db.wardrobe_items.find({ userId, isActive: true })
    .sort({ wearCount: 1 })
    .limit(5)
```

**Display:**

```
📉 Least Worn Items
──────────────────

1. {emoji} {name} ({color}) — {wearCount}× {lastWorn or "Never worn"}
2. {emoji} {name} ({color}) — {wearCount}× {lastWorn or "Never worn"}
3. {emoji} {name} ({color}) — {wearCount}× {lastWorn or "Never worn"}
4. {emoji} {name} ({color}) — {wearCount}× {lastWorn or "Never worn"}
5. {emoji} {name} ({color}) — {wearCount}× {lastWorn or "Never worn"}

[🏆 Top Worn]  [🔙 Statistics]
```

---

## 8.4 Top Combinations

**Trigger:** Callback `stats_combinations`

**Database Query:**

```
db.combinations.find({ userId, isActive: true })
    .sort({ wearCount: -1 })
    .limit(5)
    .populate('upperItemId lowerItemId')
```

**Display:**

```
🔗 Most Worn Combinations
──────────────────

1. {upperName} + {lowerName} — {wearCount}×
   🎨 Color Match: {colorScore}/10

2. {upperName} + {lowerName} — {wearCount}×
   🎨 Color Match: {colorScore}/10

... (up to 5)

[🔙 Statistics]
```

---

## 8.5 Recommendation Stats

**Trigger:** Callback `stats_reco`

**Database Queries:**

```
totalRecommendations = db.recommendation_history.countDocuments({ userId })
acceptedRecommendations = db.recommendation_history.countDocuments({ userId, wasWorn: true })
acceptanceRate = (acceptedRecommendations / totalRecommendations) * 100
```

**Display:**

```
📈 Recommendation Statistics
──────────────────

📩 Total Recommendations: {totalRecommendations}
✅ Accepted (Worn): {acceptedRecommendations}
📊 Acceptance Rate: {acceptanceRate}%

[🔙 Statistics]
```

---

# 9. Settings Module — Detailed Specification

## 9.1 Toggle Notifications

**Trigger:** Callback `settings_toggle_notif`

**Database Operation:**

```
db.users.updateOne(
    { _id: userId },
    { $set: {
        notificationEnabled: !currentValue,
        updatedAt: new Date()
    }}
)
```

**Bot Response:**

```
🔔 Notifications: {ON/OFF}

{ON: "You'll receive daily outfit recommendations."}
{OFF: "Daily notifications are paused. You can still use /recommend anytime."}

[🔙 Settings]
```

---

## 9.2 Change Notification Time

**Trigger:** Callback `settings_time`

**Response:** "Enter your preferred notification time (HH:mm format):"

**Validation:**

| Rule | Constraint | Error Message |
|---|---|---|
| Format | Must match HH:mm (24-hour) | "Please use HH:mm format (e.g., 07:30, 18:00)." |
| Hours | 00–23 | "Hours must be between 00 and 23." |
| Minutes | 00–59 | "Minutes must be between 00 and 59." |

**Database Operation:**

```
db.users.updateOne(
    { _id: userId },
    { $set: { notificationTime: validatedTime, updatedAt: new Date() } }
)
```

**Bot Response:**

```
⏰ Notification time updated to {time}.

[🔙 Settings]
```

---

## 9.3 Change Timezone

**Trigger:** Callback `settings_timezone`

**Response:**

```
🌍 Select your timezone:

[Asia/Kolkata (IST)]
[Asia/Dubai (GST)]
[Europe/London (GMT)]
[America/New_York (EST)]
[America/Los_Angeles (PST)]
[Asia/Singapore (SGT)]
[Australia/Sydney (AEST)]
[🔙 Settings]
```

**Database Operation:**

```
db.users.updateOne(
    { _id: userId },
    { $set: { timezone: selectedTimezone, updatedAt: new Date() } }
)
```

---

# 10. Daily Cron Job — Detailed Specification

## 10.1 Cron Configuration

**vercel.json:**

```json
{
  "crons": [
    {
      "path": "/api/cron/daily",
      "schedule": "30 2 * * *"
    }
  ]
}
```

**Schedule:** 02:30 UTC daily (08:00 IST)

---

## 10.2 Cron Endpoint Handler

```
FUNCTION handleDailyCron(request):
    // Step 1: Verify cron secret
    IF request.headers['authorization'] !== 'Bearer ' + CRON_SECRET:
        RETURN 401

    startTime = Date.now()

    // Step 2: Fetch all eligible users
    users = db.users.find({
        isActive: true,
        notificationEnabled: true
    })

    results = { sent: 0, failed: 0, skipped: 0 }

    // Step 3: Process each user
    FOR EACH user IN users:
        TRY:
            // Check if user has any active combinations
            comboCount = db.combinations.countDocuments({
                userId: user._id,
                isActive: true
            })

            IF comboCount == 0:
                results.skipped++
                log.warn("User skipped: no combinations", { userId: user._id })
                CONTINUE

            // Generate recommendation
            recommendation = getRecommendation(user._id)

            IF recommendation.error:
                results.skipped++
                log.warn("User skipped: " + recommendation.message, { userId: user._id })
                CONTINUE

            // Format message
            message = formatRecommendationMessage(user, recommendation)

            // Send Telegram message
            telegram.sendMessage(user.telegramId, message, {
                parse_mode: "Markdown",
                reply_markup: {
                    inline_keyboard: [
                        [
                            { text: "✅ Wore It", callback_data: "reco_wore_it_" + recommendation.combination._id },
                            { text: "🔄 Another", callback_data: "reco_another_" + recommendation.combination._id }
                        ],
                        [
                            { text: "📋 Menu", callback_data: "back_menu" }
                        ]
                    ]
                }
            })

            results.sent++
            log.info("Recommendation sent", {
                userId: user._id,
                combinationId: recommendation.combination._id,
                score: recommendation.score
            })

        CATCH error:
            results.failed++
            log.error("Failed to send recommendation", {
                userId: user._id,
                error: error.message
            })

    duration = (Date.now() - startTime) / 1000

    log.info("Cron batch completed", {
        totalUsers: users.length,
        sent: results.sent,
        failed: results.failed,
        skipped: results.skipped,
        duration: duration + "s"
    })

    RETURN {
        success: true,
        totalUsers: users.length,
        ...results,
        duration: duration + "s"
    }
```

---

## 10.3 Recommendation Message Format

```
FUNCTION formatRecommendationMessage(user, recommendation):
    upper = recommendation.upperItem
    lower = recommendation.lowerItem
    combo = recommendation.combination

    lastWorn = combo.lastWornDate
        ? formatDate(combo.lastWornDate)
        : "Never"

    RETURN `
☀ Good Morning, ${user.name}!

*Today's Outfit Recommendation*

👔 *Top:* ${upper.name} (${upper.color})
👖 *Bottom:* ${lower.name} (${lower.color})

📊 Score: ${recommendation.score}
🎨 Color Match: ${combo.colorCompatibilityScore}/10
📅 Last Worn: ${lastWorn}
👔 Top worn ${upper.wearCount}× | 👖 Bottom worn ${lower.wearCount}×
    `.trim()
```

---

# 11. State Management — Detailed Specification

## 11.1 State Enum

```typescript
enum UserState {
    IDLE = "IDLE",
    ADDING_ITEM = "ADDING_ITEM",
    EDITING_ITEM = "EDITING_ITEM",
    EDITING_FIELD = "EDITING_FIELD",
    CONFIRMING_DELETE = "CONFIRMING_DELETE",
    MARKING_WORN_UPPER = "MARKING_WORN_UPPER",
    MARKING_WORN_LOWER = "MARKING_WORN_LOWER",
    SETTING_TIME = "SETTING_TIME",
    SETTING_NAME = "SETTING_NAME"
}
```

## 11.2 State Step Enum (for ADDING_ITEM)

```typescript
enum AddItemStep {
    CATEGORY = "CATEGORY",
    NAME = "NAME",
    COLOR = "COLOR",
    CONFIRM = "CONFIRM"
}
```

## 11.3 State Document Schema

```json
{
    "_id": "ObjectId",
    "telegramId": "string (unique)",
    "currentState": "UserState enum",
    "stateData": {
        "step": "AddItemStep enum (optional)",
        "partialItem": {
            "category": "string (optional)",
            "categoryGroup": "string (optional)",
            "name": "string (optional)",
            "color": "string (optional)"
        },
        "editingItemId": "ObjectId (optional)",
        "editingField": "string (optional)",
        "deletingItemId": "ObjectId (optional)",
        "markWornUpperId": "ObjectId (optional)",
        "excludeCombinationId": "ObjectId (optional)"
    },
    "expiresAt": "Date (TTL: 10 minutes from last update)"
}
```

## 11.4 State Management Operations

```
FUNCTION getState(telegramId):
    state = db.user_states.findOne({ telegramId })
    IF state IS NULL OR state.expiresAt < now():
        RETURN { currentState: "IDLE", stateData: {} }
    RETURN state

FUNCTION setState(telegramId, currentState, stateData):
    db.user_states.updateOne(
        { telegramId },
        {
            $set: {
                currentState: currentState,
                stateData: stateData,
                expiresAt: new Date(Date.now() + 10 * 60 * 1000)
            }
        },
        { upsert: true }
    )

FUNCTION clearState(telegramId):
    db.user_states.deleteOne({ telegramId })
```

## 11.5 Message Routing Based on State

```
FUNCTION handleMessage(update):
    telegramId = update.from.id.toString()
    state = getState(telegramId)

    SWITCH state.currentState:
        CASE "IDLE":
            // Check if it's a command
            IF update.text.startsWith("/"):
                routeCommand(update)
            ELSE:
                sendMessage(telegramId, "I didn't understand that. Type /menu for options.")

        CASE "ADDING_ITEM":
            SWITCH state.stateData.step:
                CASE "NAME":
                    handleAddItemName(telegramId, update.text, state)
                DEFAULT:
                    sendMessage(telegramId, "Please use the buttons above.")

        CASE "EDITING_FIELD":
            handleEditFieldInput(telegramId, update.text, state)

        CASE "SETTING_TIME":
            handleSetTime(telegramId, update.text, state)

        CASE "SETTING_NAME":
            handleSetName(telegramId, update.text, state)

        DEFAULT:
            sendMessage(telegramId, "Please use the buttons above or type /menu.")
```

---

# 12. Error Handling — Complete Specification

## 12.1 Validation Errors

| Context | Validation | Error Message |
|---|---|---|
| Add Item — Name | Length < 2 | "❌ Item name must be at least 2 characters." |
| Add Item — Name | Length > 100 | "❌ Item name must be under 100 characters." |
| Add Item — Name | Invalid chars | "❌ Item name can only contain letters, numbers, spaces, and hyphens." |
| Add Item — Name | Duplicate | "❌ You already have a {category} named '{name}'. Please use a different name." |
| Add Item — Category | Not in list | "❌ Invalid category. Please select from the buttons." |
| Add Item — Color | Not in list | "❌ Invalid color. Please select from the buttons." |
| Add Item — Limit | itemCount >= 100 | "❌ Wardrobe limit reached (100 items). Remove some items first." |
| Edit Item — Name | Same as Add | Same as Add |
| Edit Item — Brand | Length > 100 | "❌ Brand name must be under 100 characters." |
| Edit Item — Notes | Length > 500 | "❌ Notes must be under 500 characters." |
| Settings — Time | Invalid format | "❌ Please enter time in HH:mm format (e.g., 07:30)." |
| Settings — Time | Invalid hours | "❌ Hours must be between 00 and 23." |
| Settings — Time | Invalid minutes | "❌ Minutes must be between 00 and 59." |
| Settings — Name | Length < 1 | "❌ Name cannot be empty." |
| Settings — Name | Length > 50 | "❌ Name must be under 50 characters." |

---

## 12.2 Business Logic Errors

| Context | Condition | Error Message |
|---|---|---|
| Recommendation | No items | "⚠ Add at least 1 top and 1 bottom item to get recommendations." |
| Recommendation | Only upper items | "⚠ You need at least 1 bottom item (Jeans, Trouser, Chino, or Shorts) to get recommendations." |
| Recommendation | Only lower items | "⚠ You need at least 1 top item (Shirt, T-Shirt, or Polo) to get recommendations." |
| Recommendation | No combinations | "⚠ No outfit combinations available. Add items in both top and bottom categories." |
| Alternative | No other combinations | "⚠ No other combinations available. Try adding more items to your wardrobe!" |
| Delete Item | Item not found | "❌ Item not found. It may have already been deleted." |
| Edit Item | Item not found | "❌ Item not found. It may have been deleted." |
| Mark Worn | Item not found | "❌ One of the selected items was not found." |

---

## 12.3 System Errors

| Error | Handling | User Message |
|---|---|---|
| MongoDB connection failure | Log error, return generic message | "❌ Something went wrong. Please try again in a moment." |
| MongoDB query failure | Log error with query details | "❌ Something went wrong. Please try again." |
| Telegram API error (send message) | Log error, skip user (cron) | (No message — can't send) |
| Telegram API error (interactive) | Log error, attempt retry once | "❌ Failed to process your request. Please try again." |
| Webhook verification failure | Return 401, log | (No user message) |
| Cron auth failure | Return 401, log | (No user message) |
| Unhandled exception | Log stack trace, generic response | "❌ An unexpected error occurred. Please try again later." |
| State expired (timeout) | Reset to IDLE, inform user | "⏰ Your session timed out. Please start again." |

---

## 12.4 Error Response Template

```
❌ {Error Title}

{Error Description}

{Suggested Action}

[🔙 Main Menu]
```

---

# 13. Notification Message Templates

## 13.1 Daily Recommendation

```
☀ Good Morning, {name}!

*Today's Outfit Recommendation*

👔 *Top:* {upperName} ({upperColor})
👖 *Bottom:* {lowerName} ({lowerColor})

📊 Score: {score}
🎨 Color Match: {colorScore}/10
📅 Last Worn: {lastWorn}

[✅ Wore It]  [🔄 Another One]
[📋 Menu]
```

---

## 13.2 Welcome Message (New User)

```
👋 *Welcome to Wardrobe Manager!*

I'm your personal wardrobe assistant. I'll help you:

👔 Organize your clothes
🔄 Rotate outfits fairly
⭐ Get daily recommendations
📊 Track what you wear

Let's start by adding your clothes!

[➕ Add First Item]  [📋 Menu]
```

---

## 13.3 Item Added Confirmation

```
✅ *Item Added!*

{emoji} {name} ({color})
Category: {category}

{newComboCount} new combinations generated.
Total: {totalComboCount} combinations.

[➕ Add Another]  [📋 View Wardrobe]  [🔙 Menu]
```

---

## 13.4 Item Deleted Confirmation

```
✅ *Deleted!*

{name} ({color}) has been removed.
{removedComboCount} combinations removed.
Remaining: {remainingComboCount} combinations.

[👔 Wardrobe Menu]  [📋 Main Menu]
```

---

## 13.5 Wear Recorded Confirmation

```
✅ *Outfit Recorded!*

👔 {upperName} ({upperColor})
👖 {lowerName} ({lowerColor})

This combo: {comboWearCount}×
Top total: {upperWearCount}× | Bottom total: {lowerWearCount}×

[📋 Main Menu]
```

---

# 14. Database Operations — Complete Reference

## 14.1 User Operations

| Operation | Method | Query / Update |
|---|---|---|
| Find by Telegram ID | `findOne` | `{ telegramId }` |
| Create user | `insertOne` | Full user document |
| Update name | `updateOne` | `{ $set: { name, updatedAt } }` |
| Update notification time | `updateOne` | `{ $set: { notificationTime, updatedAt } }` |
| Update timezone | `updateOne` | `{ $set: { timezone, updatedAt } }` |
| Toggle notifications | `updateOne` | `{ $set: { notificationEnabled, updatedAt } }` |
| Get active notifiable users | `find` | `{ isActive: true, notificationEnabled: true }` |
| Increment item count | `updateOne` | `{ $inc: { itemCount: 1 } }` |
| Decrement item count | `updateOne` | `{ $inc: { itemCount: -1 } }` |

---

## 14.2 Wardrobe Item Operations

| Operation | Method | Query / Update |
|---|---|---|
| Add item | `insertOne` | Full item document |
| Get all items | `find` | `{ userId, isActive: true }` |
| Get by category | `find` | `{ userId, isActive: true, category }` |
| Get by category group | `find` | `{ userId, isActive: true, categoryGroup }` |
| Get by color | `find` | `{ userId, isActive: true, color }` |
| Get item by ID | `findOne` | `{ _id: itemId, userId }` |
| Update item | `updateOne` | `{ $set: { ...fields, updatedAt } }` |
| Soft delete item | `updateOne` | `{ $set: { isActive: false, updatedAt } }` |
| Increment wear count | `updateOne` | `{ $inc: { wearCount: 1 }, $set: { lastWornDate, updatedAt } }` |
| Count items | `countDocuments` | `{ userId, isActive: true }` |
| Get top worn | `find().sort({ wearCount: -1 }).limit(5)` | `{ userId, isActive: true }` |
| Get least worn | `find().sort({ wearCount: 1 }).limit(5)` | `{ userId, isActive: true }` |
| Check duplicate name | `findOne` | `{ userId, category, name, isActive: true }` |

---

## 14.3 Combination Operations

| Operation | Method | Query / Update |
|---|---|---|
| Insert combinations | `insertMany` | Array of combination documents |
| Get all active | `find` | `{ userId, isActive: true }` |
| Get by ID | `findOne` | `{ _id: comboId }` |
| Deactivate by item | `updateMany` | `{ $or: [{ upperItemId }, { lowerItemId }], $set: { isActive: false } }` |
| Deactivate stale | `updateMany` | `{ userId, isActive: true, $nor: [valid pairs] }` |
| Increment wear count | `updateOne` | `{ $inc: { wearCount: 1 }, $set: { lastWornDate, updatedAt } }` |
| Count active | `countDocuments` | `{ userId, isActive: true }` |
| Find existing pair | `findOne` | `{ userId, upperItemId, lowerItemId, isActive: true }` |
| Get top worn combos | `find().sort({ wearCount: -1 }).limit(5)` | `{ userId, isActive: true }` |

---

## 14.4 Wear History Operations

| Operation | Method | Query / Update |
|---|---|---|
| Insert record | `insertOne` | Full wear history document |
| Get recent (N days) | `find` | `{ userId, wearDate: { $gte: N_days_ago } }` |
| Get paginated | `find().sort({ wearDate: -1 }).skip(offset).limit(10)` | `{ userId }` |
| Get by date range | `find` | `{ userId, wearDate: { $gte: start, $lte: end } }` |
| Get by item | `find` | `{ userId, $or: [{ upperItemId: id }, { lowerItemId: id }] }` |
| Count all | `countDocuments` | `{ userId }` |

---

## 14.5 Recommendation History Operations

| Operation | Method | Query / Update |
|---|---|---|
| Insert | `insertOne` | Full recommendation document |
| Mark as worn | `updateOne` | `{ $set: { wasWorn: true, wornAt } }` |
| Get recent | `find().sort({ recommendedAt: -1 }).limit(10)` | `{ userId }` |
| Count total | `countDocuments` | `{ userId }` |
| Count worn | `countDocuments` | `{ userId, wasWorn: true }` |

---

# 15. Callback Query — Complete Reference

| Callback Data Pattern | Handler | Description |
|---|---|---|
| `back_menu` | Navigation | Return to main menu |
| `back_wardrobe` | Navigation | Return to wardrobe menu |
| `menu_wardrobe` | Navigation | Open wardrobe menu |
| `menu_recommend` | Recommendation | Generate recommendation |
| `menu_stats` | Statistics | Open statistics |
| `menu_history` | History | Open wear history |
| `menu_profile` | Profile | Open profile |
| `menu_settings` | Settings | Open settings |
| `menu_help` | Help | Display help |
| `wardrobe_view` | Wardrobe | View all items |
| `wardrobe_view_category` | Wardrobe | View by category filter |
| `wardrobe_view_color` | Wardrobe | View by color filter |
| `wardrobe_add` | Wardrobe | Start add item flow |
| `wardrobe_edit` | Wardrobe | Start edit item flow |
| `wardrobe_delete` | Wardrobe | Start delete item flow |
| `wardrobe_mark_worn` | Wear | Start manual mark-worn flow |
| `cat_{category}` | Add Item | Category selected |
| `color_{color}` | Add Item / Edit | Color selected |
| `confirm_save` | Add Item | Confirm and save item |
| `confirm_delete_{id}` | Delete Item | Confirm and delete item |
| `edit_item_{id}` | Edit Item | Select item to edit |
| `edit_field_name_{id}` | Edit Item | Edit name field |
| `edit_field_color_{id}` | Edit Item | Edit color field |
| `edit_field_brand_{id}` | Edit Item | Edit brand field |
| `edit_field_notes_{id}` | Edit Item | Edit notes field |
| `delete_item_{id}` | Delete Item | Select item to delete |
| `reco_wore_it_{id}` | Recommendation | Mark recommendation as worn |
| `reco_another_{id}` | Recommendation | Request alternative |
| `mark_upper_{id}` | Manual Wear | Select upper item for manual wear |
| `mark_lower_{id}` | Manual Wear | Select lower item for manual wear |
| `history_page_{n}` | History | Paginate to page N |
| `history_7days` | History | Filter last 7 days |
| `history_30days` | History | Filter last 30 days |
| `stats_top_worn` | Statistics | Show top worn items |
| `stats_least_worn` | Statistics | Show least worn items |
| `stats_combinations` | Statistics | Show combination stats |
| `stats_reco` | Statistics | Show recommendation stats |
| `settings_toggle_notif` | Settings | Toggle notifications |
| `settings_time` | Settings | Change notification time |
| `settings_timezone` | Settings | Change timezone |
| `settings_name` | Settings | Change display name |
| `tz_{timezone}` | Settings | Timezone selected |
| `cancel` | Global | Cancel current operation |

---

# 16. Edge Cases — Complete Specification

## 16.1 Empty Wardrobe

**Condition:** User has zero items.

**Affected Features:**
- View Wardrobe → "Your wardrobe is empty!"
- Recommendation → "Add at least 1 top and 1 bottom."
- Statistics → Show zeros for all metrics.
- Mark Worn → "Add items first."

---

## 16.2 Only Upper Wear Items

**Condition:** User has tops but no bottoms.

**Response:** "You need at least 1 bottom item (Jeans, Trouser, Chino, or Shorts) to get outfit recommendations."

**Combinations:** 0 generated.

---

## 16.3 Only Lower Wear Items

**Condition:** User has bottoms but no tops.

**Response:** "You need at least 1 top item (Shirt, T-Shirt, or Polo) to get outfit recommendations."

**Combinations:** 0 generated.

---

## 16.4 Only Footwear

**Condition:** User has only shoes.

**Response:** Same as empty wardrobe for recommendations.

---

## 16.5 Single Combination (1 top + 1 bottom)

**Condition:** User has exactly 1 combination.

**Recommendation behavior:**
- First day: recommend the only combination.
- Second day: same combination (fallback — all excluded, use all).
- No "Another One" alternative available.

**Alternative response:** "No other combinations available. Try adding more items!"

---

## 16.6 All Combinations Worn Recently

**Condition:** Small wardrobe, all worn within 3 days.

**Fallback chain:**
1. Try excluding only last 3 days → none eligible.
2. Try excluding only yesterday → some eligible? Use those.
3. If still none → use all combinations.
4. Score normally (recent wear penalty will naturally favor least-recent).

---

## 16.7 Deleted Item in History

**Condition:** User views history containing a deleted item.

**Display:** Show item name with "(deleted)" suffix.

```
📅 June 15
👔 White Shirt (White) (deleted)
👖 Khaki Chino (Khaki)
```

---

## 16.8 Maximum Items Reached

**Condition:** User tries to add item when at 100.

**Response:** "❌ Wardrobe limit reached (100 items). Remove some items before adding new ones."

**Add button:** Still visible but blocked at execution.

---

## 16.9 Concurrent State

**Condition:** User starts add flow, then sends /recommend without finishing.

**Handling:** Commands always take priority. Receiving a command resets state to IDLE and processes the command.

---

## 16.10 Bot Blocked by User

**Condition:** User blocks the bot after registering.

**Handling during cron:**
- Telegram API returns 403 (Forbidden).
- Log error and skip user.
- Do NOT deactivate user (they may unblock later).

---

## 16.11 Duplicate /start

**Condition:** Existing user sends /start again.

**Handling:** Display welcome-back message with stats. Do NOT create duplicate profile.

---

## 16.12 Very Long Item Name

**Condition:** User tries to enter name > 100 characters.

**Handling:** Validation rejects. Error message shown. State remains at NAME step.

---

## 16.13 Special Characters in Name

**Condition:** User enters emoji or special characters in item name.

**Handling:** Only allow letters (any Unicode letter), numbers, spaces, and hyphens. Reject others with validation error.

---

## 16.14 Serverless Cold Start

**Condition:** First request after function goes cold.

**Handling:**
- MongoDB connection is cached in module scope.
- First request may take 1–2 seconds longer.
- State is persisted in MongoDB (not in-memory only).

---

## 16.15 Cron Exceeds Time Limit

**Condition:** Processing > 500 users exceeds Vercel's 10-second limit.

**Handling (Phase 1):**
- Target < 500 users.
- Process users in batches.
- If timeout, partial batch succeeds (already sent messages are not rolled back).
- Log partial completion.

---

# 17. Test Scenarios

## 17.1 Registration Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-R01 | New user registers | /start from new Telegram user | Profile created, welcome message sent |
| T-R02 | Existing user sends /start | /start from registered user | Welcome-back message with stats |
| T-R03 | User without username | /start, no Telegram username | Registration succeeds, username stored as "" |
| T-R04 | Registration defaults | /start | notificationTime = "08:00", timezone = "Asia/Kolkata", notificationEnabled = true |

---

## 17.2 Add Item Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-A01 | Add valid item | Shirt, "Oxford White", White | Item created, combinations regenerated |
| T-A02 | Add item with min name | "AB" | Accepted (2 chars) |
| T-A03 | Name too short | "A" | Validation error |
| T-A04 | Name too long | 101 chars | Validation error |
| T-A05 | Duplicate name same category | Same name + category | Validation error |
| T-A06 | Same name different category | Same name, different category | Accepted |
| T-A07 | Cancel during add | Tap cancel at category step | State reset, wardrobe menu shown |
| T-A08 | Cancel during name | Tap cancel at name step | State reset |
| T-A09 | Cancel during color | Tap cancel at color step | State reset |
| T-A10 | Cancel at confirm | Tap cancel at confirm step | State reset |
| T-A11 | Add at item limit | 100 items, try to add | Limit error |
| T-A12 | Add first upper + first lower | 1 shirt + 1 trouser | 1 combination generated |
| T-A13 | Add second upper | 2 shirts + 1 trouser | 2 combinations |
| T-A14 | Add third upper + second lower | 3 shirts + 2 trousers | 6 combinations |

---

## 17.3 View Wardrobe Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-V01 | View empty wardrobe | /wardrobe → View All | Empty message + add button |
| T-V02 | View with items | /wardrobe → View All | Items grouped by category |
| T-V03 | View by category | /wardrobe → By Category → Shirts | Only shirts shown |
| T-V04 | View by color | /wardrobe → By Color → White | Only white items |
| T-V05 | View by empty category | Select category with 0 items | "No items in this category" |

---

## 17.4 Edit Item Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-E01 | Edit name | Select item → Name → "New Name" | Name updated |
| T-E02 | Edit color | Select item → Color → Navy | Color updated, combos regenerated |
| T-E03 | Edit brand | Select item → Brand → "Zara" | Brand updated |
| T-E04 | Clear brand | Select item → Brand → "none" | Brand cleared |
| T-E05 | Edit notes | Select item → Notes → "Formal" | Notes updated |
| T-E06 | Cancel edit | Select item → Cancel | No changes |

---

## 17.5 Delete Item Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-D01 | Delete item | Select item → Confirm → Yes | Item soft-deleted, combos deactivated |
| T-D02 | Cancel delete | Select item → Confirm → No | Item preserved |
| T-D03 | Delete only upper item | Delete last upper | 0 combinations remain |
| T-D04 | Deleted item in history | View history after delete | Shows "(deleted)" suffix |
| T-D05 | Item count after delete | Delete 1 item | itemCount decremented by 1 |

---

## 17.6 Recommendation Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-RC01 | First recommendation | /recommend (never worn anything) | Highest color-score combo (all get unused bonus) |
| T-RC02 | Recommendation after wearing | Wear combo A, then /recommend | Combo A scored lower, different combo selected |
| T-RC03 | No repeat within 3 days | Wear combo A today, /recommend tomorrow | Combo A excluded |
| T-RC04 | Alternative recommendation | Tap "Another One" | Different combo returned |
| T-RC05 | No alternative (1 combo) | 1 top + 1 bottom, tap "Another" | "No other combinations" error |
| T-RC06 | Empty wardrobe recommendation | /recommend with 0 items | Error with add instructions |
| T-RC07 | Only tops recommendation | /recommend with only shirts | Error: need bottoms |
| T-RC08 | Only bottoms recommendation | /recommend with only pants | Error: need tops |
| T-RC09 | Score calculation | Known wardrobe + history | Verify score matches formula |
| T-RC10 | Tie-breaking | Two combos with same score | Earlier createdAt selected |

---

## 17.7 Wear Tracking Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-W01 | Mark recommended as worn | Tap "Wore It" | Combo +1, items +1, history recorded |
| T-W02 | Manual mark worn | Select upper + lower | Same as T-W01 |
| T-W03 | Wear count accuracy | Wear same combo 3 times | Combo count = 3, item counts +3 |
| T-W04 | History ordering | Wear 3 outfits on different days | History shows most recent first |
| T-W05 | History pagination | 15 wear records | Page 1: 10 items, Page 2: 5 items |

---

## 17.8 Statistics Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-S01 | Empty wardrobe stats | /stats with 0 items | All zeros |
| T-S02 | Stats after usage | /stats after wearing outfits | Correct counts and averages |
| T-S03 | Top worn items | /stats → Top Worn | Correct top 5 by wearCount |
| T-S04 | Least worn items | /stats → Least Worn | Correct bottom 5 by wearCount |
| T-S05 | Rotation score | Even wearing | Low std dev (Excellent) |
| T-S06 | Rotation score (poor) | Wear same item 10×, others 0 | High std dev (Poor) |
| T-S07 | Recommendation acceptance rate | 5 sent, 3 worn | 60% |

---

## 17.9 Settings Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-SET01 | Toggle notifications off | Settings → Toggle | notificationEnabled = false |
| T-SET02 | Toggle notifications on | Settings → Toggle again | notificationEnabled = true |
| T-SET03 | Valid time change | "07:30" | notificationTime = "07:30" |
| T-SET04 | Invalid time format | "7:30" | Validation error |
| T-SET05 | Invalid time value | "25:00" | Validation error |
| T-SET06 | Change timezone | Select Asia/Dubai | timezone = "Asia/Dubai" |

---

## 17.10 Cron Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-C01 | Normal cron execution | Trigger /api/cron/daily | Recommendations sent to all active users |
| T-C02 | No active users | All users have notificationEnabled = false | 0 sent, 0 failed |
| T-C03 | User with no combos | User has items in one category only | User skipped, logged as warning |
| T-C04 | Telegram API failure | API returns error for one user | Other users still processed |
| T-C05 | Unauthorized cron | Missing CRON_SECRET | 401 returned |
| T-C06 | DB failure during cron | MongoDB down | Error logged, 500 returned |

---

## 17.11 Edge Case Tests

| # | Scenario | Input | Expected Result |
|---|---|---|---|
| T-EC01 | State timeout | Start add flow, wait 11 minutes | State reset, timeout message |
| T-EC02 | Command during flow | Start add, send /recommend | State reset, recommendation shown |
| T-EC03 | Bot blocked by user | Cron sends to blocked user | 403 logged, user skipped |
| T-EC04 | Rapid button taps | Tap "Wore It" twice quickly | Only one wear recorded |
| T-EC05 | Unicode in name | "Белая рубашка" (Cyrillic) | Accepted (Unicode letters allowed) |
| T-EC06 | Emoji in name | "My 👔 Shirt" | Rejected (emoji not allowed) |

---

# 18. Acceptance Criteria

The system shall be accepted when ALL of the following are verified:

## Functional Acceptance

- [ ] User can register via /start.
- [ ] User can view and update profile.
- [ ] User can add wardrobe items with category and color selection.
- [ ] User can view wardrobe (all, by category, by color).
- [ ] User can edit item name, color, brand, notes.
- [ ] User can delete items with confirmation.
- [ ] System generates combinations on wardrobe changes.
- [ ] Color compatibility scores are calculated correctly.
- [ ] /recommend returns a valid recommendation with score.
- [ ] "Wore It" records wear history and updates counts.
- [ ] "Another One" returns a different recommendation.
- [ ] /history displays paginated wear history.
- [ ] /stats displays accurate statistics.
- [ ] Settings allow notification toggle, time change, timezone change.
- [ ] Daily cron sends recommendations to active users.

## Non-Functional Acceptance

- [ ] Bot responds within 3 seconds.
- [ ] Recommendation generates within 3 seconds.
- [ ] No AI/ML dependencies exist in code.
- [ ] No email service dependencies exist in code.
- [ ] System deploys on Vercel Free Tier.
- [ ] Database runs on MongoDB Atlas Free Tier.
- [ ] Zero monthly infrastructure cost.

---

# 19. Folder Structure

```
wardrobe-manager-bot/
│
├── api/
│   ├── webhook.ts
│   ├── health.ts
│   └── cron/
│       └── daily.ts
│
├── src/
│   ├── bot/
│   │   ├── router.ts
│   │   ├── commands/
│   │   │   ├── start.ts
│   │   │   ├── help.ts
│   │   │   ├── menu.ts
│   │   │   ├── profile.ts
│   │   │   ├── wardrobe.ts
│   │   │   ├── recommend.ts
│   │   │   ├── stats.ts
│   │   │   ├── history.ts
│   │   │   └── settings.ts
│   │   ├── callbacks/
│   │   │   ├── wardrobe.ts
│   │   │   ├── recommendation.ts
│   │   │   ├── stats.ts
│   │   │   ├── history.ts
│   │   │   ├── settings.ts
│   │   │   └── navigation.ts
│   │   ├── messages/
│   │   │   └── handler.ts
│   │   └── keyboards/
│   │       ├── main-menu.ts
│   │       ├── wardrobe.ts
│   │       ├── categories.ts
│   │       ├── colors.ts
│   │       └── common.ts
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
│   │   ├── combination-generator.ts
│   │   ├── scoring.ts
│   │   ├── color-matrix.ts
│   │   └── recommender.ts
│   │
│   ├── config/
│   │   ├── database.ts
│   │   ├── telegram.ts
│   │   ├── categories.ts
│   │   ├── colors.ts
│   │   └── constants.ts
│   │
│   ├── utils/
│   │   ├── formatter.ts
│   │   ├── validator.ts
│   │   ├── date.ts
│   │   └── logger.ts
│   │
│   └── types/
│       ├── telegram.types.ts
│       ├── state.types.ts
│       └── index.ts
│
├── vercel.json
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

---

# 20. MVP Deliverables

| # | Deliverable | Description |
|---|---|---|
| 1 | Telegram Bot | Fully functional bot with all Phase 1 commands and callbacks |
| 2 | User Registration | Auto-registration via /start |
| 3 | Profile Management | View and update profile settings |
| 4 | Wardrobe CRUD | Add, edit, delete, view clothing items |
| 5 | Category System | Predefined categories with group mappings |
| 6 | Color System | Predefined color palette |
| 7 | Combination Engine | Automatic generation of all valid outfit combinations |
| 8 | Color Matrix | Complete color compatibility scoring |
| 9 | Recommendation Engine | Deterministic scoring and selection algorithm |
| 10 | Daily Cron | Vercel Cron-triggered daily recommendation batch |
| 11 | Wear Tracking | Mark as worn (from recommendation and manual) |
| 12 | Wear History | Paginated history with filters |
| 13 | Recommendation History | Log of all recommendations with acceptance tracking |
| 14 | Statistics Dashboard | Comprehensive wardrobe analytics |
| 15 | State Management | Multi-step conversation flow handling |
| 16 | Error Handling | Complete validation and error messaging |
| 17 | MongoDB Integration | All collections, indexes, and operations |
| 18 | Vercel Deployment | Serverless deployment with cron configuration |

---

End of Functional Specification Document.
