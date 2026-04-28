# CyberWatch

An AI-powered cybersecurity news curator. Fetches and analyzes the latest infosec news using the Anthropic API and presents it in a clean, filterable dashboard.

## Tech Stack

- **Backend:** Go
- **Frontend:** React + Vite
- **AI:** Anthropic Claude API

## Features

- Fetches 8 recent cybersecurity news articles via AI web search
- Categorizes articles by type (Vulnerability, Breach, Malware, etc.)
- Color-coded severity ratings (Critical, High, Medium, Low)
- Click to expand articles for full summary, affected parties, and recommended action
- Links to original source articles
- Filter articles by severity
- Server-side caching to reduce API calls
- Rate limiting to prevent abuse
- Error handling for network and API failures

## Setup

### Backend
1. Navigate to the `BackEnd` folder
2. Create a `.env` file with your Anthropic API key:
3. Run the server:
```bash
   go run main.go
```

### Frontend
1. Navigate to the `frontend` folder
2. Install dependencies:
```bash
   npm install
```
3. Start the dev server:
```bash
   npm run dev
```

4. Open `http://localhost:5173`

## Project Structure
cyberwatch/
├── BackEnd/
│   ├── main.go
│   ├── go.mod
│   └── .env
└── frontend/
└── src/
└── App.jsx