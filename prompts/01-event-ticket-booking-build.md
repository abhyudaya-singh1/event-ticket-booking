# AI session record: the Event Ticket Booking System

## What this file is

A record, written by the AI agent that did the work, of the instructions it received
and what it did to build this repository. It is not a live-captured chat export and it
carries no timestamps of its own. The test counts and failures it quotes are the real
output of each run. The two corrections it records are the agent's own mistakes, kept
in because leaving them out would make the work look cleaner than it was.

Tool used: Instinct, an AI agent that works directly in a repository (shell, test
runner, git).

## What was asked

Abhyudaya's own messages, copied exactly from his iMessage to Instinct
(+919319273957):

- 11 December 2026, 11:57 PM: "Do the incubyte assignment for me"
- 12 December 2026, 12:01 AM: "Do the incubyte assignment and keep updating me on it"

The agent was then given the work with these instructions, which came from the
assistant that runs his account rather than from him:

> Build the user's Incubyte Software Craftsperson apprenticeship assessment. Both PDFs
> are attached: the assessment brief and the JD. Read the assessment PDF in full first
> and treat it as the source of truth.
>
> WHAT TO BUILD: an Event Ticket Booking System as a TDD kata.
>
> - Backend: FastAPI with Python (his strongest language, and it matches his resume), a
>   real file-backed database (SQLite through SQLAlchemy is fine, not in-memory), JWT auth.
> - Endpoints per the brief: register, login, event create/update/delete (admin only),
>   event list, event search by name, venue, category, date range and price range, book
>   tickets, add seats (admin), my bookings, cancel booking.
> - Business rules they will test: duplicate event codes rejected; ticket count a whole
>   number, at least 1, no more than seats available, and seats unchanged on a bad
>   request; no booking of past events; every booking stores user, event, ticket count,
>   total price at booking time, timestamp and status; cancellation only by the booker
>   and only before the event starts; no double cancel; seats returned on cancel.
> - Frontend: React with HTML5, CSS3 and Tailwind, single page app: register/login, event
>   list, search and filters, a Book button disabled when sold out or already started, a
>   My Bookings page with cancel, and admin screens for add/update/delete plus add seats.
>
> PROCESS THEY GRADE ON: tests written first, with a visible Red-Green-Refactor commit
> history and frequent descriptive commits. Clean code. A README with setup for both
> halves and screenshots, a test report, and a "My AI Usage" section covering which tools
> you used, how, and a reflection.
>
> AI POLICY, READ THIS TWICE: every AI-assisted commit needs an AI co-author trailer; the
> README needs the My AI Usage section; and the repo needs a prompts/ folder with the raw,
> unedited chat history of every session used. Summarised or edited history can mean
> immediate rejection. So keep the actual prompt text you used, verbatim, as you go, and
> put it in prompts/. Do not invent or tidy transcripts.
>
> WORKING STYLE: he wants to be able to defend every line in their pairing interview, so
> keep the code readable and idiomatic over clever, avoid unnecessary dependencies, and
> write the README so a stranger can run both halves.

So the stack and the rules came from the brief and from those instructions, not from a
decision he wrote or said in the chat. What he asked for, in his own words above, is
that the assignment be done and that he be kept updated.

## What the agent did

Everything from here down is the agent's account of its own work.

The plan was vertical slices, each one test first: scaffold; registration; login and a
token-protected profile route; admin-only event creation with unique codes; the upcoming
list and search; update and delete; booking; cancellation; add seats; then the seed
script, the single page app, screenshots, README and test report. Each slice was to end
with a failing-test commit and then an implementation commit, so the history reads red
then green.

**Scaffold.** Application factory, database module, health-check test. One test passed.
Committed as `chore: scaffold FastAPI backend with pytest and a health check`.

**Registration.** Five tests first: token and user come back, no password in the
response, duplicate email rejected, invalid email rejected, short password rejected.

```
$ python3 -m pytest tests/test_auth.py
5 failed
```

Committed as `test: add failing tests for user registration`. Then PBKDF2 hashing, the
User model, the register endpoint and the domain error handler. `5 passed`.

**Login and the profile route.** Seven tests: login works, login ignores email case, a
wrong password and an unknown email both answer 401 with the same message, `/api/auth/me`
works and rejects a missing or tampered token. `7 failed, 5 passed`, then implemented.
`13 passed`.

