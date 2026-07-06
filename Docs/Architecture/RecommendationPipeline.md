# Recommendation Pipeline Architecture

The primary intellectual property of the Wardrobe Manager resides in its deterministic recommendation pipeline. Unlike Phase 1, which relied on brittle string matching, Phase 2 implements a strict, mathematical pipeline.

## The Pipeline Flow

```mermaid
flowchart TD
    Start[Trigger: Cron or /recommend] --> Fetch[Fetch Active Wardrobe Items]

    subgraph Phase A: Generation
    Fetch --> Cartesian[Candidate Generation]
    Cartesian --> Filter[Structural Filter]
    end

    subgraph Phase B: Scoring
    Filter --> ColorMath[CIEDE2000 Color Harmony Math]
    Filter --> WearHistory[Wear Recency Decay Penalty]
    ColorMath --> Weighing[Apply Configuration Weights]
    WearHistory --> Weighing
    end

    subgraph Phase C: Delivery
    Weighing --> Ranking[Sort by Total Score DESC]
    Ranking --> Format[Format Telegram UI]
    Format --> Deliver[Send to Telegram API]
    Deliver --> Log[Record RecommendationHistory]
    end
```

## Detailed Breakdown

### 1. Candidate Generation (`CombinationService.ts`)
The engine fetches all non-archived `Tops` and `Bottoms` for the user. It creates a complete Cartesian product (every top paired with every bottom). This creates the raw "Candidates" array.

### 2. Structural Filter
The array is immediately filtered. Illogical pairings (defined in code) are removed before expensive math runs. For example, a heavy winter coat paired with swim trunks.

### 3. Mathematical Scoring
The surviving candidates are scored on multiple dimensions:
*   **Color Harmony:** The Hex codes are converted to the CIELAB color space. The CIEDE2000 distance formula is applied. The resulting delta determines if the items clash, are monochromatic, or provide complementary contrast.
*   **Wear History:** The `WearService` checks the `WearHistory` collection. If either the top or bottom was worn in the last 48 hours, a massive decay penalty is applied to the score to prevent repetitive suggestions.

### 4. Ranking & Delivery
The final scores are sorted descending. The top result (or top 3 depending on configuration) is bundled into a rich Telegram message with Inline Keyboards (allowing the user to click "Wore It" or "Skip").

### 5. Historical Feedback Loop
When the message is sent, a `RecommendationHistory` document is created with status `DELIVERED`. When the user clicks "Wore It", the status updates to `ACCEPTED`, and `WearHistory` documents are subsequently created, feeding back into step 3 for tomorrow's run.
