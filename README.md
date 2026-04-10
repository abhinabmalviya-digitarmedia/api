# 🏏 Universal Categorical Cricbuzz Scraper

A high-performance Node.js API that provides targeted data extraction from Cricbuzz. Unlike generic scrapers, this API detects the URL intent and returns optimized JSON responses.

## 🚀 Key Improvements

- **Zero Data Overlap**: Response size is minimized by sending only the data requested by the URL type.
- **Strict ID Matching**: Prevents scores from background matches (top-bar match strip) from leaking into your requested match data.
- **Categorical Routing**: 
  - `Scores`: For real-time ticker updates.
  - `Overs`: For ball-by-ball UI/Graphs.
  - `Scorecard`: For full manual match analysis.
  - `Commentary`: For live text update feeds.

## 🛠 Tech Stack
- **Node.js**: Event-driven runtime.
- **Cheerio**: Robust DOM selector Engine.
- **Axios**: HTTP client with custom user-agents.
- **Node-Cache**: In-memory caching layer.

## 📦 How to Use
1. Install dependencies: `npm install`
2. Start server: `node index.js`
3. Request format: `GET /api/match?url=<Cricbuzz_URL>`

## 📁 Logic Division
- `lib/parser.js`: Contains specialized logic for `parseScorecard` and `parseCommentary`.
- `lib/urlUtils.js`: Categorizes URLs into `score`, `overs`, `scorecard`, or `commentary`.
- `lib/jsonParser.js`: Handles recursive pagination for infinite scrolls or long matches.

---
© 2026 - Optimized for MintX Android App.
