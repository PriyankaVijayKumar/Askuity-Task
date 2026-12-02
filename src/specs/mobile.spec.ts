import { $, browser, expect } from "@wdio/globals";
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

// Phone mode is switched on in wdio.conf.ts (390 x 844) when MOBILE=true.
// Without it these tests are skipped, so a normal run stays at desktop size.
const describeMobile = process.env.MOBILE === "true" ? describe : describe.skip;

const viewportWidth = () => browser.execute(() => window.innerWidth);

// True when the page is wider than the screen, so the user would have to scroll sideways.
const pageScrollsSideways = () =>
  browser.execute(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );

describeMobile("Mobile (phone size)", () => {
  beforeEach(async () => {
    await browser.reloadSession();
    await LoginPage.open();

    const width = await viewportWidth();
    console.log(`Mobile: viewport width ${width}px`);
    expect(width).toBeLessThanOrEqual(480);

    await LoginPage.login(users.shopper, PASSWORD);
    await ProductsPage.waitForLoaded();
  });

  it("TC-M01 products page fits a phone screen and shows every product", async () => {
    expect(await ProductsPage.cardCount()).toBe(catalog.totalItems);
    expect(await pageScrollsSideways()).toBe(false);
    await expect($('[data-test="nav-cart"]')).toBeDisplayed();
    await expect($('[data-test="logout-button"]')).toBeDisplayed();
  });

  it("TC-M02 adds products and shows the right cart total on a phone", async () => {
    const lastIndex = (await ProductsPage.cardCount()) - 1;
    const first = await ProductsPage.addToCart(0);
    const last = await ProductsPage.addToCart(lastIndex);

    const expectedSubtotal = sumCents([first.priceCents, last.priceCents]);
    const expectedTax = Math.round(expectedSubtotal * catalog.taxRate);
    console.log(
      `TC-M02: expected subtotal ${expectedSubtotal / 100}, tax ${expectedTax / 100}, total ${(expectedSubtotal + expectedTax) / 100}`,
    );

    expect(await ProductsPage.cartBadgeCount()).toBe(2);
    await ProductsPage.openCart();
    await expect(CartPage.container).toBeDisplayed();

    const rows = await CartPage.readRows();
    expect(rows.map((r) => r.name).sort()).toEqual(
      [first.name, last.name].sort(),
    );
    expect(await CartPage.subtotalCents()).toBe(expectedSubtotal);
    expect(await CartPage.taxCents()).toBe(expectedTax);
    expect(await CartPage.totalCents()).toBe(expectedSubtotal + expectedTax);

    await expect(CartPage.checkoutButton).toBeDisplayed();
    expect(await pageScrollsSideways()).toBe(false);
  });

  it("TC-M03 completes checkout on a phone", async () => {
    const item = await ProductsPage.addToCart(0);
    const expectedTax = Math.round(item.priceCents * catalog.taxRate);
    const expectedTotal = item.priceCents + expectedTax;

    await ProductsPage.openCart();
    await CartPage.proceedToCheckout();
    await expect(CheckoutPage.container).toBeDisplayed();
    expect(await pageScrollsSideways()).toBe(false);

    await CheckoutPage.fillShippingForm(shipping);
    await CheckoutPage.continue();

    await expect(OrderSummaryPage.container).toBeDisplayed();
    expect(await OrderSummaryPage.totalCents()).toBe(expectedTotal);
    expect(await pageScrollsSideways()).toBe(false);

    await OrderSummaryPage.finish();
    await expect(ConfirmationPage.container).toBeDisplayed();
    await expect(ConfirmationPage.title).toHaveText("Order Placed!");
  });
});
