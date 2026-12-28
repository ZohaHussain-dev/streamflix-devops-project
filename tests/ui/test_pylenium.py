"""Small Pylenium test: log in, add a movie to My List and see it there.

Pylenium is a friendly wrapper around Selenium with short commands
like py.get(css).type(text) and built-in waiting.
"""
import os

from pylenium.config import PyleniumConfig
from pylenium.driver import Pylenium


def make_py():
    config = PyleniumConfig()
    config.driver.options = ["headless=new", "no-sandbox", "disable-dev-shm-usage", "window-size=1366,900"]
    config.viewport.maximize = False
    config.viewport.width, config.viewport.height = 1366, 900
    config.logging.screenshots_on = False
    if os.environ.get("CHROMEDRIVER"):
        config.driver.local_path = os.environ["CHROMEDRIVER"]
    py = Pylenium(config)
    py.init_webdriver()
    return py


def test_pylenium_add_to_list(base_url, new_user, shots_dir):
    py = make_py()
    try:
        py.visit(base_url + "/signin")
        py.get("[data-testid=login-username]").type(new_user[0])
        py.get("[data-testid=login-password]").type(new_user[1])
        py.get("[data-testid=login-btn]").click()
        assert py.get("[data-testid=welcome]").should().have_text(new_user[0])

        py.find("[data-testid=movie-card]").first().click()
        # Wait for the movie page: the home page has an "Add to My List" button too
        py.get("[data-testid=title-heading]").should().be_visible()
        py.get(".title-page [data-testid=add-to-list-btn]").click()
        assert py.get(".title-page [data-testid=add-to-list-btn]").should().contain_text("Remove")

        py.get("[data-testid=nav-mylist]").click()
        py.get("[data-testid=mylist] [data-testid=movie-card]").should().be_visible()
        assert py.find("[data-testid=mylist] [data-testid=movie-card]").length() == 1
        py.screenshot(os.path.join(shots_dir, "pylenium-mylist.png"))
    finally:
        py.webdriver.quit()
