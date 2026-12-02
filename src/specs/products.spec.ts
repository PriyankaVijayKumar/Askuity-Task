import { browser, expect } from "@wdio/globals";
import LoginPage from "../pages/login.page.js";
import ProductsPage from "../pages/products.page.js";
import { users, PASSWORD } from "../data/users.js";
import { catalog } from "../data/catalog.js";
import { sortRules, sortNames, sortNumbers } from "../utils/sorting.js";

describe("Products page", () => {
  beforeEach(async () => {
    await browser.reloadSession();
    await LoginPage.open();
    await LoginPage.login(users.shopper, PASSWORD);
    await ProductsPage.waitForLoaded();
  });

  it("TC-P01 shows the expected total item count", async () => {
    const actualCount = await ProductsPage.cardCount();
    console.log(
      `TC-P01: expected ${catalog.totalItems} items, found ${actualCount}`,
    );
    expect(actualCount).toBe(catalog.totalItems);
  });

  it("TC-P02 filters by every category with the right count", async () => {
    const expected = catalog.categoryCounts;

    const available = await ProductsPage.categoryNames();
    expect([...available].sort()).toEqual(Object.keys(expected).sort());

    for (const [category, expectedCount] of Object.entries(expected)) {
      await ProductsPage.selectCategory(category);
      const actualCount = await ProductsPage.cardCount();
      console.log(
        `TC-P02: "${category}" expected ${expectedCount}, found ${actualCount}`,
      );
      expect({ category, count: actualCount }).toEqual({
        category,
        count: expectedCount,
      });
    }
  });

  it("TC-P03a sort dropdown offers the four expected options", async () => {
    const available = await ProductsPage.sortOptionNames();
    expect([...available].sort()).toEqual(Object.keys(sortRules).sort());
  });

  for (const [option, rule] of Object.entries(sortRules)) {
    it(`TC-P03 sorts correctly by "${option}"`, async () => {
      await ProductsPage.selectSort(option);

      if (rule.by === "name") {
        const actual = await ProductsPage.readNames();
        console.log(`TC-P03: "${option}" -> ${actual.join(" | ")}`);
        expect({ option, order: actual }).toEqual({
          option,
          order: sortNames(actual, rule.direction),
        });
      } else {
        const actual = await ProductsPage.readPricesCents();
        console.log(
          `TC-P03: "${option}" -> ${actual.map((c) => (c / 100).toFixed(2)).join(", ")}`,
        );
        expect({ option, order: actual }).toEqual({
          option,
          order: sortNumbers(actual, rule.direction),
        });
      }
    });
  }
});
