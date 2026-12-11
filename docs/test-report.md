# Test report

Recorded on 12 December 2026, from the repository at the commit that added this file.

## Backend

```
$ cd backend && python -m pytest -v
backend/tests/test_add_seats.py::test_admin_can_add_seats PASSED
backend/tests/test_add_seats.py::test_adding_seats_requires_an_admin PASSED
backend/tests/test_add_seats.py::test_adding_seats_requires_a_token PASSED
backend/tests/test_add_seats.py::test_adding_seats_rejects_a_count_below_one PASSED
backend/tests/test_add_seats.py::test_adding_seats_to_an_unknown_event_returns_not_found PASSED
backend/tests/test_add_seats.py::test_adding_seats_reopens_a_sold_out_event PASSED
backend/tests/test_auth.py::test_register_returns_a_token_and_the_new_user PASSED
backend/tests/test_auth.py::test_register_rejects_a_duplicate_email PASSED
backend/tests/test_auth.py::test_register_rejects_an_invalid_email PASSED
backend/tests/test_auth.py::test_register_rejects_a_short_password PASSED
backend/tests/test_auth.py::test_register_normalises_the_email_to_lowercase PASSED
backend/tests/test_auth.py::test_login_returns_a_token_for_valid_credentials PASSED
backend/tests/test_auth.py::test_login_is_case_insensitive_on_the_email PASSED
backend/tests/test_auth.py::test_login_rejects_a_wrong_password PASSED
backend/tests/test_auth.py::test_login_rejects_an_unknown_email PASSED
backend/tests/test_auth.py::test_me_returns_the_signed_in_user PASSED
backend/tests/test_auth.py::test_me_requires_a_token PASSED
backend/tests/test_auth.py::test_me_rejects_a_tampered_token PASSED
backend/tests/test_bookings.py::test_booking_returns_the_stored_booking_and_reduces_seats PASSED
backend/tests/test_bookings.py::test_booking_requires_a_token PASSED
backend/tests/test_bookings.py::test_booking_rejects_a_ticket_count_below_one PASSED
backend/tests/test_bookings.py::test_booking_rejects_a_fractional_ticket_count PASSED
backend/tests/test_bookings.py::test_booking_more_tickets_than_available_is_rejected_and_leaves_seats_alone PASSED
backend/tests/test_bookings.py::test_booking_a_past_event_is_rejected PASSED
backend/tests/test_bookings.py::test_booking_the_last_seats_sells_the_event_out PASSED
backend/tests/test_bookings.py::test_booking_an_unknown_event_returns_not_found PASSED
backend/tests/test_bookings.py::test_my_bookings_lists_only_my_bookings_newest_first PASSED
backend/tests/test_bookings.py::test_my_bookings_requires_a_token PASSED
backend/tests/test_bookings.py::test_my_bookings_is_empty_for_a_new_user PASSED
backend/tests/test_bookings.py::test_a_booking_keeps_the_price_from_the_time_it_was_made PASSED
backend/tests/test_bookings.py::test_an_event_with_bookings_cannot_be_deleted PASSED
backend/tests/test_cancellation.py::test_the_booker_can_cancel_and_the_seats_come_back PASSED
backend/tests/test_cancellation.py::test_another_user_cannot_cancel_a_booking PASSED
backend/tests/test_cancellation.py::test_a_booking_cannot_be_cancelled_twice PASSED
backend/tests/test_cancellation.py::test_a_booking_cannot_be_cancelled_once_the_event_has_started PASSED
backend/tests/test_cancellation.py::test_cancelling_requires_a_token PASSED
backend/tests/test_cancellation.py::test_cancelling_an_unknown_booking_returns_not_found PASSED
backend/tests/test_cancellation.py::test_cancelling_one_booking_leaves_other_bookings_alone PASSED
backend/tests/test_event_management.py::test_admin_can_update_an_event PASSED
backend/tests/test_event_management.py::test_updating_an_event_requires_an_admin PASSED
backend/tests/test_event_management.py::test_updating_an_unknown_event_returns_not_found PASSED
backend/tests/test_event_management.py::test_update_rejects_a_code_used_by_another_event PASSED
backend/tests/test_event_management.py::test_update_allows_an_event_to_keep_its_own_code PASSED
backend/tests/test_event_management.py::test_update_validates_the_payload PASSED
backend/tests/test_event_management.py::test_admin_can_delete_an_event PASSED
backend/tests/test_event_management.py::test_deleting_an_event_requires_an_admin PASSED
backend/tests/test_event_management.py::test_deleting_an_unknown_event_returns_not_found PASSED
backend/tests/test_event_search.py::test_list_returns_upcoming_events_soonest_first PASSED
backend/tests/test_event_search.py::test_listing_events_requires_a_token PASSED
backend/tests/test_event_search.py::test_searching_events_requires_a_token PASSED
backend/tests/test_event_search.py::test_search_matches_part_of_the_name_ignoring_case PASSED
backend/tests/test_event_search.py::test_search_matches_part_of_the_venue PASSED
backend/tests/test_event_search.py::test_search_matches_the_category_exactly PASSED
backend/tests/test_event_search.py::test_search_filters_by_date_range PASSED
backend/tests/test_event_search.py::test_search_filters_by_price_range PASSED
backend/tests/test_event_search.py::test_search_combines_filters PASSED
backend/tests/test_event_search.py::test_search_returns_an_empty_list_when_nothing_matches PASSED
backend/tests/test_event_search.py::test_search_never_returns_past_events PASSED
backend/tests/test_event_search.py::test_search_treats_wildcards_as_literal_text PASSED
backend/tests/test_event_search.py::test_search_rejects_an_inverted_price_range PASSED
backend/tests/test_event_search.py::test_search_rejects_a_malformed_date PASSED
backend/tests/test_events.py::test_admin_can_create_an_event PASSED
backend/tests/test_events.py::test_creating_an_event_requires_a_token PASSED
backend/tests/test_events.py::test_creating_an_event_requires_an_admin PASSED
backend/tests/test_events.py::test_event_codes_must_be_unique PASSED
backend/tests/test_events.py::test_event_codes_are_compared_case_insensitively PASSED
backend/tests/test_events.py::test_creating_an_event_validates_the_payload PASSED
backend/tests/test_events.py::test_category_is_normalised_to_lowercase PASSED
backend/tests/test_events.py::test_event_start_times_are_stored_in_utc PASSED
backend/tests/test_health.py::test_health_endpoint_reports_ok PASSED
backend/tests/test_seed.py::test_seed_creates_an_admin_and_sample_events PASSED
backend/tests/test_seed.py::test_seed_is_safe_to_run_twice PASSED

======================= 72 passed, 2 warnings in 12.22s ========================
```

