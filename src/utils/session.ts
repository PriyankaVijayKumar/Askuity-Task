import { browser } from "@wdio/globals";
import LoginPage from "../pages/login.page.ts";
import { PASSWORD } from "../data/users.ts";

export async function loginAs(username: string, password: string = PASSWORD) {
  await browser.url("/");
  await browser.execute(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await browser.deleteCookies();
  await LoginPage.open();
  await LoginPage.login(username, password);
}
