"""Small Selenium test: log in and check that the movie catalogue loads."""
import os

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

from conftest import chrome_options


def test_selenium_login_and_browse(base_url, new_user, shots_dir):
    driver = webdriver.Chrome(options=chrome_options())
    try:
        wait = WebDriverWait(driver, 15)
        driver.get(base_url + "/signin")
        driver.find_element(By.CSS_SELECTOR, "[data-testid=login-username]").send_keys(new_user[0])
        driver.find_element(By.CSS_SELECTOR, "[data-testid=login-password]").send_keys(new_user[1])
        driver.find_element(By.CSS_SELECTOR, "[data-testid=login-btn]").click()
        wait.until(EC.text_to_be_present_in_element((By.CSS_SELECTOR, "[data-testid=welcome]"), new_user[0]))
        cards = wait.until(EC.presence_of_all_elements_located((By.CSS_SELECTOR, "[data-testid=movie-card]")))
        assert len(cards) >= 10
        driver.save_screenshot(os.path.join(shots_dir, "selenium-browse.png"))
    finally:
        driver.quit()