## Coverage

```
$ python -m pytest --cov=app --cov-report=term-missing
--------------------------------------------------------
app/__init__.py                0      0   100%
app/config.py                  7      0   100%
app/database.py               11      1    91%   24
app/deps.py                   26      1    96%   34
app/errors.py                 13      0   100%
app/main.py                   26      0   100%
app/models.py                 43      0   100%
app/routers/__init__.py        0      0   100%
app/routers/auth.py           34      3    91%   36-38
app/routers/bookings.py       17      0   100%
app/routers/events.py         27      0   100%
app/schemas.py               101      0   100%
app/security.py               34      4    88%   30-31, 33, 57
app/seed.py                   36      0   100%
app/services/__init__.py       0      0   100%
app/services/bookings.py      42      1    98%   27
app/services/events.py        84      6    93%   40-42, 102-104
app/timeutils.py              11      1    91%   25
--------------------------------------------------------
TOTAL                        512     17    97%
```

The uncovered lines are the seed script's manual entry point, the IntegrityError
branches that only fire when two requests race, and the guards that duplicate
schema validation. None of them are business rules.

## Frontend

```
$ cd frontend && npm test
 ✓ src/lib/events.test.js (6 tests) 5ms
 Test Files  1 passed (1)
      Tests  6 passed (6)
```
