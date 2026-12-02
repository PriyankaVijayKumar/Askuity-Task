import { browser, expect } from "@wdio/globals";
import LoginPage from "../pages/login.page.js";
import ProductsPage from "../pages/products.page.js";
import CartPage from "../pages/cart.page.js";
import CheckoutPage from "../pages/checkout.page.js";
import OrderSummaryPage from "../pages/orderSummary.page.js";
import ConfirmationPage from "../pages/confirmation.page.js";
import { users, PASSWORD } from "../data/users.js";
import { shipping } from "../data/shipping.js";
import { catalog } from "../data/catalog.js";
import { sumCents } from "../utils/money.js";

// Adds two products, goes through checkout and clicks Finish. Used by the extra tests.
const placeOrder = async () => {
  await ProductsPage.addToCart(0);
  await ProductsPage.addToCart((await ProductsPage.cardCount()) - 1);
  await ProductsPage.openCart();
  await CartPage.proceedToCheckout();
  await CheckoutPage.fillShippingForm(shipping);
  await CheckoutPage.continue();
  await OrderSummaryPage.finish();
  await expect(ConfirmationPage.container).toBeDisplayed();
};

describe("Checkout", () => {
  beforeEach(async () => {
    await browser.reloadSession();
    await LoginPage.open();
    await LoginPage.login(users.shopper, PASSWORD);
    await ProductsPage.waitForLoaded();
  });

  // ---- Required test (assignment step 7) ----

  it("TC-K01 completes checkout end to end", async () => {
    // Cart: the first and last product, with the last one at quantity 2.
    const lastIndex = (await ProductsPage.cardCount()) - 1;
    const first = await ProductsPage.addToCart(0);
    const last = await ProductsPage.addToCart(lastIndex);

    await ProductsPage.openCart();
    await expect(CartPage.container).toBeDisplayed();

    const cartRows = await CartPage.readRows();
    const lastRowIndex = cartRows.findIndex((r) => r.name === last.name);
    expect(lastRowIndex).toBeGreaterThanOrEqual(0);
    await CartPage.increase(lastRowIndex);

    // Our own calculation of what the order should cost.
    const items = [
      { name: first.name, priceCents: first.priceCents, qty: 1 },
      { name: last.name, priceCents: last.priceCents, qty: 2 },
    ];
    const expectedSubtotal = sumCents(items.map((i) => i.priceCents * i.qty));
    const expectedTax = Math.round(expectedSubtotal * catalog.taxRate);
    const expectedTotal = expectedSubtotal + expectedTax;

    console.log(
      `TC-K01: items ${items.map((i) => `${i.qty} x ${i.name}`).join(" + ")}`,
    );
    console.log(
      `TC-K01: expected subtotal ${expectedSubtotal / 100}, tax ${expectedTax / 100}, total ${expectedTotal / 100}`,
    );

    expect(await CartPage.totalCents()).toBe(expectedTotal);

    // Proceed to checkout. The order preview should match the cart.
    await CartPage.proceedToCheckout();
    await expect(browser).toHaveUrl(expect.stringContaining("/checkout"));
    await expect(CheckoutPage.container).toBeDisplayed();
    await expect(CheckoutPage.title).toHaveText("Checkout");

    const preview = await CheckoutPage.previewText();
    for (const item of items) {
      expect(preview).toContain(`${item.name} \u00d7 ${item.qty}`);
    }
    expect(await CheckoutPage.previewTotalCents()).toBe(expectedTotal);

    // Fill in the shipping information and click Continue.
    await CheckoutPage.fillShippingForm(shipping);
    await CheckoutPage.continue();

    // Validate the Order Summary page.
    await expect(OrderSummaryPage.container).toBeDisplayed();
    await expect(OrderSummaryPage.title).toHaveText("Order Summary");

    const summaryItems = await OrderSummaryPage.readItems();
    expect(summaryItems.map((i) => i.name).sort()).toEqual(
      items.map((i) => i.name).sort(),
    );
    for (const item of items) {
      const row = summaryItems.find((i) => i.name === item.name);
      expect({
        name: item.name,
        qty: row?.qty,
        unit: row?.unitCents,
        line: row?.lineTotalCents,
      }).toEqual({
        name: item.name,
        qty: item.qty,
        unit: item.priceCents,
        line: item.priceCents * item.qty,
      });
    }

    expect(await OrderSummaryPage.shippingText()).toBe(
      `${shipping.firstName} ${shipping.lastName} \u2014 ${shipping.postalCode}`,
    );
    expect(await OrderSummaryPage.subtotalCents()).toBe(expectedSubtotal);
    expect(await OrderSummaryPage.taxCents()).toBe(expectedTax);
    expect(await OrderSummaryPage.totalCents()).toBe(expectedTotal);

    // Click Finish and verify the Order Confirmation page.
    await OrderSummaryPage.finish();
    await expect(ConfirmationPage.container).toBeDisplayed();
    await expect(ConfirmationPage.title).toHaveText("Order Placed!");
    await expect(ConfirmationPage.message).toHaveText(
      "Thank you for your purchase. Your order has been successfully submitted.",
    );
    await expect(ConfirmationPage.continueShoppingButton).toBeDisplayed();
  });

  // ---- Extra tests (not in the assignment steps) ----

  it("TC-K02 [KNOWN BUG-003] the cart is empty after the order is placed", async () => {
    await placeOrder();

    // Expected: placing an order empties the cart, so no badge and an empty cart page.
    const badge = await ConfirmationPage.cartBadgeCount();
    await ConfirmationPage.openCart();
    const cartIsEmpty = await CartPage.emptyTitle.isDisplayed();

    console.log(
      `TC-K02: badge after order = ${badge}, cart page empty = ${cartIsEmpty}`,
    );
    expect({ badge, cartIsEmpty }).toEqual({ badge: 0, cartIsEmpty: true });
  });

  it("TC-K03 Continue Shopping on the confirmation page returns to the products with an empty cart", async () => {
    await placeOrder();

    await ConfirmationPage.continueShopping();
    await ProductsPage.waitForLoaded();

    expect(await ProductsPage.cardCount()).toBe(catalog.totalItems);
    expect(await ProductsPage.cartBadgeCount()).toBe(0);
  });

  it("TC-K04 [KNOWN BUG-004] an empty shipping form shows a required message for each field and does not advance", async () => {
    await ProductsPage.addToCart(0);
    await ProductsPage.openCart();
    await CartPage.proceedToCheckout();
    await expect(CheckoutPage.container).toBeDisplayed();

    // Click Continue without filling in anything.
    await CheckoutPage.continue();

    // Wait for the messages, then check we stayed on the form.
    await browser.waitUntil(
      async () => (await CheckoutPage.formText()).includes("is required"),
      {
        timeoutMsg:
          "No 'is required' message appeared after submitting an empty form",
      },
    );
    await expect(CheckoutPage.form).toBeDisplayed();
    await expect(OrderSummaryPage.container).not.toBeDisplayed();

    // Each field should get its own message.
    const text = await CheckoutPage.formText();
    const shown = {
      firstName: text.includes("First Name is required"),
      lastName: text.includes("Last Name is required"),
      postalCode: text.includes("Postal Code is required"),
    };
    console.log(`TC-K04: messages found ${JSON.stringify(shown)}`);
    expect(shown).toEqual({
      firstName: true,
      lastName: true,
      postalCode: true,
    });
  });
});
