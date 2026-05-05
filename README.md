# 🎰 Repo Roulette

> A playful developer tool that spins a slot‑machine to reveal a random GitHub repository based on your custom filters.

*Inspired by a prompt from [roadmap.sh](https://roadmap.sh).*

![Repo Roulette Interface](https://img.shields.io/badge/UI-Glassmorphic-6366f1?style=flat-square) ![React](https://img.shields.io/badge/Tech-React_JSX-20232a?style=flat-square&logo=react)

## ✨ Features

- **Premium Interface**: A modern, responsive dark-themed design featuring glassmorphism (`backdrop-filter`) and smooth micro-animations.
- **Robust Filtering**: Easily find what you're looking for by filtering with interactive pills for Language, Topic, Star count, and Creation Date.
- **Slot Machine Animation**: Experience a fun, rapid-cycling slot machine effect as the app searches for your random repository.
- **Detailed Repo Cards**: View repository details instantly, including the owner's avatar, language, stars, forks, open issues, and top topics.
- **Collapsible Sidebar**: Save and bookmark your favorite repositories to a convenient side drawer (persisted in your browser's `localStorage`).
- **Quick Actions**: Easily jump to the repository on GitHub or quickly copy the clone URL to your clipboard, confirmed by elegant toast notifications.

## 🚀 Tech Stack

- **HTML5 & Vanilla CSS**: Utilizing modern CSS variables, Flexbox, Grid, and keyframe animations.
- **React (CDN)**: Leveraging React for state management and component structure.
- **Babel Standalone**: Allowing the use of clean JSX syntax directly in the browser without a build step.
- **Fonts & Icons**: Inter and Outfit from Google Fonts, and [Phosphor Icons](https://phosphoricons.com/) for beautiful UI iconography.

## 🛠️ Usage

Because this app uses Babel to compile JSX on the fly, you **must run it through a local web server** (opening the HTML file directly via `file://` will cause CORS policy errors when Babel tries to load `app.js`).

1. Open a terminal in the project directory.
2. Start a local server. For example, using Python:
   ```bash
   python -m http.server 8080
   ```
   Or using Node/npm:
   ```bash
   npx serve
   ```
3. Navigate to `http://localhost:8080` in your web browser.
4. Select your filters and hit **Spin the Wheel** to discover hidden gems!

## ⚠️ GitHub API Rate Limiting

This application relies on the GitHub REST API (`/search/repositories`). Unauthenticated requests are subject to strict rate limiting (often 10 requests per minute). 

If you plan to spin frequently or experience empty results:
1. Generate a Personal Access Token on GitHub.
2. Open `app.js`.
3. Locate line `77` (`const token = '';`) and insert your token.
4. Refresh the page to spin without limits.