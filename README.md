# Ticketbox · Event Ticket Booking System

A full-stack event ticket booking application built as a TDD kata for the Incubyte
Software Craftsperson apprenticeship.

Users register, browse and search upcoming events, book tickets and cancel their
bookings. Administrators create, edit and delete events and add seats.

![Event list](screenshots/03-events.png)

## What is in here

```
backend/     FastAPI + SQLAlchemy + SQLite API, with the test suite
frontend/    React + Tailwind single page application
docs/        test report
prompts/     the agent's record of what it was asked and what it did
screenshots/ captures of the running application
```

## Running it locally

Two terminals: the API on port 8000, the SPA on port 5173.

### Backend

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
python -m app.seed            # creates the admin account and 5 sample events
uvicorn app.main:app --reload --port 8000
```

The database is a real SQLite file at `backend/data/app.db`, created on first run.
Set `DATABASE_URL` to point somewhere else, and `SECRET_KEY` to a long random string
before deploying.

`python -m app.seed` prints the admin it created. The defaults are
**admin@tickets.dev / Admin@12345**; override them with `ADMIN_EMAIL` and
`ADMIN_PASSWORD`. They are demo credentials, not something to ship.

Interactive API docs: <http://127.0.0.1:8000/docs>.

### Frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

The dev server proxies `/api` to `http://127.0.0.1:8000`, so there is no CORS setup
and no configuration needed. For a build served from a different origin, set
`VITE_API_URL` (see `.env.example`) and `CORS_ORIGINS` on the backend.

## The front end

React 19 and Tailwind 4, no component library, no animation library. The design is
plain-spoken: warm paper, near-black ink, one accent, and nothing decorative that does
not carry information.

**One token layer.** Every colour, type step, radius, shadow and easing curve is declared
once in `frontend/src/index.css` under `@theme`, so the utilities the components use
(`bg-paper`, `text-ink-muted`, `shadow-raised`, `rounded-card`, `ease-out-strong`) are
the design system rather than scattered values. The palette is warm paper (`#f5f2ed`),
ink (`#191512`) and a single rust accent (`#a83f1c`).

**The accent does one job.** It marks the action that commits something: Confirm
booking. Everything else that matters is ink on paper, which keeps the screen calm and
makes the accent mean something when it appears. Active navigation, category labels and
small eyebrows use it at low volume.

**Type and spacing.** Six type steps with leading and tracking set per step. Headings
tighten as they grow (`-0.02em`), body copy stays near 65 characters, and numbers use
tabular figures so prices and dates do not jitter between rows.

**Surfaces, not borders.** Cards are white on paper, separated by a soft two-layer
shadow. Hairlines appear only where a control needs an edge: inputs, the list divider.
No gradients, no emoji, no drop shadow on everything.

**Every control has every state.** Hover, `:focus-visible` (a 2px accent ring with an
offset, never removed), `:active` (a 0.97 press scale), disabled, and loading with an
in-button spinner and `aria-busy`. The event list has a skeleton state, an empty state
with a way out, and an inline error. A failed booking reports itself inside the dialog
instead of closing it.

**Motion only where it earns its place.** Entrances use a strong ease-out curve,
`cubic-bezier(0.23, 1, 0.32, 1)`, over 200-260ms. Exits are faster than entrances. Only
`transform` and `opacity` animate. Cards stagger in 40ms apart, once, and never block
interaction; press feedback is 140ms. `prefers-reduced-motion` keeps the fades and drops
the movement and the press scale.

**Accessibility.** The booking dialog is a native `<dialog>` opened with `showModal()`,
so the focus trap, Escape, the inert background and the backdrop are the platform's job
rather than hand-rolled code. Every input has a label, icon-only controls have an
`aria-label`, the ticket stepper is keyboard reachable, and text meets 4.5:1 against its
background.

**It holds at phone width.** One column below `sm`, the header collapses to the mark and
the navigation, and the rarely used half of the filters sits behind a "More filters"
disclosure so the first screen is events rather than a wall of inputs.

What I deliberately did not add: an animation library (CSS covers every case here), a
component library (the only real primitive needed was a dialog, and `<dialog>` is one),
and a state library (three screens do not need one).

## API

