# Takehome Rickover

Rickover, Substrate's application tracking system.

## Time tracking
00:00-00:30: Reading notion doc about Substrate's workflow and understanding app/stips

00:30-01:15: Jamming on best way to present workflow data. Decided on a Kanban-board style process display

01:15-02:00: Making a first-iteration UI and iterating to make it better

02:00-02:30: Find that the Kanban board is not effective at capturing next steps

02:30-03:00: Revamp the UI to be an inbox-style list and rewrite states more granular than stages

03:00-04:00: Make new UI and iterate

04:00-06:00: Make detail page and stips workflow and polish UI.

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **pnpm** (package manager)

If you don't have pnpm installed, you can install it globally with:
```bash
npm install -g pnpm
```

## Setup

### 1. Install Dependencies

Install all project dependencies using pnpm:

```bash
pnpm install
```

### 2. Run the Development Server

Start the development server:

```bash
pnpm run dev
```

The application will be available at `http://localhost:5173`.

## Available Scripts

- `pnpm run dev` - Start the development server
- `pnpm run build` - Build the application for production
- `pnpm run preview` - Preview the production build locally
- `pnpm run mock:json` - Generate mock applications JSON file
