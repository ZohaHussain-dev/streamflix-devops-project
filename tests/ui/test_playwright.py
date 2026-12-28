"""Playwright UI tests for the three main user flows: login, add to My List, view My List."""
import os

from playwright.sync_api import Page, expect


def login(page: Page, base_url, user):
    page.goto(base_url)
    page.get_by_test_id("login-username").fill(user[0])
    page.get_by_test_id("login-password").fill(user[1])
    page.get_by_test_id("login-btn").click()
    expect(page.get_by_test_id("welcome")).to_have_text(user[0])


def test_register_and_login(page: Page, base_url, shots_dir):
    import time

    name = f"pw_{int(time.time() * 1000)}"
    page.goto(base_url)
    page.get_by_test_id("login-username").fill(name)
    page.get_by_test_id("login-password").fill("test1234")
    page.get_by_test_id("register-btn").click()
    expect(page.get_by_test_id("auth-msg")).to_contain_text("Account created")
    page.screenshot(path=os.path.join(shots_dir, "playwright-1-register.png"))
    page.get_by_test_id("login-btn").click()
    expect(page.get_by_test_id("welcome")).to_have_text(name)
    expect(page.get_by_test_id("genre-row").first).to_be_visible()
    page.screenshot(path=os.path.join(shots_dir, "playwright-2-browse.png"))


def test_wrong_password_shows_error(page: Page, base_url, new_user):
    page.goto(base_url)
    page.get_by_test_id("login-username").fill(new_user[0])
    page.get_by_test_id("login-password").fill("wrong-password")
    page.get_by_test_id("login-btn").click()
    expect(page.get_by_test_id("auth-msg")).to_contain_text("Invalid credentials")


def test_add_to_list_and_view_list(page: Page, base_url, new_user, shots_dir):
    login(page, base_url, new_user)

    # My List starts empty
    page.get_by_test_id("nav-mylist").click()
    expect(page.get_by_test_id("mylist-empty")).to_be_visible()

    # Open the first movie and add it
    page.get_by_test_id("nav-home").click()
    first = page.get_by_test_id("movie-card").first
    title = first.locator(".c-title").inner_text()
    first.click()
    expect(page.get_by_test_id("modal-title")).to_have_text(title)
    page.get_by_test_id("add-to-list-btn").click()
    expect(page.get_by_test_id("add-to-list-btn")).to_contain_text("Remove from My List")
    page.screenshot(path=os.path.join(shots_dir, "playwright-3-added.png"))
    page.get_by_test_id("modal-close").click()

    # View My List: the movie is there
    page.get_by_test_id("nav-mylist").click()
    cards = page.get_by_test_id("mylist").get_by_test_id("movie-card")
    expect(cards).to_have_count(1)
    expect(cards.first).to_contain_text(title)
    page.screenshot(path=os.path.join(shots_dir, "playwright-4-mylist.png"))
