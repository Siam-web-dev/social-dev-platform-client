# ImpactLink — Social Development Events Platform

A community-driven web application where people can discover, organize, and join local social development initiatives such as neighborhood cleanups, tree plantations, donation drives, and educational workshops.

## What This Web App Does

- **Home Page (`/`):** Highlights the platform mission, key features, 6 recent upcoming events, a community photo gallery, and a newsletter signup section.
- **Browse Upcoming Events (`/events`):** Lists upcoming community events in a responsive grid with category filters (`Cleanup`, `Plantation`, `Donation`, `Education`, `Other`) and pagination.
- **Event Details & Join (`/events/[id]`):** Shows event description, date/time, location, organizer info, and live volunteer count. Logged-in users can join an event with one click.
- **Authentication (`/login`, `/register`):** Supports Email & Password sign-in/registration as well as Google sign-in.
- **Create Event (`/create-event`):** Private page for logged-in users to publish a new future-dated event with a live thumbnail preview.
- **Manage Events (`/manage-events`):** Private dashboard where organizers can edit (`/manage-events/[id]/edit`) or delete events they created.
- **Joined Events (`/joined-events`):** Private page showing all events the logged-in user has joined.

## Tech Stack

- **Frontend:** Next.js (App Router), React, Tailwind CSS, HeroUI
- **Auth:** Better Auth (Email/Password, Google OAuth, JWT)
- **Database & API:** MongoDB + Express/Node backend API (proxied via `/api/backend/*`)

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
