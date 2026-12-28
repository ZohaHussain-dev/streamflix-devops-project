"""Playwright UI tests: sign up, sign in, add to My List, view My List, search and the public pages."""
import os
import time

import pytest
from playwright.sync_api import Page, expect


def fill_and_send(page: Page, name, password, button):
    page.get_by_test_id("login-username").fill(name)
    page.get_by_test_id("login-password").fill(password)
    page.get_by_test_id(button).click()


def login(page: Page, base_url, user):
    page.goto(base_url + "/signin")
    fill_and_send(page, user[0], user[1], "login-btn")
    expect(page.get_by_test_id("welcome")).to_have_text(user[0])


def test_register_and_login(page: Page, base_url, shots_dir):
    name = f"pw_{int(time.time() * 1000)}"
    page.goto(base_url)
    page.get_by_test_id("hero-signup").click()

    # A short password is explained, not silently rejected
    fill_and_send(page, name, "abc", "register-btn")
    expect(page.get_by_test_id("auth-msg")).to_contain_text("at least 4 characters")
    page.screenshot(path=os.path.join(shots_dir, "playwright-1-register.png"))

    # Creating the account opens the movies straight away
    fill_and_send(page, name, "test1234", "register-btn")
    expect(page.get_by_test_id("welcome")).to_have_text(name)
    expect(page.get_by_test_id("genre-row").first).to_be_visible()
    page.screenshot(path=os.path.join(shots_dir, "playwright-2-browse.png"))

    # Sign out and sign in again with the same account
    page.get_by_test_id("nav-profile").click()
    expect(page.get_by_test_id("profile-name")).to_have_text(name)
    page.get_by_test_id("logout-btn").click()
    login(page, base_url, (name, "test1234"))


def test_wrong_password_shows_error(page: Page, base_url, new_user):
    page.goto(base_url + "/signin")
    fill_and_send(page, new_user[0], "wrong-password", "login-btn")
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
    expect(page.get_by_test_id("title-heading")).to_have_text(title)
    page.get_by_test_id("add-to-list-btn").click()
    expect(page.get_by_test_id("add-to-list-btn")).to_contain_text("Remove from My List")
    page.screenshot(path=os.path.join(shots_dir, "playwright-3-added.png"))

    # View My List: the movie is there, also after a refresh
    page.get_by_test_id("nav-mylist").click()
    cards = page.get_by_test_id("mylist").get_by_test_id("movie-card")
    expect(cards).to_have_count(1)
    expect(cards.first).to_contain_text(title)
    page.reload()
    expect(cards).to_have_count(1)
    page.screenshot(path=os.path.join(shots_dir, "playwright-4-mylist.png"))


def test_search_and_filter(page: Page, base_url, new_user, shots_dir):
    login(page, base_url, new_user)
    page.get_by_test_id("nav-browse").click()
    expect(page.get_by_test_id("result-count")).to_have_text("20 titles")
    page.get_by_test_id("genre-Drama").click()
    expect(page.get_by_test_id("result-count")).to_have_text("4 titles")
    page.get_by_test_id("search-input").fill("lanterns")
    expect(page.get_by_test_id("result-count")).to_have_text("1 title")
    expect(page.get_by_test_id("results")).to_contain_text("Paper Lanterns")
    page.screenshot(path=os.path.join(shots_dir, "playwright-5-search.png"))


def test_private_pages_need_sign_in(page: Page, base_url, new_user):
    page.goto(base_url + "/mylist")
    expect(page.get_by_test_id("login-btn")).to_be_visible()
    fill_and_send(page, new_user[0], new_user[1], "login-btn")
    expect(page.get_by_test_id("mylist")).to_be_visible()  # back to the page that was asked for


@pytest.mark.parametrize("path,text", [("/", "Find tonight"), ("/about", "How Streamflix gets"), ("/no-such-page", "This reel is missing")])
def test_public_pages(page: Page, base_url, path, text):
    page.goto(base_url + path)
    expect(page.get_by_role("heading", level=1)).to_contain_text(text)
