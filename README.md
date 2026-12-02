# Morrow Supply: UI Test Automation

Automated UI tests for the Morrow Supply practice store, written with WebdriverIO and TypeScript and run in Chrome.

**Application under test:** https://qa-task--oyettijon.replit.app

## Known failing tests

Six tests fail on purpose. They assert the correct behaviour, and the application has a defect, so each failure is evidence of a real bug. All other tests pass (20 passing, 6 failing). Each bug is described in [BUGS.md](BUGS.md).

| Failing test                | Bug     |
| --------------------------- | ------- |
| TC-P03 "Price: High to Low" | BUG-001 |
| TC-K02                      | BUG-003 |
| TC-K04                      | BUG-004 |
| TC-A01, TC-A02              | BUG-005 |
| TC-A03                      | BUG-006 |

BUG-002 (refreshing a page logs the user out) was found manually and has no automated test.

## Setup

Requirements: a recent Node.js LTS and Google Chrome.

```bash
npm install
```

## Running the tests

```bash
npm test                                          # all specs
npm test -- --spec src/specs/cart.spec.ts         # one spec
MOBILE=true npm test -- --spec src/specs/mobile.spec.ts  #mobile spec
```

Specs run in parallel, one browser session per spec file.

## Test accounts

All accounts use the password `test_sauce`.

| Account        | Purpose                              |
| -------------- | ------------------------------------ |
| `fern_signal`  | Standard shopper. Used by most tests |
| `count_echo`   | Scenario "Cart badge"                |
| `lens_warp`    | Scenario "Image variation"           |
| Locked account | Used to check that login is blocked  |

## Project structure

```
src/
  pages/    Page objects: base, login, products, cart, checkout, orderSummary, confirmation
  specs/    Test files: login, products, cart, checkout, accounts
  data/     Test data: users, catalog (item count, tax rate), shipping details
  utils/    Helpers: money (dollars and cents), format (cart title wording)
wdio.conf.ts
BUGS.md
```

## Design decisions

- **Page Object Model.** Locators and page actions live in `src/pages`. Specs read as user steps.
- **Stable locators.** The app marks almost every element with a `data-test` attribute, so tests use those and avoid CSS classes and positions.
- **Independent expected values.** Tests compute the expected subtotal, tax (8%) and total themselves from the prices shown on the products page. They do not copy the numbers from the page being checked.
- **Money in cents.** Amounts are compared as whole cents to avoid rounding errors.
- **Clean state per test.** Each test starts a new browser session and logs in again.
- **Navigation by clicking only.** A browser refresh logs the user out and empties the cart (BUG-002), so tests never refresh or type a URL after login.
- **Failing tests are kept.** Tests for known bugs are tagged `[KNOWN BUG-00X]` in their titles and are not changed to pass.

## Test cases

"Required" tests cover the assignment steps. "Extra" tests are additional coverage.

### Login (`login.spec.ts`)

| Test                                                           | Required or extra |
| -------------------------------------------------------------- | ----------------- |
| Login succeeds for `fern_signal`, `lens_warp` and `count_echo` | Required          |
| The locked account is blocked                                  | Required          |
| A wrong password is rejected                                   | Extra             |

### Products (`products.spec.ts`)

| ID      | Test                                                       | Required or extra |
| ------- | ---------------------------------------------------------- | ----------------- |
| TC-P01  | Total item count is as expected                            | Required          |
| TC-P02  | Filtering by every category shows the right count          | Required          |
| TC-P03  | Sorting works for each of the four options (four tests)    | Required          |
| TC-P03a | The sort dropdown offers exactly the four expected options | Extra             |

### Cart (`cart.spec.ts`)

| ID     | Test                                                                      | Required or extra |
| ------ | ------------------------------------------------------------------------- | ----------------- |
| TC-C01 | Empty cart state and Continue Shopping                                    | Required          |
| TC-C02 | Add the first and last product; rows and total are correct                | Required          |
| TC-C03 | Increase and decrease quantity; counts and amounts stay in step           | Required          |
| TC-C04 | Pricing logic: subtotal + tax = total for several products and quantities | Required          |
| TC-C05 | Remove one of two items                                                   | Extra             |
| TC-C06 | Remove the last item and return to the empty cart                         | Extra             |
| TC-C07 | Minus at quantity 1 removes the item                                      | Extra             |

### Checkout (`checkout.spec.ts`)

| ID     | Test                                                                                                   | Required or extra |
| ------ | ------------------------------------------------------------------------------------------------------ | ----------------- |
| TC-K01 | Full checkout: cart, shipping form, order summary, Finish, confirmation                                | Required          |
| TC-K02 | The cart is empty after the order is placed (fails, BUG-003)                                           | Extra             |
| TC-K03 | Continue Shopping on the confirmation page returns to the products with an empty cart                  | Extra             |
| TC-K04 | An empty shipping form shows a "required" message for each field and does not advance (fails, BUG-004) | Extra             |

### Account scenarios (`accounts.spec.ts`)

| ID     | Test                                                                              | Required or extra |
| ------ | --------------------------------------------------------------------------------- | ----------------- |
| TC-A01 | An empty cart shows no badge, as `count_echo` (fails, BUG-005)                    | Extra             |
| TC-A02 | The badge equals the total quantity in the cart, as `count_echo` (fails, BUG-005) | Extra             |
| TC-A03 | Every product shows its own picture, as `lens_warp` (fails, BUG-006)              | Extra             |

### Mobile test scenarios (`mobile.spec.ts`)

| ID     | Test                                                                                                    | Required or extra |
| ------ | ------------------------------------------------------------------------------------------------------- | ----------------- |
| TC-M01 | Products page fits a phone screen: all 12 products, no sideways scrolling, cart link and Logout visible | Required          |
| TC-M02 | Add two products, check cart rows, totals and the Checkout button, no sideways scrolling                | Required          |
| TC-M03 | Full checkout on a phone, through to "Order Placed!"                                                    | Required          |

## Observations

- The shipping form accepts any text, including letters in the postal code. This is noted as an observation and not reported as a defect, because the requirements only say to fill in the fields.
- The checkout form page and the order summary page both use `data-test="checkout-title"`, so tests tell them apart by their text.
- Product pictures are inline SVG drawings with no alt text. TC-A03 therefore compares each drawing against the one `fern_signal` sees.

## A saved sample run is in reports/latest-run.txt.
