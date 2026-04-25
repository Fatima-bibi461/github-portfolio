# ⚡ GitHub Portfolio Generator

A production-ready **MERN stack** application that fetches GitHub user data and generates a customizable, themeable portfolio website.

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS, React Router DOM, Axios |
| Backend | Node.js, Express.js, Mongoose ODM |
| Database | MongoDB |
| External API | GitHub REST API v3 |
| Architecture | MVC + Service Layer |

---

## 📁 Project Structure

```
github-portfolio/
├── client/          # React frontend (Vite)
│   └── src/
│       ├── components/
│       │   ├── common/      # Navbar, Footer
│       │   ├── ui/          # Loader, ErrorMessage, Badge, SkeletonCard
│       │   └── portfolio/   # UserProfileCard, RepoCard, RepoList, StatsDashboard, ThemeSwitcher
│       ├── context/         # AppContext (global state via useReducer)
│       ├── hooks/           # useGitHub
│       ├── pages/           # Home, Generate, Preview, Portfolio
│       ├── services/        # api.js (Axios), githubService.js
│       └── utils/           # formatNumber, getLanguageColor, downloadFile
│
└── server/          # Express backend
    └── src/
        ├── config/          # db.js (MongoDB), github.js (Axios instance)
        ├── controllers/     # userController, repoController, portfolioController
        ├── middleware/       # errorMiddleware, rateLimiter, logger
        ├── models/          # User, Repo, Portfolio (Mongoose schemas)
        ├── routes/          # userRoutes, repoRoutes, portfolioRoutes
        ├── services/        # githubService.js, portfolioBuilder.js
        └── utils/           # apiResponse, sanitizeUsername, isFresh
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- GitHub Personal Access Token *(optional, but avoids rate limits)*

---

### 1. Clone the repository

```bash
git clone https://github.com/yourname/github-portfolio.git
cd github-portfolio
```

---

### 2. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/github_portfolio
GITHUB_TOKEN=ghp_your_token_here   # optional
CLIENT_URL=http://localhost:5173
```

Start the server:

```bash
npm run dev
```

Server runs at: `http://localhost:5000`

---

### 3. Frontend setup

```bash
cd ../client
npm install
```

Start the dev server:

```bash
npm run dev
```

App runs at: `http://localhost:5173`

> The Vite dev server proxies `/api/*` → `http://localhost:5000` automatically. No extra config needed.

---

## 🌐 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/user/:username` | Fetch GitHub user profile |
| `GET` | `/api/repos/:username` | Fetch top 6 non-forked repos sorted by stars |
| `POST` | `/api/portfolio` | Generate and save portfolio (body: `{ username, theme, customBio }`) |
| `GET` | `/api/portfolio/:username` | Retrieve saved portfolio |
| `GET` | `/health` | Server health check |

### Response format (all endpoints)
```json
{
  "success": true,
  "message": "User profile fetched successfully",
  "data": { ... }
}
```

---

## 🎨 Available Themes

| Theme | Description |
|-------|-------------|
| `dark` | GitHub-inspired dark (default) |
| `light` | Clean white/light |
| `ocean` | Deep navy with cyan accents |
| `forest` | Dark green with nature tones |
| `sunset` | Warm orange/amber palette |

---

## 🔄 Data Flow

```
User enters username
        ↓
Frontend → GET /api/user/:username
        ↓
Backend checks MongoDB cache (10 min TTL)
        ↓
  Hit: returns DB doc
  Miss: calls GitHub API → normalizes → upserts DB → returns
        ↓
Frontend → GET /api/repos/:username  (same cache pattern)
        ↓
User selects theme, optionally edits bio
        ↓
Frontend → POST /api/portfolio
        ↓
Backend builds portfolio JSON + full HTML string
        ↓
Saves to MongoDB Portfolio collection
        ↓
Returns portfolio with generatedHtml
        ↓
Frontend renders iframe preview
User can download .html or share /portfolio/:username
```

---

## ⚙️ Key Design Decisions

- **In-memory cache** (5 min TTL) on top of MongoDB (10 min TTL) to minimize GitHub API calls
- **Rate limiting** — 50 requests per 15 minutes per IP
- **GitHub token** loaded from `.env`, never exposed to the frontend
- **Top repos** = non-fork repos sorted by ⭐ DESC, limited to 6
- **Context API + useReducer** — no Redux; keeps state management lightweight
- **All API calls** live in `services/api.js` — no direct axios calls in components

---

## 🏗️ Build for Production

### Backend
```bash
cd server
npm start
```

### Frontend
```bash
cd client
npm run build
# Output: client/dist/
```

Deploy `client/dist/` to Netlify/Vercel and `server/` to Railway/Render/Fly.io.

---

## 🔑 GitHub Token

Generate a token at: https://github.com/settings/tokens

Scopes needed: `public_repo` (read-only is fine)

Without a token: 60 requests/hour per IP
With a token: 5,000 requests/hour

---

## 📄 License

MIT — free to use, modify, and distribute.
