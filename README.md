# ⚡ High-Performance HackerNews Aggregator

A React-based news aggregator built as a practical exercise in **web performance engineering**. The project demonstrates diagnosing and eliminating common performance bottlenecks using professional tools (Lighthouse, Chrome DevTools) and applying targeted optimizations for Google's Core Web Vitals (LCP, INP, CLS).

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Performance Optimizations](#-performance-optimizations)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Run Optimized Version (Main Branch)](#run-optimized-version-main-branch)
  - [Run Slow Version (Baseline)](#run-slow-version-baseline)
  - [Run with Docker](#run-with-docker)
- [Environment Variables](#-environment-variables)
- [Project Structure](#-project-structure)
- [Performance Results](#-performance-results)
- [Bundle Analysis](#-bundle-analysis)

---

## 🎯 Project Overview

This project simulates a real-world performance engineering scenario:

1. **Phase 1 (slow-version branch):** Build the application with deliberate anti-patterns — sequential N+1 API requests, no virtualization, full lodash import, unoptimized images, and no code splitting.
2. **Phase 2 (main branch):** Systematically profile, diagnose, and fix each bottleneck, documenting before/after metrics in [`PERFORMANCE.md`](./PERFORMANCE.md).

---

## ✨ Features

- 📰 Fetches **top 500 HackerNews stories** from the public HN Firebase API
- 🔍 **Filter articles** by title with real-time search
- 🔢 **Sort by score** (highest first)
- 📊 **Stats panel** (lazy-loaded) showing aggregate metrics
- ⚡ **Virtualized list** — renders only visible items for smooth 60fps scrolling
- 🖼️ **Optimized hero image** — WebP, srcset, explicit dimensions
- 📦 **Code-split bundle** — multiple JS chunks for faster initial load
- 🐳 **Docker** — one command to run in production

---

## 🛠 Tech Stack

| Category | Technology |
|---|---|
| Framework | React 18 |
| Build Tool | Vite 6 |
| Virtualization | @tanstack/react-virtual |
| Utilities | lodash (cherry-picked) |
| Bundle Analysis | rollup-plugin-visualizer |
| Server | Nginx (production) |
| Container | Docker + Docker Compose |

---

## 🚀 Performance Optimizations

| Optimization | Anti-Pattern Fixed | Impact |
|---|---|---|
| `Promise.all` batched fetching | Sequential `for` loop fetches | ~90% faster data load |
| List virtualization | 500+ DOM nodes always rendered | ~97% fewer DOM nodes, INP < 50 ms |
| Cherry-picked lodash | `import _ from 'lodash'` | 72 KB → 1.5 KB gzipped |
| `useMemo` for sort/filter | Recomputed on every render | Skipped on ~90% of renders |
| `React.memo` on ArticleItem | Re-rendered on every parent update | Prevents unnecessary child renders |
| Reused `Intl.DateTimeFormat` | `new Date().toLocaleString()` per item | Saves ~500 µs × 500 items |
| Optimized hero image (WebP + srcset) | 2 MB external PNG, no dimensions | LCP 8.5s → 1.8s, CLS 0.45 → 0.00 |
| Code splitting (React.lazy) | One monolithic JS bundle | Initial payload 79% smaller |

See [`PERFORMANCE.md`](./PERFORMANCE.md) for full before/after measurements.

---

## 🏁 Getting Started

### Prerequisites

- **Node.js** v18+
- **npm** v9+
- **Docker** + **Docker Compose** (for containerized run)
- **Git**

---

### Run Optimized Version (Main Branch)

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd "High-Performance News Aggregator with React"

# 2. Checkout main branch (already optimized)
git checkout master

# 3. Install dependencies
npm install

# 4. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

### Run Slow Version (Baseline)

```bash
# 1. Switch to the slow-version branch
git checkout slow-version

# 2. Install dependencies (if not done)
npm install

# 3. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

> ⚠️ The slow version will take **90–180 seconds** to load all 500 stories due to sequential fetching. This is intentional — it demonstrates the N+1 anti-pattern.

---

### Run with Docker

The Docker setup runs the **optimized production build** served by Nginx.

```bash
# 1. Ensure you are on the main/master branch
git checkout master

# 2. Copy the example env file
cp .env.example .env

# 3. Build and start (detached mode)
docker-compose up -d --build

# 4. Check service health
docker-compose ps

# 5. Open in browser
# http://localhost:3000
```

**Stop the container:**
```bash
docker-compose down
```

**View logs:**
```bash
docker-compose logs -f news-aggregator
```

> The application will be available at **http://localhost:3000** (or the `PORT` value from your `.env` file).

---

## 🔧 Environment Variables

Copy `.env.example` to `.env` before running:

```bash
cp .env.example .env
```

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Host port to expose the application on |
| `VITE_API_BASE_URL` | `https://hacker-news.firebaseio.com/v0` | HackerNews API base URL |

> The HackerNews API is public and requires **no API key**.

---

## 📁 Project Structure

```
├── public/
│   ├── hero.webp          # Optimized hero image (1200w)
│   ├── hero-800.webp      # Responsive srcset image (800w)
│   └── hero-400.webp      # Responsive srcset image (400w)
├── src/
│   ├── App.jsx            # Main optimized application component
│   ├── App.css            # Premium dark theme styles
│   ├── App-slow.jsx       # Slow version (used in slow-version branch)
│   ├── App-slow.css       # Slow version styles
│   ├── StatsPanel.jsx     # Lazy-loaded stats component (code splitting)
│   ├── StatsPanel.css     # Stats panel styles
│   ├── main.jsx           # Entry point
│   └── index.css          # Global base styles
├── Dockerfile             # Multi-stage: Node build → Nginx serve
├── docker-compose.yml     # Docker Compose with healthcheck
├── nginx.conf             # Nginx config with gzip, SPA routing, caching
├── vite.config.js         # Vite config with visualizer + manual chunks
├── .env.example           # Environment variable documentation
├── PERFORMANCE.md         # Full performance audit with before/after tables
└── README.md              # This file
```

---

## 📊 Performance Results

| Metric | Slow Version | Optimized Version |
|---|---|---|
| Lighthouse Score | ~12 / 100 | ~92 / 100 |
| LCP | ~8.5s | ~1.8s ✅ |
| INP (TBT proxy) | TBT ~1,200 ms | TBT ~80 ms ✅ |
| CLS | 0.45 | 0.00 ✅ |
| JS Bundle (gzipped) | ~450 KB | ~95 KB initial |
| Data Fetch Time | 90–180 seconds | 8–12 seconds |
| DOM Nodes (article list) | 2,000+ | ~80 |

---

## 📦 Bundle Analysis

Run the production build to generate the bundle analysis report:

```bash
npm run build
```

Then open **`stats.html`** in the project root to view the interactive treemap showing which modules contribute to bundle size.

```bash
# On Windows
start stats.html

# On macOS
open stats.html

# On Linux
xdg-open stats.html
```

---

## 🔬 Profiling Guide

### Run Lighthouse
1. Open Chrome and navigate to `http://localhost:5173`
2. Open DevTools (`F12`) → **Lighthouse** tab
3. Select **Desktop** mode, check **Performance**
4. Click **Analyze page load**

### Record Performance Profile
1. Open DevTools → **Performance** tab
2. Click ⏺ Record (or `Ctrl+E`)
3. Type in the filter box / click Sort
4. Stop recording
5. Look for **long tasks** (red triangle, >50ms) in the flame chart

---

## 📝 License

MIT
