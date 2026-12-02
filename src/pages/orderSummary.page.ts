import { $, browser } from "@wdio/globals";
import BasePage from "./base.page.js";
import { toCents } from "../utils/money.js";

export interface SummaryItem {
  name: string;
  qty: number;
  unitCents: number;
  lineTotalCents: number;
}

class OrderSummaryPage extends BasePage {
  get container() {
    return $('[data-test="checkout-summary-page"]');
  }
  get title() {
    return $('[data-test="checkout-title"]');
  }
  get shippingInfo() {
    return $('[data-test="shipping-info"]');
  }
  get subtotal() {
    return $('[data-test="checkout-subtotal"]');
  }
  get tax() {
    return $('[data-test="checkout-tax"]');
  }
  get total() {
    return $('[data-test="checkout-total"]');
  }
  get finishButton() {
    return $('[data-test="finish-button"]');
  }

  // Reads every item row in one step. The quantity text looks like "Qty: 2 × $15.99".
  async readItems(): Promise<SummaryItem[]> {
    const raw = await browser.execute(() =>
      Array.from(document.querySelectorAll('[data-test="checkout-item"]')).map(
        (li) => ({
          name:
            li
              .querySelector('[data-test="checkout-item-name"]')
              ?.textContent?.trim() ?? "",
          qty:
            li
              .querySelector('[data-test="checkout-item-qty"]')
              ?.textContent?.trim() ?? "",
          subtotal:
            li
              .querySelector('[data-test="checkout-item-subtotal"]')
              ?.textContent?.trim() ?? "",
        }),
      ),
    );

    return raw.map((r) => {
      const match = r.qty.match(/Qty:\s*(\d+)\s*\u00d7\s*(\$[\d.,]+)/);
      if (!match) throw new Error(`Unexpected quantity text "${r.qty}"`);
      return {
        name: r.name,
        qty: parseInt(match[1], 10),
        unitCents: toCents(match[2]),
        lineTotalCents: toCents(r.subtotal),
      };
    });
  }

  async shippingText(): Promise<string> {
    return (await this.shippingInfo.getText()).trim();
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

  async finish() {
    await this.click(this.finishButton);
  }
}

export default new OrderSummaryPage();
