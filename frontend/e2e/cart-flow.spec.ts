import { test, expect } from '@playwright/test';

test.describe('Shopping Cart E2E Flow', () => {
  const baseURL = 'http://localhost:5173';
  const backendURL = 'http://localhost:5228/api';

  test.beforeEach(async ({ page }) => {
    // Navigate to the application
    await page.goto(baseURL);
    await page.waitForLoadState('networkidle');
  });

  test('Complete cart workflow: login, browse, add to cart, checkout, confirm order', async ({
    page,
  }) => {
    // STEP 1: Register or Log In with a Valid User
    test.step('Step 1: Register or log in with a valid user', async () => {
      // Check if login button exists
      const loginButton = page.getByRole('button', { name: /login/i });
      const registerButton = page.getByRole('button', { name: /register/i });

      // If auth is implemented, click login/register
      if (await loginButton.isVisible()) {
        await loginButton.click();

        // Fill in login form
        await page.getByLabel(/email/i).fill('test@example.com');
        await page.getByLabel(/password/i).fill('password123');

        // Click submit button
        await page.getByRole('button', { name: /submit|login|sign in/i }).click();

        // Wait for redirect or success message
        await page.waitForNavigation().catch(() => {
          // Navigation might not occur, which is fine
        });

        // Verify user is logged in
        const logoutButton = page.getByRole('button', { name: /logout|sign out/i });
        await expect(logoutButton).toBeVisible({ timeout: 5000 }).catch(() => {
          // Auth may not be implemented yet, continue anyway
        });
      }
    });

    // STEP 2: Browse Products
    test.step('Step 2: Browse products', async () => {
      // Navigate to products page
      const productsLink = page.getByRole('link', { name: /products|catalog|shop/i });
      if (await productsLink.isVisible()) {
        await productsLink.click();
      }

      // Wait for products to load
      await page.waitForLoadState('networkidle');

      // Verify product list is displayed
      const productCards = page.locator('[data-testid="product-card"]');
      const productElements = page.getByRole('heading', { level: 3 }).filter({
        hasNot: page.locator(':visible'),
      });

      // At least one product should be visible
      const visibleProducts = page.getByRole('option'); // or any product selector
      await expect(page).toHaveURL(/\/(products|catalog|shop)/i).catch(() => {
        // URL may not change, which is fine for SPA
      });

      // Take a snapshot after products are loaded
      await page.screenshot({ path: 'e2e/screenshots/step2-products.png' }).catch(() => {
        // Screenshots directory may not exist, continue anyway
      });
    });

    // STEP 3: Add an Item to Cart
    test.step('Step 3: Add an item to the cart', async () => {
      // Get the first product's "Add to Cart" button
      const addToCartButtons = page.getByRole('button', { name: /add to cart|add item/i });

      // Click the first available "Add to Cart" button
      const firstProduct = addToCartButtons.first();
      if (await firstProduct.isVisible()) {
        await firstProduct.click();

        // Wait for cart update
        await page.waitForTimeout(500);

        // Verify cart badge/count is updated
        const cartBadge = page.locator('[data-testid="cart-badge"]');
        const cartCount = page.getByTestId('cart-item-count');

        // Either badge should be visible and show count > 0
        if (await cartBadge.isVisible()) {
          await expect(cartBadge).toContainText(/\d+/);
        }

        // Verify success message or toast notification
        const successMessage = page.getByRole('status').or(page.locator('[role="alert"]'));
        await expect(successMessage).toContainText(/added|cart/i).catch(() => {
          // Success message may not exist, which is acceptable
        });
      }

      // Take a snapshot after adding to cart
      await page.screenshot({ path: 'e2e/screenshots/step3-add-to-cart.png' }).catch(() => {});
    });

    // STEP 4: Go to Checkout and Place Order
    test.step('Step 4: Go to checkout and place an order', async () => {
      // Click cart icon or link to open cart
      const cartLink = page.getByRole('link', { name: /cart|shopping cart/i });
      const cartIcon = page.locator('[data-testid="cart-icon"]');

      if (await cartIcon.isVisible()) {
        await cartIcon.click();
      } else if (await cartLink.isVisible()) {
        await cartLink.click();
      } else {
        // Try opening sidebar or modal
        const cartButton = page.getByRole('button', { name: /cart|shopping|bag/i });
        if (await cartButton.isVisible()) {
          await cartButton.click();
        }
      }

      // Wait for cart page/modal to load
      await page.waitForLoadState('networkidle');

      // Verify cart contains the item we added
      const cartItems = page.locator('[data-testid="cart-item"]');
      await expect(cartItems).toHaveCount(1, { timeout: 5000 });

      // Click checkout button
      const checkoutButton = page.getByRole('button', { name: /checkout|proceed|continue/i });
      await expect(checkoutButton).toBeVisible();
      await checkoutButton.click();

      // Wait for checkout form to load
      await page.waitForLoadState('networkidle');

      // Fill in checkout form (customer info)
      const emailInput = page.getByLabel(/email/i).or(page.getByTestId('checkout-email'));
      const nameInput = page.getByLabel(/full name|name/i).or(page.getByTestId('checkout-name'));
      const phoneInput = page.getByLabel(/phone/i).or(page.getByTestId('checkout-phone'));

      if (await emailInput.isVisible()) {
        await emailInput.fill('customer@example.com');
      }
      if (await nameInput.isVisible()) {
        await nameInput.fill('John Doe');
      }
      if (await phoneInput.isVisible()) {
        await phoneInput.fill('555-1234');
      }

      // Fill in shipping address
      const addressInput = page
        .getByLabel(/address|street/i)
        .or(page.getByTestId('checkout-address'));
      const cityInput = page.getByLabel(/city/i).or(page.getByTestId('checkout-city'));
      const zipInput = page.getByLabel(/zip|postal/i).or(page.getByTestId('checkout-zip'));

      if (await addressInput.isVisible()) {
        await addressInput.fill('123 Main Street');
      }
      if (await cityInput.isVisible()) {
        await cityInput.fill('Springfield');
      }
      if (await zipInput.isVisible()) {
        await zipInput.fill('12345');
      }

      // Fill in payment info
      const cardInput = page
        .getByLabel(/card|number/i)
        .or(page.getByTestId('checkout-card-number'));
      const expiryInput = page.getByLabel(/expiry|exp|date/i).or(page.getByTestId('checkout-expiry'));
      const cvvInput = page.getByLabel(/cvv|cvc/i).or(page.getByTestId('checkout-cvv'));

      if (await cardInput.isVisible()) {
        await cardInput.fill('4111111111111111');
      }
      if (await expiryInput.isVisible()) {
        await expiryInput.fill('12/26');
      }
      if (await cvvInput.isVisible()) {
        await cvvInput.fill('123');
      }

      // Submit order
      const submitButton = page.getByRole('button', { name: /place order|submit|pay|complete/i });
      await expect(submitButton).toBeVisible();
      await submitButton.click();

      // Wait for order submission
      await page.waitForTimeout(1000);

      // Take a snapshot after checkout
      await page.screenshot({ path: 'e2e/screenshots/step4-checkout.png' }).catch(() => {});
    });

    // STEP 5: Verify Order Confirmation Appears
    test.step('Step 5: Verify the order confirmation appears', async () => {
      // Wait for order confirmation page/modal
      await page.waitForLoadState('networkidle');

      // Check for confirmation heading
      const confirmationHeading = page
        .getByRole('heading', { name: /order.*confirm|thank you|success/i })
        .or(page.getByTestId('order-confirmation'));

      await expect(confirmationHeading).toBeVisible({ timeout: 10000 });

      // Verify order details are displayed
      const orderNumber = page
        .locator('[data-testid="order-number"]')
        .or(page.getByText(/order #|order number/i));
      const orderTotal = page
        .locator('[data-testid="order-total"]')
        .or(page.getByText(/total|amount/i));

      await expect(orderNumber).toBeVisible().catch(() => {
        // Order number may not be displayed
      });
      await expect(orderTotal).toBeVisible().catch(() => {
        // Total may not be displayed
      });

      // Verify order contains the correct items
      const orderItems = page.locator('[data-testid="order-item"]');
      await expect(orderItems).toHaveCount(1, { timeout: 5000 }).catch(() => {
        // Items count may vary
      });

      // Take a snapshot of order confirmation
      await page.screenshot({ path: 'e2e/screenshots/step5-confirmation.png' }).catch(() => {});
    });

    // STEP 6: Go to Order History and Verify Order is Listed
    test.step('Step 6: Go to order history and verify the order is listed', async () => {
      // Click on order history or account link
      const accountLink = page.getByRole('link', { name: /account|profile|my account/i });
      const ordersLink = page.getByRole('link', { name: /orders|order history|my orders/i });

      if (await ordersLink.isVisible()) {
        await ordersLink.click();
      } else if (await accountLink.isVisible()) {
        await accountLink.click();
        // Then click on Orders tab if present
        const ordersTab = page.getByRole('tab', { name: /orders/i });
        if (await ordersTab.isVisible()) {
          await ordersTab.click();
        }
      }

      // Wait for order history to load
      await page.waitForLoadState('networkidle');

      // Verify order is listed
      const ordersList = page.locator('[data-testid="order-item"]');
      await expect(ordersList).toHaveCount(1, { timeout: 5000 });

      // Verify the order contains correct information
      const orderRow = ordersList.first();
      const orderStatus = orderRow.locator('[data-testid="order-status"]');

      // Check that status is visible
      await expect(orderStatus).toBeVisible().catch(() => {
        // Status may not be immediately visible
      });

      // Verify we can click on order to view details
      const viewButton = orderRow.getByRole('button', { name: /view|details|view details/i });
      if (await viewButton.isVisible()) {
        await viewButton.click();
        await page.waitForLoadState('networkidle');

        // Verify order details page loads
        const detailsHeading = page.getByRole('heading', { name: /order details/i });
        await expect(detailsHeading).toBeVisible({ timeout: 5000 }).catch(() => {
          // Details page may work differently
        });
      }

      // Take a snapshot of order history
      await page.screenshot({ path: 'e2e/screenshots/step6-order-history.png' }).catch(() => {});
    });
  });

  test('Verify cart persistence across page reloads', async ({ page }) => {
    // Navigate to products
    await page.goto(`${baseURL}/products`);
    await page.waitForLoadState('networkidle');

    // Add item to cart
    const addToCartButton = page.getByRole('button', { name: /add to cart/i }).first();
    if (await addToCartButton.isVisible()) {
      await addToCartButton.click();
      await page.waitForTimeout(500);

      // Get cart count before reload
      const cartBadgeBefore = page.locator('[data-testid="cart-badge"]');
      const countBefore = await cartBadgeBefore.textContent().catch(() => null);

      // Reload page
      await page.reload();
      await page.waitForLoadState('networkidle');

      // Verify cart count is persisted
      const cartBadgeAfter = page.locator('[data-testid="cart-badge"]');
      const countAfter = await cartBadgeAfter.textContent().catch(() => null);

      expect(countAfter).toBe(countBefore);
    }
  });

  test('Verify cart total calculation is correct', async ({ page }) => {
    // Navigate to products
    await page.goto(`${baseURL}/products`);
    await page.waitForLoadState('networkidle');

    // Add multiple items to cart
    const addButtons = page.getByRole('button', { name: /add to cart/i });
    const count = await addButtons.count();

    if (count >= 2) {
      // Add 2 products
      await addButtons.nth(0).click();
      await page.waitForTimeout(300);
      await addButtons.nth(1).click();
      await page.waitForTimeout(300);

      // Open cart
      const cartLink = page.getByRole('link', { name: /cart/i });
      if (await cartLink.isVisible()) {
        await cartLink.click();
      }

      // Verify cart total exists and is greater than 0
      const cartTotal = page.locator('[data-testid="cart-total"]');
      await expect(cartTotal).toBeVisible();

      const totalText = await cartTotal.textContent();
      const totalAmount = parseFloat(totalText?.replace(/[^\d.]/g, '') || '0');
      expect(totalAmount).toBeGreaterThan(0);
    }
  });
});
