BUGS.md

# Bug Reports

## BUG-001: "Price: High to Low" sorts products in ascending order

**Severity:** Medium | **Priority:** Medium | **Area:** Products page, sorting
**Environment:** Chrome 158 (macOS), desktop viewport, https://qa-task--oyettijon.replit.app

### Steps to reproduce

1. Log in as `fern_signal` (password `test_sauce`).
2. On the products page, open the sort dropdown.
3. Select "Price: High to Low".

### Expected result

Products are listed from the highest price to the lowest ($49.99 first, $4.99 last).

### Actual result

Products are listed from the lowest price to the highest ($4.99 first, $49.99 last), the same order as "Price: Low to High".

### Evidence

- Automated test: `TC-P03 sorts correctly by "Price: High to Low"` fails.
  ￼

### Notes

- "Name: A to Z", "Name: Z to A" and "Price: Low to High" sort correctly.
- Also reproduces with: (fill in after checking other users and mobile width)

## BUG-002: Refreshing any page logs the user out and empties the cart

**Severity:** Medium | **Area:** Session handling, all pages
**Environment:** Chrome 158 (macOS), desktop viewport

### Steps to reproduce

1. Log in as `fern_signal`.
2. Add one product to the cart (the header badge shows 1).
3. Refresh the browser page (Cmd+R / F5) while on the products page.

### Expected result

The user stays logged in and the cart still contains the product (badge shows 1).

### Actual result

The user is sent back to the login page, and the cart is empty after logging in again.

### Evidence

Manual test. Also reproduces when refreshing the cart page, and on every other page after login.

### Notes

This may be a limitation of the practice app (session and cart are kept only in memory). It is still worth reporting, because real shoppers refresh pages. The automated tests work around it by navigating only with clicks, never with a refresh or a typed URL after login.

## BUG-003: Cart is not emptied when an order is placed

**Severity:** Medium | **Area:** Checkout, order confirmation
**Environment:** Chrome 158 (macOS), desktop viewport

### Steps to reproduce

1. Log in as `fern_signal`.
2. Add two different products to the cart, one of each (the header badge shows 2).
3. Click Proceed to Checkout, fill in the shipping form, click Continue, then click Finish.
4. On the "Order Placed!" page, look at the cart badge in the header.
5. Click the Cart link.

### Expected result

The order is complete, so the cart is empty: there is no badge, and the cart page shows "Your cart is empty".

### Actual result

The badge still shows 2, and the Cart page still lists both ordered products. The cart is only emptied if the user clicks "Continue Shopping" on the confirmation page.

### Evidence

Automated test: `TC-K02 [KNOWN BUG-003] the cart is empty after the order is placed` fails with a badge of 2 and a non-empty cart.

### Notes

Also reproduces with 3 items: the badge shows 3.

## BUG-004: Wrong validation message under the First Name field

**Severity:** Low | **Area:** Checkout, shipping form validation
**Environment:** Chrome 158 (macOS), desktop viewport

### Steps to reproduce

1. Log in as `fern_signal`, add a product, and open checkout.
2. Leave all three fields empty and click Continue.

### Expected result

Each field shows its own message: "First Name is required", "Last Name is required", "Postal Code is required".

### Actual result

The message under First Name reads "Last Name is required". The other two messages are correct.

### Evidence

Automated test: `TC-K04 an empty shipping form shows a required message for each field and does not advance` fails (`firstName: false`).

## BUG-005: Cart badge is always one higher than the real item count (account `count_echo`)

**Severity:** Medium | **Area:** Header cart badge
**Environment:** Chrome 158 (macOS), desktop viewport

### Steps to reproduce

1. Log in as `count_echo` (password `test_sauce`). The cart is empty. Look at the cart badge in the header.
2. Add one product to the cart. Look at the badge again.
3. Open the cart and compare the badge with the cart title.

### Expected result

The empty cart shows no badge. After adding one product the badge shows 1, and the cart title says "Your Cart (1 item)".

### Actual result

The empty cart already shows a badge of 1. After adding one product the badge shows 2, while the cart page says "Your Cart (1 item)". The badge stays one higher than the real quantity: with journal ×1 and socks ×2 in the cart, the title says "3 items" and the badge shows 4.

### Evidence

- Automated tests: `TC-A01 [KNOWN BUG-005] an empty cart shows no cart badge` and `TC-A02 [KNOWN BUG-005] the cart badge equals the total quantity in the cart` fail.
- Automated run: an empty cart shows a badge of 1. After adding two products (quantity 2, title "Your Cart (2 items)"), the badge shows 3 on both the products page and the cart page.

￼

### Notes

The cart title, the line totals, the subtotal, the tax and the total are all correct. Only the header badge is wrong. The same flows with `fern_signal` show the correct badge.

## BUG-006: Product images do not match their products (account `lens_warp`) (Products page only)

**Severity:** Medium | **Area:** Products page, product images
**Environment:** Chrome 158 (macOS), desktop viewport

### Steps to reproduce

1. Log in as `lens_warp` (password `test_sauce`).
2. Look at the product images on the products page.
3. Compare them with the same page logged in as `fern_signal`.

### Expected result

Each product shows its own image: the After Hours Hoodie shows the hoodie, the Daybreak Ceramic Mug shows the mug, and so on.

### Actual result

All 12 products show another product's image. For example, the After Hours Hoodie shows a mug, the Gridline Journal shows a hoodie and the Trailmark Day Pack shows a sock. Names, prices, ratings and descriptions are correct.

### Evidence

- Automated test: `TC-A03 [KNOWN BUG-006] every product shows its own picture on the products page` fails. It compares each product's picture with the one `fern_signal` sees, and all 12 differ.

### Notes

- The cart page shows the correct picture for the same product (After Hours Hoodie shows the hoodie in the cart), so only the products page is affected.
- The pictures are inline SVG drawings with no alt text or accessible name, which is why the test compares drawings and not image file names.
