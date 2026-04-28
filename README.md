# CyberWatch

An AI-powered cybersecurity news curator. Fetches and analyzes the latest infosec news using the Anthropic API and presents it in a clean, filterable dashboard.

## Tech Stack

- **Backend:** Go
- **Frontend:** React + Vite
- **AI:** Anthropic Claude API
- **Containerization:** Docker & Docker Compose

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

### Docker (Recommended)
1. Create a `.env` file in the `backend` folder with your Anthropic API key
2. Run the application:
```bash
   docker-compose up --build
```
3. Open `http://localhost:5173` for the frontend
4. Backend API is available at `http://localhost:8080`

### Manual Setup

#### Backend
1. Navigate to the `backend` folder
2. Create a `.env` file with your Anthropic API key
3. Run the server:
```bash
   go run main.go
```

#### Frontend
1. Navigate to the `frontend` folder
2. Install dependencies:
```bash
   ndocker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── main.go
│   ├── go.mod
│   └── .env
├── frontend/
│   ├── Dockerfile
│   ├── src/
│   │   └── App.jsx
│   └── package.json
└── README.mdtp://localhost:5173`

## Project Structure
cyberwatch/
├── BackEnd/
│   ├── main.go
│   ├── go.mod
│   └── .env
└── frontend/
└── src/
└── App.jsx