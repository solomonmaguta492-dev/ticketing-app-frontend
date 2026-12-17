# TiketiHub (frontend)

TiketiHub is an event booking and ticketing platform for Nairobi. People can browse events, filter and search them, book tickets and manage their bookings. Admins can create, edit and delete events.

This repo is the React frontend. The API lives in [ticketing-backend](https://github.com/solomonmaguta492-dev/ticketing-backend).

## Live links

- Website: https://ticketing-app-frontend-roan.vercel.app
- API: https://ticketihub-backend.onrender.com
- API docs: https://ticketihub-backend.onrender.com/docs

The API runs on Render's free plan, so the first request after a quiet spell can take about a minute while it wakes up.

## Features

- Browse events, filter by category and search by title or venue
- Event details with tickets left and a ticket counter (1 to 10)
- Book tickets and see the total before confirming
- My bookings page with a cancel option
- Register and log in with email and password, or continue with Google
- Admin pages to list, create, edit and delete events
- Works on phones, tablets and laptops

## Tech stack

- React 19 with Vite
- React Router v7
- Tailwind CSS v4 (dark blue and orange theme)
- Firebase Authentication (email and Google sign-in)
- Mock Service Worker (MSW) for mock data in development and tests
- Vitest and React Testing Library
- ESLint
- GitHub Actions for tests, Vercel for hosting

## Run it on your computer

You need Node.js 22 or newer.

```bash
git clone https://github.com/solomonmaguta492-dev/ticketing-app-frontend.git
cd ticketing-app-frontend
npm install
cp .env.example .env
npm run dev
```

Then open http://localhost:5173.

### Environment variables

| Name | What it does |
| --- | --- |
| `VITE_API_URL` | Address of the backend, for example `http://127.0.0.1:8000` |
| `VITE_USE_MOCKS` | `true` uses fake data from MSW, `false` uses the real backend |

Never commit your `.env` file.

## Tests

```bash
npm run lint
npx vitest run
npx vitest run --coverage
```

There are 90 tests in 15 files, with about 88% line coverage. GitHub Actions runs lint and the tests on every pull request, and the check fails if coverage drops below 75%.

## Project structure

```
src/
  api/          calls to the backend (client, events, bookings)
  components/   Navbar, Footer, Layout, EventCard, ProtectedRoute, GoogleButton
  context/      AuthContext (who is logged in, admin check)
  mocks/        MSW handlers and sample data
  pages/        Home, EventDetails, BookEvent, MyBookings, Login, Register, AdminEvents, AdminEventForm, NotFound
  utils/        price and date formatting
  __tests__/    all tests
```

## Pages

| Path | Page | Who can see it |
| --- | --- | --- |
| `/` | Home, the list of events | Everyone |
| `/events/:id` | Event details | Everyone |
| `/login`, `/register` | Log in and sign up | Everyone |
| `/events/:id/book` | Book tickets | Logged-in users |
| `/my-bookings` | My bookings | Logged-in users |
| `/admin/events` | Manage events | Admins |
| `/admin/events/new` | Create an event | Admins |
| `/admin/events/:id/edit` | Edit an event | Admins |

## How we worked

- `main` holds the finished version, `development` holds work in progress, and every task gets its own `feature/...` branch.
- Every change goes in through a pull request with one approval and a green test check.
- Tasks were tracked on the GitHub project board.

## Team

| Name | Role |
| --- | --- |
| Solomon Maguta | Team lead, GitHub setup, backend core (events, bookings), CI and deployment |
| Bhakita | Authentication, Firebase and Google sign-in, API docs |
| Peter Mboya | Frontend core: setup, theme, layout, home and event pages, live API check |
| Korir | Booking pages, admin event pages, responsive check, READMEs and slides |

## What's next

- M-Pesa payments with the Safaricom Daraja STK push
- Email tickets with a QR code
- Event images uploaded straight from the admin page