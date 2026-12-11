"""The seed script used for local setup."""
from app import seed


def test_seed_creates_an_admin_and_sample_events(tmp_path):
    url = f"sqlite:///{tmp_path / 'seed.db'}"

    summary = seed.seed(database_url=url, admin_email="boss@tickets.dev", admin_password="Boss@12345")

    assert summary["admin_created"] is True
    assert summary["events_created"] > 0


def test_seed_is_safe_to_run_twice(tmp_path):
    url = f"sqlite:///{tmp_path / 'seed.db'}"

    seed.seed(database_url=url, admin_email="boss@tickets.dev", admin_password="Boss@12345")
    summary = seed.seed(database_url=url, admin_email="boss@tickets.dev", admin_password="Boss@12345")

    assert summary["admin_created"] is False
    assert summary["events_created"] == 0
