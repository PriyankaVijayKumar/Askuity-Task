import { $, browser } from "@wdio/globals";
import { log } from "../utils/logger.js";

export default class BasePage {
  constructor(protected path: string = "/") {}

  async open(): Promise<void> {
    log.info(`Opening ${this.path}`);
    await browser.url(this.path);
  }

  protected async click(el: ChainablePromiseElement): Promise<void> {
    await el.waitForClickable();
    await el.click();
  }

  protected async type(
    el: ChainablePromiseElement,
    text: string,
  ): Promise<void> {
    await el.waitForDisplayed();
    await el.setValue(text);
  }

  get cartLink() {
    return $('[data-test="nav-cart"]');
  }

  async openCart() {
    await this.click(this.cartLink);
  }

  get cartBadge() {
    return $('[data-test="cart-badge"]');
  }

  // The badge does not exist when the cart is empty, so a missing badge means 0.
  async cartBadgeCount(): Promise<number> {
    if (!(await this.cartBadge.isExisting())) return 0;
    return parseInt((await this.cartBadge.getText()).trim(), 10);
  }
}
