import { $, $$, browser } from "@wdio/globals";
import BasePage from "./base.page.js";
import { toCents } from "../utils/money.js";

class ProductsPage extends BasePage {
  constructor() {
    super("/"); // the products page is at the root URL in this app
  }

  get cards() {
    return $$('[data-test="inventory-item"]');
  }

  get categorySelect() {
    return $('[data-test="filter-category"]');
  }

  get sortSelect() {
    return $('[data-test="sort-select"]');
  }

  async waitForLoaded() {
    await browser.waitUntil(async () => (await this.cards.length) > 0, {
      timeoutMsg: "No product cards rendered",
    });
  }

  async cardCount() {
    return this.cards.length;
  }

  async categoryNames(): Promise<string[]> {
    return browser.execute((selector: string) => {
      const select = document.querySelector(selector) as HTMLSelectElement;
      return Array.from(select.options).map((o) =>
        (o.textContent ?? "").trim(),
      );
    }, '[data-test="filter-category"]');
  }

  async settle() {
    let last = -1;
    await browser.waitUntil(
      async () => {
        const n = await this.cardCount();
        const stable = n === last;
        last = n;
        return stable;
      },
      { interval: 300, timeoutMsg: "Product grid did not settle" },
    );
  }

  async selectCategory(label: string) {
    await this.categorySelect.selectByVisibleText(label);
    await this.settle();
  }

  async sortOptionNames(): Promise<string[]> {
    return browser.execute((selector: string) => {
      const select = document.querySelector(selector) as HTMLSelectElement;
      return Array.from(select.options).map((o) =>
        (o.textContent ?? "").trim(),
      );
    }, '[data-test="sort-select"]');
  }

  async selectSort(label: string) {
    await this.sortSelect.selectByVisibleText(label);
    await this.settleOrder();
  }

  async readNames(): Promise<string[]> {
    return browser.execute(
      (selector: string) =>
        Array.from(document.querySelectorAll(selector)).map((e) =>
          (e.textContent ?? "").trim(),
        ),
      '[data-test="inventory-item-name"]',
    );
  }

  async readPricesCents(): Promise<number[]> {
    const texts: string[] = await browser.execute(
      (selector: string) =>
        Array.from(document.querySelectorAll(selector)).map((e) =>
          (e.textContent ?? "").trim(),
        ),
      '[data-test="inventory-item-price"]',
    );
    return texts.map(toCents);
  }

  // Adds the product at the given position (0 = first card) and returns what was added.
  async addToCart(index: number) {
    const cards = await this.cards;
    const card = cards[index];
    const name = (
      await card.$('[data-test="inventory-item-name"]').getText()
    ).trim();
    const priceText = await card
      .$('[data-test="inventory-item-price"]')
      .getText();

    const before = await this.cartBadgeCount();
    await this.click(card.$('[data-test^="add-to-cart"]'));

    // The button only says "Added!" for a moment, so wait for the badge number to go up instead.
    await browser.waitUntil(
      async () => (await this.cartBadgeCount()) > before,
      {
        timeoutMsg: `Cart badge did not increase after adding "${name}"`,
      },
    );

    return { name, priceCents: toCents(priceText) };
  }

  // Waits until the order of product names stops changing between two reads.
  async settleOrder() {
    let last = "";
    await browser.waitUntil(
      async () => {
        const signature = (await this.readNames()).join("|");
        const stable = signature === last;
        last = signature;
        return stable;
      },
      {
        interval: 300,
        timeoutMsg: "Product order did not settle after sorting",
      },
    );
  }
}

export default new ProductsPage();