All routes are prefixed with `/api`. Everything except register and login needs
`Authorization: Bearer <token>`.

| Method | Path | Who | What |
| --- | --- | --- | --- |
| POST | `/auth/register` | anyone | Create an account, returns a token |
| POST | `/auth/login` | anyone | Exchange email and password for a token |
| GET | `/auth/me` | signed in | The current user, used to restore a session |
| GET | `/events` | signed in | Upcoming events, soonest first |
| GET | `/events/search` | signed in | Filter by `name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, `max_price` |
| POST | `/events` | admin | Create an event |
| PUT | `/events/{id}` | admin | Replace an event's details |
| DELETE | `/events/{id}` | admin | Delete an event |
| POST | `/events/{id}/add-seats` | admin | `{ "seats": 50 }` |
| POST | `/events/{id}/book` | signed in | `{ "tickets": 2 }` |
| GET | `/bookings/me` | signed in | My bookings, newest first |
| POST | `/bookings/{id}/cancel` | the booker | Cancel a booking |

`/auth/me` is the one route beyond the brief: the SPA stores its token in
`localStorage` and needs a way to check it after a reload.

## The rules, and where they live

| Rule | Where | Test |
| --- | --- | --- |
| Event codes are unique, compared case-insensitively | `EventService.create/update` plus a unique index | `test_event_codes_must_be_unique`, `test_event_codes_are_compared_case_insensitively` |
| Tickets are a whole number, at least 1 | `BookingCreate.tickets` | `test_booking_rejects_a_ticket_count_below_one`, `..._a_fractional_ticket_count` |
| Never more tickets than seats, seats unchanged on rejection | `BookingService.book` | `test_booking_more_tickets_than_available_is_rejected_and_leaves_seats_alone` |
| No booking of an event that has started | `BookingService.book` | `test_booking_a_past_event_is_rejected` |
| A booking stores user, event, tickets, total price, timestamp, status | `Booking` model | `test_booking_returns_the_stored_booking_and_reduces_seats` |
| Total price uses the price at booking time | prices copied onto the booking | `test_a_booking_keeps_the_price_from_the_time_it_was_made` |
| Only the booker can cancel, only before the start | `BookingService.cancel` | `test_another_user_cannot_cancel_a_booking`, `test_a_booking_cannot_be_cancelled_once_the_event_has_started` |
| No double cancellation, seats returned once | `BookingService.cancel` | `test_a_booking_cannot_be_cancelled_twice` |

## Design decisions

**A file-backed SQLite database, not in-memory.** The brief rules out in-memory
storage. Tests point the same code at a temporary file database, so they exercise
the real storage engine instead of a fake.

**Prices are whole rupees (integers).** Integer money makes `ticket_price × tickets`
exact, with no float rounding and no decimal type that SQLite does not really have.
A real ticketing system would store minor units and a currency.

**Timestamps are UTC everywhere.** SQLite has no timezone support, so the database
holds naive UTC and the API always serialises with a `Z`. The browser converts to
local time. One test pins the round trip for an IST input.

**The seat decrement and the booking row commit together.** A rejected booking can
never leave seats missing, because nothing is written until every rule passes.

**Business rules live in services, not routers.** `EventService` and
`BookingService` raise small domain errors (`ConflictError`, `ForbiddenError`, ...)
that one exception handler turns into JSON, so the rules can be tested and read
without HTTP in the way.

**Booking history is protected.** Deleting an event that has bookings returns 409
instead of cascading, so a user's booking record cannot silently disappear.

**Passwords use PBKDF2-HMAC-SHA256 with a per-user salt.** It is in the standard
library, so there is no hashing dependency to keep patched, and the stored hash
records its work factor for a later upgrade.

**The frontend keeps its rules in one tested module.** `src/lib/events.js` decides
whether the Book and Cancel buttons are enabled, with unit tests, so the UI cannot
drift from what the API allows.

## Interpretations worth flagging

- The brief heads the event routes **"Events (Protected)"**, so `GET /events` and
  `GET /events/search` require a token. Listing publicly would be a one-line change.
- Search dates are inclusive calendar days interpreted in **UTC**, matching how the
  API reports start times.
- `PUT /events/{id}` replaces the whole event, including `seats_available`, which is
  why `add-seats` exists for the common case of only adding capacity.

## Tests

```bash
cd backend && pytest                 # 72 tests
cd frontend && npm test              # 6 unit tests for the UI rules
```

Backend coverage is 97% of statements (`pytest --cov=app`). The full run is recorded
in [docs/test-report.md](docs/test-report.md).

The suite covers the happy path for every endpoint plus the failures that matter:
duplicate codes, invalid payloads, wrong roles, missing tokens, tampered tokens,
overselling, booking a past event, cancelling someone else's booking, cancelling
twice, and filters that must not match.

## Screenshots

Desktop, 1440x900:

| | |
| --- | --- |
| ![Sign in](screenshots/01-login.png) | ![Create an account](screenshots/02-register.png) |
| ![Event list](screenshots/03-events.png) | ![Search and filters](screenshots/04-search-filter.png) |
| ![Booking dialog](screenshots/05-book-dialog.png) | ![Booking confirmed](screenshots/06-booking-confirmed.png) |
| ![My bookings](screenshots/07-my-bookings.png) | ![Cancelled booking](screenshots/08-booking-cancelled.png) |
| ![Admin](screenshots/09-admin.png) | ![Add seats](screenshots/10-admin-add-seats.png) |
| ![Empty state](screenshots/16-empty-state.png) | |

Phone, 390x844:

| | |
| --- | --- |
| ![Events on a phone](screenshots/11-mobile-events.png) | ![Filters on a phone](screenshots/15-mobile-filters.png) |
| ![Booking on a phone](screenshots/12-mobile-dialog.png) | ![Bookings on a phone](screenshots/13-mobile-bookings.png) |
| ![Admin on a phone](screenshots/14-mobile-admin.png) | |

## My AI Usage

**Which tools.** The code in this repository was written by an AI agent, Instinct,
working directly in the repository. It ran the tests and the git commands itself. No
Copilot, no in-editor autocomplete.

**How it was used.** He asked for the assignment to be done, in his own words quoted in
[prompts/01-event-ticket-booking-build.md](prompts/01-event-ticket-booking-build.md).
The stack (Python with FastAPI, React with Tailwind), the endpoints and the business
rules came from the brief and from the instructions the agent was given, which that file
also quotes. The agent worked in vertical slices: write the failing tests, run them to
show red, commit, implement until green, commit. The commit history is that rhythm, a
`test:` commit followed by a `feat:` commit, repeatedly.

**The interface redesign.** The first front end was functional and generic. The second
one was also built by the agent, at his direction, working from Emil Kowalski's public
design-engineering notes (his `skills` repository: emil-design-eng, apple-design,
animate, improve-animations, ui-cheatsheet, pick-ui-library, performance-cheatsheet and
learn-taste). What those notes changed here: a token layer instead of scattered utility
values; one accent reserved for the committing action; semi-transparent layered shadows
instead of a border around everything; real loading, empty and error states; motion with
a named purpose and a strong ease-out curve; `prefers-reduced-motion` handled rather than
ignored; and a native `<dialog>` so focus trapping and Escape are the platform's job. The
screenshots above are the result, at desktop and phone width.

**Reflection (written by the agent, not by him).** Writing the test first kept the work
honest: every slice had to prove itself against a red test before it counted, which
stopped the code from wandering. The decisions that needed a person were the ones a
model cannot settle on its own, such as what the brief means by "protected", how money
should be stored, and whether deleting an event should cascade. The other lesson was
scope: an AI will happily add a layer of abstraction, and the fix was usually deleting
it. Reviewing AI-written code closely enough to defend every line in a pairing
interview is real work, and it is the part that cannot be delegated.

## What I would do with more time

- Deploy both halves (the frontend on Vercel, the API on a small host with Postgres)
  and link the live URL.
- Move the seat decrement behind `SELECT ... FOR UPDATE` on Postgres, or a
  conditional `UPDATE ... WHERE seats_available >= :tickets`, so two simultaneous
  bookings cannot oversell the last seat.
- Refresh tokens and a logout that revokes a token server-side.
- Pagination on the event list and search.
- Integration tests that drive the SPA in a browser, instead of testing its rules
  as pure functions.
