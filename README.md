# Brand AI Platform

This is a full-stack platform built with React, Vite, and an Express backend to proxy Google Gen AI API calls securely.

## First Time Setup

1. Copy `.env.example` to `.env` and fill in your Gemini API Key:
   ```bash
   cp .env.example .env
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Development

Since this project uses an Express backend server and Vite middleware, start the dev environment using the unified `npm run dev` script:

```bash
npm run dev
```

The application will start on `http://localhost:3000`.

## Production Build

To build the static files and run them from the express server:
```bash
npm run build
npm run start
```
