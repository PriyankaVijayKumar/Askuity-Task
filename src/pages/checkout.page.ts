import { $ } from "@wdio/globals";
import BasePage from "./base.page.js";
import { toCents } from "../utils/money.js";

export interface ShippingInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

class CheckoutPage extends BasePage {
  constructor() {
    super("/checkout");
  }

  get container() {
    return $('[data-test="checkout-page"]');
  }
  get title() {
    return $('[data-test="checkout-title"]');
  }
  get form() {
    return $('[data-test="checkout-form"]');
  }
  get firstNameInput() {
    return $('[data-test="checkout-first-name"]');
  }
  get lastNameInput() {
    return $('[data-test="checkout-last-name"]');
  }
  get postalCodeInput() {
    return $('[data-test="checkout-postal-code"]');
  }
  get continueButton() {
    return $('[data-test="continue-to-summary"]');
  }
  get previewPanel() {
    return $('[data-test="cart-preview-summary"]');
  }
  get previewTotal() {
    return $('[data-test="preview-total"]');
  }

  async fillShippingForm(info: ShippingInfo) {
    await this.type(this.firstNameInput, info.firstName);
    await this.type(this.lastNameInput, info.lastName);
    await this.type(this.postalCodeInput, info.postalCode);
  }

  async continue() {
    await this.click(this.continueButton);
  }

  async previewText(): Promise<string> {
    return this.previewPanel.getText();
  }

  async formText(): Promise<string> {
    return this.form.getText();
  }

  async previewTotalCents(): Promise<number> {
    return toCents(await this.previewTotal.getText());
  }
}

export default new CheckoutPage();
