"""Shared settings for the UI tests.

BASE_URL points at the running frontend (default http://localhost:8080).
Each test run registers its own fresh user so tests never clash.
"""
import os
import time

import pytest
import requests

BASE_URL = os.environ.get("BASE_URL", "http://localhost:8080").rstrip("/")
SHOTS = os.environ.get("SHOTS_DIR", os.path.join(os.path.dirname(__file__), "..", "..", "screenshots", "tests"))


@pytest.fixture(scope="session")
def base_url():
    # Wait (up to 60 s) until the app answers, useful right after a deploy
    for _ in range(30):
        try:
            if requests.get(BASE_URL + "/api/health", timeout=3).ok:
                break
        except requests.RequestException:
            pass
        time.sleep(2)
    return BASE_URL


@pytest.fixture
def new_user(base_url):
    name = f"ui_{int(time.time() * 1000)}"
    pw = "test1234"
    r = requests.post(base_url + "/api/register", json={"username": name, "password": pw}, timeout=10)
    assert r.status_code == 201, r.text
    return name, pw


@pytest.fixture(scope="session")
def shots_dir():
    os.makedirs(SHOTS, exist_ok=True)
    return SHOTS


def chrome_options():
    """Headless Chrome options for Selenium and Pylenium."""
    from selenium.webdriver.chrome.options import Options

    o = Options()
    for a in ("--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--window-size=1366,900"):
        o.add_argument(a)
    if os.environ.get("CHROME_BIN"):
        o.binary_location = os.environ["CHROME_BIN"]
    return o