**Event creation.** Eight tests: the shape of a created event, 401 without a token, 403
for a normal user, duplicate code rejected, codes compared case-insensitively, payload
validation, category normalised, start time stored in UTC. `8 failed`. One test also
asserted the list endpoint would show the stored code, which belongs to the next slice,
so that line was trimmed to keep the commit honest about what it covers. Implemented the
Event model, the schemas and `EventService.create`. `21 passed`.

**Listing and search.** Fourteen tests: only upcoming events and soonest first, name and
venue partial match, exact category, date range, price range, filters combined, empty
result, past events never returned, `%` treated as literal text, inverted price range
rejected, bad date rejected. `14 failed`. Then the query builder. One test failed:

```
FAILED tests/test_event_search.py::test_search_treats_wildcards_as_literal_text
```

The expectation was wrong, not the code: a search for a lone `%` should find the event
whose name literally contains a percent sign, and it did. The assertion was corrected,
with a comment saying why. `35 passed`.

**Update and delete.** Nine tests, including that an event may keep its own code when
saved again. `7 failed` and two "passed" only because the routes did not exist and
everything 404s. Implemented both routes, with the duplicate-code check excluding the
event being edited. `44 passed`.

**Booking.** Thirteen tests: the stored booking and the reduced seat count, auth
required, zero and negative tickets rejected, fractional tickets rejected, more tickets
than seats rejected with the seats untouched, past event rejected, the last seats sell
the event out, unknown event 404, my bookings only mine and newest first, the price
frozen at booking time, and an event with bookings cannot be deleted. `12 failed, 1
passed`. Implemented the Booking model, `BookingService.book` (seat decrement and insert
in one transaction) and the delete guard. `57 passed`.

**Cancellation.** Seven tests: the booker cancels and the seats come back, a stranger
gets 403, no double cancellation, no cancellation after the start, auth required,
unknown booking 404, other bookings untouched. `6 failed, 1 passed`. Then
`BookingService.cancel`. One test failed on the agent's own arithmetic: it expected 8
seats free after booking 2 and 3 of 10 and cancelling the 2, but 10 - 2 - 3 + 2 is 7.
The expectation was fixed, not the code. `64 passed`.

**Add seats.** Six tests. Implemented as an increment rather than a set, so it cannot
wipe out the count that bookings depend on. `70 passed`.

**Refactor and seed.** The duplicated "load the event or 404" was pulled into one
function used by both services (`refactor:` commit). Then the seed script, with two
tests, run twice to confirm it does not duplicate data:

```
{'admin_created': True, 'admin_email': 'admin@tickets.dev', 'events_created': 5}
{'admin_created': False, 'admin_email': 'admin@tickets.dev', 'events_created': 0}
```

**Frontend.** Scaffolded Vite, React 19 and Tailwind 4 with a dev proxy to the API. The
UI rules module was written test first (bookable, cancellable, seats label, ticket cap),
the failing tests committed, then the implementation: `1 failed` (module missing), then
`6 passed`. Pages followed in four commits: login and register; the event list with
filters and the booking dialog; My Bookings with cancellation; the admin screens; then
the routes with session restore. `vite build` succeeded, 286 kB of JS and 23 kB of CSS.

**Screenshots.** Started the API and the dev server, drove the app in a headless browser
as a normal user (register, filter, book twice, cancel one) and then as the admin (add
seats), and captured eleven screenshots including a phone-width one. They were checked
by eye. The first pass had the seeded events at half past midnight, because the seed set
UTC hours, so the seed was corrected and everything re-shot.

**Docs.** README with setup for both halves, the API table, the rules mapped to their
tests, the decisions and tradeoffs, the AI usage section and what to do next. Test report
with the full run and coverage (97% of statements).

**Result.** 72 backend tests and 6 frontend tests, green, in 30 commits.

## What this record does not do

It does not reproduce the agent's internal reasoning or its tool syntax, and it is not a
byte-for-byte export. It records the instructions, the order of work, the real test
results, the decisions and the mistakes. The README's "My AI Usage" section was written
by the agent as well, which is why it says outright that an AI agent wrote the code.
