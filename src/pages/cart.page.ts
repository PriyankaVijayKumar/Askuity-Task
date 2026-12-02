import { $, $$, browser } from "@wdio/globals";
import BasePage from "./base.page.js";
import { toCents } from "../utils/money.js";

export interface CartRow {
  name: string;
  unitCents: number;
  qty: number;
  lineTotalCents: number;
}

class CartPage extends BasePage {
  constructor() {
    super("/cart");
  }

  // Empty cart
  get container() {
    return $('[data-test="cart-page"]');
  }
  get emptyTitle() {
    return $('[data-test="cart-empty-title"]');
  }
  get emptyMessage() {
    return $('[data-test="cart-empty-message"]');
  }
  get continueShoppingLink() {
    return $('[data-test="continue-shopping"]');
  }

  // Cart with items
  get title() {
    return $('[data-test="cart-title"]');
  }
  get subtotal() {
    return $('[data-test="cart-subtotal"]');
  }
  get tax() {
    return $('[data-test="cart-tax"]');
  }
  get total() {
    return $('[data-test="cart-total"]');
  }
  get checkoutButton() {
    return $('[data-test="checkout-button"]');
  }
  get continueShoppingFromSummary() {
    return $('[data-test="continue-shopping-link"]');
  }

  async continueShopping() {
    await this.click(this.continueShoppingLink);
  }

  async proceedToCheckout() {
    await this.click(this.checkoutButton);
  }

  // Reads every cart row in one step, so the values all come from the same moment.
  async readRows(): Promise<CartRow[]> {
    const raw = await browser.execute(() =>
      Array.from(document.querySelectorAll('[data-test="cart-item"]')).map(
        (row) => ({
          name:
            row
              .querySelector('[data-test="cart-item-name"]')
              ?.textContent?.trim() ?? "",
          unit:
            row
              .querySelector('[data-test="cart-item-price"]')
              ?.textContent?.trim() ?? "",
          qty:
            row
              .querySelector('[data-test^="quantity-item"]')
              ?.textContent?.trim() ?? "",
          lineTotal:
            row
              .querySelector('[data-test^="cart-item-total"]')
              ?.textContent?.trim() ?? "",
        }),
      ),
    );
    return raw.map((r) => ({
      name: r.name,
      unitCents: toCents(r.unit), // "$44.99 each" -> 4499
      qty: parseInt(r.qty, 10),
      lineTotalCents: toCents(r.lineTotal),
    }));
  }

  async subtotalCents() {
    return toCents(await this.subtotal.getText());
  }
  async taxCents() {
    return toCents(await this.tax.getText());
  }
  async totalCents() {
    return toCents(await this.total.getText());
  }

  get rows() {
    return $$('[data-test="cart-item"]');
  }

  // Quantity shown on the row at the given position (0 = first row).
  async quantity(index: number): Promise<number> {
    const rows = await this.rows;
    const text = await rows[index].$('[data-test^="quantity-item"]').getText();
    return parseInt(text.trim(), 10);
  }

  async changeQuantity(index: number, direction: "increase" | "decrease") {
    const before = await this.quantity(index);
    const expected = direction === "increase" ? before + 1 : before - 1;

    const rows = await this.rows;
    await this.click(rows[index].$(`[data-test^="${direction}-qty-item"]`));

    // Wait for the row to show the new quantity instead of using a fixed sleep.
    await browser.waitUntil(
      async () => (await this.quantity(index)) === expected,
      {
        timeoutMsg: `Quantity did not change from ${before} to ${expected}`,
      },
    );
  }

  increase(index = 0) {
    return this.changeQuantity(index, "increase");
  }
  decrease(index = 0) {
    return this.changeQuantity(index, "decrease");
  }

  async rowCount(): Promise<number> {
    return this.rows.length;
  }

  // Clicks the trash icon on the row at the given position (0 = first row).
  async removeItem(index = 0) {
    const before = await this.rowCount();
    const rows = this.rows;
    await this.click(rows[index].$('[data-test^="remove-item"]'));

    await browser.waitUntil(async () => (await this.rowCount()) < before, {
      timeoutMsg: "Cart row was not removed after clicking the trash icon",
    });
  }

  // Clicks minus without waiting for the quantity to change.
  // Used when the click is expected to remove the row (quantity 1).
  async clickDecrease(index = 0) {
    const rows = await this.rows;
    await this.click(rows[index].$('[data-test^="decrease-qty-item"]'));
  }
}

export default new CartPage();
