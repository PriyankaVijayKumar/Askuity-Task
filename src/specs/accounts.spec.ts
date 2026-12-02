import { browser, expect } from "@wdio/globals";
import LoginPage from "../pages/login.page.js";
import ProductsPage from "../pages/products.page.js";
import CartPage from "../pages/cart.page.js";
import { users, PASSWORD } from "../data/users.js";
import { cartTitle } from "../utils/format.js";

// Extra tests: the account scenarios named on the login page.
describe("Account scenario: count_echo (cart badge)", () => {
  beforeEach(async () => {
    await browser.reloadSession();
    await LoginPage.open();
    await LoginPage.login(users.cartBadge, PASSWORD);
    await ProductsPage.waitForLoaded();
  });

  it("TC-A01 [KNOWN BUG-005] an empty cart shows no cart badge", async () => {
    const badge = await ProductsPage.cartBadgeCount();
    console.log(`TC-A01: badge on an empty cart = ${badge}`);
    expect(badge).toBe(0);
  });

  it("TC-A02 [KNOWN BUG-005] the cart badge equals the total quantity in the cart", async () => {
    const lastIndex = (await ProductsPage.cardCount()) - 1;
    await ProductsPage.addToCart(0);
    await ProductsPage.addToCart(lastIndex);
    const productsBadge = await ProductsPage.cartBadgeCount();

    await ProductsPage.openCart();
    await expect(CartPage.container).toBeDisplayed();

    // What the cart actually holds, next to what the header and title claim.
    const observe = async () => ({
      quantity: (await CartPage.readRows()).reduce((sum, row) => sum + row.qty, 0),
      badge: await CartPage.cartBadgeCount(),
      title: (await CartPage.title.getText()).trim(),
    });
    const expectedFor = (quantity: number) => ({
      quantity,
      badge: quantity,
      title: cartTitle(quantity),
    });

    // Two products added: the badge should say 2 everywhere.
    const afterAdding = { ...(await observe()), productsBadge };
    console.log(`TC-A02: after adding two products ${JSON.stringify(afterAdding)}`);
    expect(afterAdding).toEqual({ ...expectedFor(2), productsBadge: 2 });

    // One more with the + button: the badge should say 3.
    await CartPage.increase(0);
    const afterIncrease = await observe();
    console.log(`TC-A02: after clicking + ${JSON.stringify(afterIncrease)}`);
    expect(afterIncrease).toEqual(expectedFor(3));
  });
});