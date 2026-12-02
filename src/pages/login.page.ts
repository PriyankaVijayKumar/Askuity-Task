import { $ } from "@wdio/globals";
import BasePage from "./base.page.js";

class LoginPage extends BasePage {
  constructor() {
    super("/login");
  }

  get usernameInput() {
    return $('input[data-test="username"]');
  }
  get passwordInput() {
    return $('input[data-test="password"]');
  }
  get loginButton() {
    return $('button[data-test="login-button"]');
  }
  get passwordToggle() {
    return $('[data-test="toggle-password-visibility" i]');
  }
  get errorMessage() {
    return $('[role="alert"]');
  } // verify what the error banner uses

  async login(username: string, password: string) {
    await this.type(this.usernameInput, username);
    await this.type(this.passwordInput, password);
    await this.click(this.loginButton);
  }
}
export default new LoginPage();
