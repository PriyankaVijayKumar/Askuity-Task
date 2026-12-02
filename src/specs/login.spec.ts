import { browser, expect } from "@wdio/globals";
import LoginPage from "../pages/login.page.ts";
import { users, PASSWORD } from "../data/users.ts";

describe("Login", () => {
  beforeEach(async () => {
    await browser.reloadSession();   // fresh state per test, which allows parallel runs
    await LoginPage.open();
  });

  for (const user of [users.shopper, users.imageVariation, users.cartBadge]) {
    it(`logs in successfully as ${user}`, async () => {
      await LoginPage.login(user, PASSWORD);
      await expect(browser).not.toHaveUrl(expect.stringContaining("/login"));
    });
  }

  it("blocks the locked account", async () => {
    await LoginPage.login(users.locked, PASSWORD);
    await expect(LoginPage.errorMessage).toBeDisplayed();
    await expect(browser).toHaveUrl(expect.stringContaining("/login"));
  });

  it("rejects a wrong password", async () => {
    await LoginPage.login(users.shopper, "wrong_password");
    await expect(LoginPage.errorMessage).toBeDisplayed();
  });
});