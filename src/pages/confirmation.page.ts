import { $ } from "@wdio/globals";
import BasePage from "./base.page.js";

class ConfirmationPage extends BasePage {
  get container() {
    return $('[data-test="checkout-success-page"]');
  }
  get title() {
    return $('[data-test="checkout-success-title"]');
  }
  get message() {
    return $('[data-test="checkout-success-message"]');
  }
  get continueShoppingButton() {
    return $('[data-test="back-to-home"]');
  }

  async continueShopping() {
    await this.click(this.continueShoppingButton);
  }
}

export default new ConfirmationPage();
