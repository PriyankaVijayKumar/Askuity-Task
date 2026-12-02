import { browser, expect } from "@wdio/globals";
import LoginPage from "../pages/login.page.js";
import ProductsPage from "../pages/products.page.js";
import CartPage from "../pages/cart.page.js";
import { users, PASSWORD } from "../data/users.js";
import { catalog } from "../data/catalog.js";
import { sumCents } from "../utils/money.js";
import { cartTitle } from "../utils/format.js";

describe("Cart", () => {
  beforeEach(async () => {
    await browser.reloadSession();
    await LoginPage.open();
    await LoginPage.login(users.shopper, PASSWORD);
    await ProductsPage.waitForLoaded();
  });

  // ---- Required tests (assignment steps 3 to 6) ----

  it("TC-C01 shows the empty cart state and returns to shopping", async () => {
    await ProductsPage.openCart();
    await expect(browser).toHaveUrl(expect.stringContaining("/cart"));

    await expect(CartPage.container).toBeDisplayed();
    await expect(CartPage.emptyTitle).toHaveText("Your cart is empty");
    await expect(CartPage.emptyMessage).toHaveText(
      "Head back to the store and add some items.",
    );
    await expect(CartPage.continueShoppingLink).toBeDisplayed();

    await CartPage.continueShopping();
    await expect(browser).not.toHaveUrl(expect.stringContaining("/cart"));
    await ProductsPage.waitForLoaded();
    expect(await ProductsPage.cardCount()).toBe(catalog.totalItems);
  });

  it("TC-C02 adds items from the top and bottom of the list and shows the right total", async () => {
    const lastIndex = (await ProductsPage.cardCount()) - 1;

    const first = await ProductsPage.addToCart(0);
    const last = await ProductsPage.addToCart(lastIndex);

    const expectedSubtotal = sumCents([first.priceCents, last.priceCents]);
    const expectedTax = Math.round(expectedSubtotal * catalog.taxRate);
    const expectedTotal = expectedSubtotal + expectedTax;

    console.log(`TC-C02: added "${first.name}" and "${last.name}"`);
    console.log(
      `TC-C02: expected subtotal ${expectedSubtotal / 100}, tax ${expectedTax / 100}, total ${expectedTotal / 100}`,
    );

    expect(await ProductsPage.cartBadgeCount()).toBe(2);

    await ProductsPage.openCart();
    await expect(CartPage.container).toBeDisplayed();
    await expect(CartPage.title).toHaveText(cartTitle(2));

    const rows = await CartPage.readRows();
    expect(rows.map((r) => r.name).sort()).toEqual(
      [first.name, last.name].sort(),
    );
    for (const row of rows) {
      expect({ name: row.name, qty: row.qty }).toEqual({
        name: row.name,
        qty: 1,
      });
    }

    expect(await CartPage.subtotalCents()).toBe(expectedSubtotal);
    expect(await CartPage.taxCents()).toBe(expectedTax);
    expect(await CartPage.totalCents()).toBe(expectedTotal);
  });

  it("TC-C03 increases and decreases quantity and keeps every count and amount in step", async () => {
    const item = await ProductsPage.addToCart(0);
    await ProductsPage.openCart();
    await expect(CartPage.container).toBeDisplayed();

    // Checks everything that depends on the quantity, for one expected quantity.
    const verifyCart = async (qty: number) => {
      const expectedSubtotal = item.priceCents * qty;
      const expectedTax = Math.round(expectedSubtotal * catalog.taxRate);

      const rows = await CartPage.readRows();
      console.log(
        `TC-C03: qty ${qty} -> row qty ${rows[0].qty}, badge ${await CartPage.cartBadgeCount()}, subtotal ${(await CartPage.subtotalCents()) / 100}`,
      );

      expect(rows.length).toBe(1);
      expect(rows[0].qty).toBe(qty);
      expect(rows[0].lineTotalCents).toBe(expectedSubtotal);
      expect(await CartPage.cartBadgeCount()).toBe(qty);
      await expect(CartPage.title).toHaveText(cartTitle(qty));
      expect(await CartPage.subtotalCents()).toBe(expectedSubtotal);
      expect(await CartPage.taxCents()).toBe(expectedTax);
      expect(await CartPage.totalCents()).toBe(expectedSubtotal + expectedTax);
    };

    await verifyCart(1);

    await CartPage.increase();
    await verifyCart(2);

    await CartPage.increase();
    await verifyCart(3);

    await CartPage.decrease();
    await verifyCart(2);
  });

  it("TC-C04 validates pricing: subtotal + tax = total for several products and quantities", async () => {
    const lastIndex = (await ProductsPage.cardCount()) - 1;
    const middleIndex = Math.floor(lastIndex / 2);

    // Three different products, each with the quantity we want in the cart.
    const picks = [
      { product: await ProductsPage.addToCart(0), qty: 1 },
      { product: await ProductsPage.addToCart(middleIndex), qty: 2 },
      { product: await ProductsPage.addToCart(lastIndex), qty: 3 },
    ];

    await ProductsPage.openCart();
    await expect(CartPage.container).toBeDisplayed();

    // Raises a product's quantity in the cart until it reaches the target.
    const setQuantity = async (name: string, target: number) => {
      const rows = await CartPage.readRows();
      const index = rows.findIndex((r) => r.name === name);
      expect(index).toBeGreaterThanOrEqual(0);
      for (let current = rows[index].qty; current < target; current++) {
        await CartPage.increase(index);
      }
    };
    for (const pick of picks) {
      await setQuantity(pick.product.name, pick.qty);
    }

    // Our own calculation, from the prices on the products page.
    const expectedSubtotal = sumCents(
      picks.map((p) => p.product.priceCents * p.qty),
    );
    const expectedTax = Math.round(expectedSubtotal * catalog.taxRate);
    const expectedTotal = expectedSubtotal + expectedTax;
    const totalQuantity = picks.reduce((sum, p) => sum + p.qty, 0);

    console.log(
      `TC-C04: ${picks.map((p) => `${p.qty} x ${p.product.name} ($${p.product.priceCents / 100})`).join(" + ")}`,
    );
    console.log(
      `TC-C04: expected subtotal ${expectedSubtotal / 100}, tax ${expectedTax / 100}, total ${expectedTotal / 100}`,
    );

    // Every row: right quantity, and line total = unit price x quantity.
    const rows = await CartPage.readRows();
    for (const pick of picks) {
      const row = rows.find((r) => r.name === pick.product.name);
      expect({
        name: pick.product.name,
        qty: row?.qty,
        line: row?.lineTotalCents,
      }).toEqual({
        name: pick.product.name,
        qty: pick.qty,
        line: pick.product.priceCents * pick.qty,
      });
    }

    // Counts agree with the quantities.
    expect(await CartPage.cartBadgeCount()).toBe(totalQuantity);
    await expect(CartPage.title).toHaveText(cartTitle(totalQuantity));

    // The amounts shown match our calculation.
    const shownSubtotal = await CartPage.subtotalCents();
    const shownTax = await CartPage.taxCents();
    const shownTotal = await CartPage.totalCents();
    expect(shownSubtotal).toBe(expectedSubtotal);
    expect(shownTax).toBe(expectedTax);
    expect(shownTotal).toBe(expectedTotal);

    // The cart is consistent with itself: subtotal + tax = total.
    expect(shownSubtotal + shownTax).toBe(shownTotal);
  });

  // ---- Extra tests (not in the assignment steps) ----

  it("TC-C05 removes one of two items and updates the counts and amounts", async () => {
    const lastIndex = (await ProductsPage.cardCount()) - 1;
    const first = await ProductsPage.addToCart(0);
    const last = await ProductsPage.addToCart(lastIndex);

    await ProductsPage.openCart();
    await expect(CartPage.container).toBeDisplayed();

    // Find the row of the first product by name, so we do not depend on row order.
    const before = await CartPage.readRows();
    const indexToRemove = before.findIndex((r) => r.name === first.name);
    expect(indexToRemove).toBeGreaterThanOrEqual(0);

    await CartPage.removeItem(indexToRemove);

    const expectedSubtotal = last.priceCents;
    const expectedTax = Math.round(expectedSubtotal * catalog.taxRate);

    const after = await CartPage.readRows();
    console.log(
      `TC-C05: removed "${first.name}", remaining: ${after.map((r) => r.name).join(", ")}`,
    );

    expect(after.map((r) => r.name)).toEqual([last.name]);
    expect(await CartPage.cartBadgeCount()).toBe(1);
    await expect(CartPage.title).toHaveText(cartTitle(1));
    expect(await CartPage.subtotalCents()).toBe(expectedSubtotal);
    expect(await CartPage.taxCents()).toBe(expectedTax);
    expect(await CartPage.totalCents()).toBe(expectedSubtotal + expectedTax);
  });

  it("TC-C06 removing the last item returns the cart to the empty state", async () => {
    await ProductsPage.addToCart(0);
    await ProductsPage.openCart();
    await expect(CartPage.container).toBeDisplayed();

    await CartPage.removeItem(0);

    await expect(CartPage.emptyTitle).toHaveText("Your cart is empty");
    await expect(CartPage.continueShoppingLink).toBeDisplayed();
    expect(await CartPage.rowCount()).toBe(0);
    expect(await CartPage.cartBadgeCount()).toBe(0);
  });

  it("TC-C07 clicking minus at quantity 1 removes the item and shows the empty cart", async () => {
    await ProductsPage.addToCart(0);
    await ProductsPage.openCart();
    await expect(CartPage.container).toBeDisplayed();
    expect(await CartPage.quantity(0)).toBe(1);

    await CartPage.clickDecrease(0);

    await expect(CartPage.emptyTitle).toHaveText("Your cart is empty");
    expect(await CartPage.rowCount()).toBe(0);
    expect(await CartPage.cartBadgeCount()).toBe(0);
  });
});
