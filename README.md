# ⚡ SmartBalancer — AI-Powered Load Balancer Simulator

![Preview](preview.png)

A full-stack web app that visualizes and compares traffic distribution across virtual servers using **Round Robin**, **Least Connections**, and an adaptive **AI mode** powered by pure-JS linear regression.

## Features

- **3 Load Balancing Algorithms** — Round Robin, Least Connections, and AI-predictive mode
- **Real-time Visualization** — Live server load charts and traffic flow animation
- **AI Mode** — Linear regression predicts optimal server selection based on historical load
- **Dockerized** — One command to run the full stack
- **REST API Backend** — Node.js API powering all balancing logic

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| AI Mode | Pure-JS Linear Regression |
| DevOps | Docker, Docker Compose |

## Quick Start

### With Docker (recommended)
```bash
docker-compose up --build
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

### Manual Setup
```bash
# Backend
cd backend
npm install
npm start

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

## Project Structure
```
smartbalancer/
├── frontend/          # React + Vite + Tailwind
├── backend/           # Node.js + Express API
└── docker-compose.yml
```

## How It Works

1. Virtual servers are initialized with random base loads
2. Incoming requests are distributed based on the selected algorithm
3. In **AI mode**, the system trains a linear regression model on past load data and predicts which server will handle the next request most efficiently
4. Charts update in real time showing load distribution across all servers
