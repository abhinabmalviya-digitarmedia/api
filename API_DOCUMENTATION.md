# 📡 Cricbuzz Categorical API - Documentation

This API matches your input URL to a specific data category. Each category returns only relevant data to optimize performance.

## 🔗 Base URL
`http://localhost:4000/api/match?url=<CRICBUZZ_URL>`

---

## 📂 Category Examples (Quick Copy)

### 1. Live Score (Ticker Mode)
**Use this for fast updates on home screen.**
- **Example URL**: `https://www.cricbuzz.com/live-cricket-scores/149743/rr-vs-mi-13th-match-indian-premier-league-2026`
- **Request**: `GET /api/match?url=https://www.cricbuzz.com/live-cricket-scores/149743/...`

### 2. Over-by-Over (Ball Analysis)
**Use this for showing ball chips and graphs.**
- **Example URL**: `https://www.cricbuzz.com/live-cricket-over-by-over/149743/rr-vs-mi-13th-match-indian-premier-league-2026`
- **Request**: `GET /api/match?url=https://www.cricbuzz.com/live-cricket-over-by-over/149743/...`

### 3. Detailed Scorecard (Stats)
**Use this for full player performance tables.**
- **Example URL**: `https://www.cricbuzz.com/live-cricket-scorecard/149743/rr-vs-mi-13th-match-indian-premier-league-2026`
- **Request**: `GET /api/match?url=https://www.cricbuzz.com/live-cricket-scorecard/149743/...`

### 4. Full Commentary (Text Feed)
**Use this for detailed story-telling of the match.**
- **Example URL**: `https://www.cricbuzz.com/live-cricket-full-commentary/149743/rr-vs-mi-13th-match-indian-premier-league-2026`
- **Request**: `GET /api/match?url=https://www.cricbuzz.com/live-cricket-full-commentary/149743/...`

---

## 📊 Data Mapping Table

| URL Type | Data Key | Description |
| :--- | :--- | :--- |
| `scores` | `matchInfo` | Basic metadata + Live current score (CRR, RRR). |
| `over-by-over` | `innings[]` | Full ball-by-ball analysis and over breakdown. |
| `scorecard` | `scorecard[]`| Detailed player stats (Batting/Bowling tables). |
| `full-commentary`| `commentary[]`| Text-based ball-by-ball commentary list. |

---

## ⚡ Error Messages
- `400 Bad Request`: If the URL is not a valid Cricbuzz match link.
- `500 Server Error`: If scraping fails or Cricbuzz is down.

---
*Last Updated: April 8, 2026*
