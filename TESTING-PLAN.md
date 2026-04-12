# Shopping Cart Testing Plan

## OWASP Security & Testing Strategy

This document outlines a comprehensive testing strategy for the Buckeye Marketplace shopping cart implementation, with emphasis on OWASP Top 10 security vulnerabilities.

---

## Part 1: Frontend Testing (React + TypeScript)

### 1.1 Cart Reducer Tests
**File:** `frontend/src/reducers/cartReducer.test.ts`

**Dependencies:** Vitest

**Test Suite: ADD_TO_CART Action**
- ✓ Add new item to empty cart
- ✓ Increment quantity when adding duplicate product
- ✓ Preserve other items in cart
- ✓ Handle invalid productId (0, negative, string manipulation)
- ✓ Reject XSS attempts in productName (HTML/script tags)
- ✓ Clamp price to safe numeric range (prevent price manipulation)
- ✓ Validate imageUrl is safe URL format (prevent XSS)

**Test Suite: REMOVE_FROM_CART Action**
- ✓ Remove item from cart correctly
- ✓ Preserve other items
- ✓ Handle removing non-existent product (idempotent)
- ✓ Handle removing from empty cart

**Test Suite: UPDATE_QUANTITY Action**
- ✓ Update quantity to valid positive number
- ✓ Remove item when quantity drops below 1
- ✓ Reject quantity mutations (float, negative, zero)
- ✓ Reject extremely large quantities (prevent memory DoS)
- ✓ Idempotent behavior (same quantity twice = same result)

**Test Suite: CLEAR_CART Action**
- ✓ Clear all items
- ✓ Idempotent on empty cart

**Test Suite: TOGGLE_CART Action**
- ✓ Toggle isOpen state correctly
- ✓ Repeated toggles alternate state

**OWASP Focus:**
- A03:2021 – Injection: Sanitize productName, imageUrl
- A05:2021 – Broken Access Control: Verify cart isolation (user can't see others' carts after implementation)
- A06:2021 – Vulnerable & Outdated Components: Validate inputs to prevent prototype pollution

---

### 1.2 Cart Hook Tests
**File:** `frontend/src/context/CartContext.test.tsx`

**Dependencies:** Vitest, React, @testing-library/react

**Test Suite: useCart Hook**
- ✓ Returns context within CartProvider
- ✓ Throws error outside CartProvider
- ✓ cartItemCount calculates correctly (verify sum formula)
- ✓ cartTotal calculates correctly with decimal prices
- ✓ dispatch is callable

**Test Suite: cartItemCount Calculation**
- ✓ Returns 0 for empty cart
- ✓ Sums quantities correctly
- ✓ Does not count items incorrectly after removals
- ✓ Handles edge case: very large quantities

**Test Suite: cartTotal Calculation**
- ✓ Returns 0 for empty cart
- ✓ Calculates price × quantity per item
- ✓ Sums multiple items correctly
- ✓ Handles decimal prices correctly (float precision)
- ✓ Result is non-negative (invariant)

**OWASP Focus:**
- A04:2021 – Insecure Design: Ensure context provides proper boundaries
- Floating point precision: Prevent price calculation errors

---

### 1.3 AddToCartButton Component Tests
**File:** `frontend/src/components/AddToCartButton/AddToCartButton.test.tsx`

**Dependencies:** Vitest, @testing-library/react, @testing-library/user-event

**Test Suite: Button Rendering**
- ✓ Renders with correct aria-label
- ✓ Displays accessible button text
- ✓ Disables button when product data is invalid
- ✓ Disabled state has aria-disabled

**Test Suite: Click Handler**
- ✓ Dispatches ADD_TO_CART action on click
- ✓ Passes correct product data to action
- ✓ Shows success feedback (toast/notification)
- ✓ Button remains functional for repeated clicks

**Test Suite: Input Validation**
- ✓ Rejects missing productId
- ✓ Rejects non-numeric productId
- ✓ Rejects negative or zero prices
- ✓ Handles missing productName gracefully
- ✓ Sanitizes imageUrl before dispatching

**OWASP Focus:**
- A01:2021 – Broken Access Control: Verify user can only add products they can see
- A07:2021 – Identification & Authentication (future): Ensure add-to-cart audit trail

---

### 1.4 CartSidebar Component Tests
**File:** `frontend/src/components/CartSidebar/CartSidebar.test.tsx`

**Test Suite: Display**
- ✓ Shows empty state when cart is empty
- ✓ Lists all items in cart
- ✓ Displays correct quantity for each item
- ✓ Shows total price
- ✓ Shows item count in header

**Test Suite: Interaction**
- ✓ Remove button deletes item from cart
- ✓ Quantity field updates correctly
- ✓ Checkout button is enabled only when cart is not empty
- ✓ Can toggle sidebar open/closed

**Test Suite: Accessibility**
- ✓ All buttons have aria-labels
- ✓ Quantity input is labeled
- ✓ Remove button announces action
- ✓ Loading states are announced

**Test Suite: Security**
- ✓ XSS: Product names render safely (not as HTML)
- ✓ Price display cannot be manipulated by data
- ✓ Quantity field rejects non-numeric input

**OWASP Focus:**
- A03:2021 – Injection: XSS prevention in product name/description display

---

### 1.5 Integration Tests
**File:** `frontend/src/tests/integration/cart.integration.test.tsx`

**Test Suite: Cart Workflow**
- ✓ Add product → cart updates → total recalculates
- ✓ Add same product twice → quantity increments
- ✓ Remove item → cart updates → total recalculates
- ✓ Clear cart → all items removed → total = 0
- ✓ Toggle sidebar → visibility changes

**Test Suite: Data Persistence**
- ✓ Cart persists when navigating between pages (via context)
- ✓ Cart survives component remount

**Test Suite: Security Workflows**
- ✓ Cannot add product with negative price
- ✓ Cannot set quantity to non-positive number
- ✓ Cannot update total through direct state manipulation (immutability)

**OWASP Focus:**
- A05:2021 – Broken Access Control: Cart is user-scoped (mock user context)
- A09:2021 – Security Logging & Monitoring: Track cart modifications

---

## Part 2: Backend Testing (.NET API)

### 2.1 Project Setup
**File:** `backend/backend.Tests.csproj`

**Create parallel test project with:**
- xUnit framework
- Moq for mocking
- FluentAssertions for readable assertions

---

### 2.2 Products Controller Tests
**File:** `backend/Controllers/ProductsController.Tests.cs`

**Test Suite: GET /api/products**
- ✓ Returns 200 OK
- ✓ Returns array of products
- ✓ Each product has required fields (id, name, price, category)
- ✓ Prices are positive decimals
- ✓ No sensitive fields exposed (e.g., cost, discount code)

**Test Suite: GET /api/products/{id}**
- ✓ Returns 200 OK for valid product
- ✓ Returns 404 for non-existent product
- ✓ Returns correct product data
- ✓ Cannot access products outside user's allowed categories (future auth)

**OWASP Focus:**
- A01:2021 – Broken Access Control: Verify product visibility rules
- A04:2021 – Insecure Design: Products are read-only for unprivileged users

---

### 2.3 Cart Controller Tests (Future)
**File:** `backend/Controllers/CartController.Tests.cs`

**Test Suite: POST /api/cart/add**
- ✓ Returns 201 Created
- ✓ Validates productId exists before adding
- ✓ Validates quantity is positive integer
- ✓ Validates price matches server-side product price (prevent price manipulation)
- ✓ Rejects negative quantities
- ✓ Rejects zero quantities
- ✓ Rejects extremely large quantities
- ✓ Rate limits requests (prevent cart bomb attacks)

**Test Suite: GET /api/cart**
- ✓ Returns 200 OK
- ✓ Returns only current user's cart (auth required)
- ✓ Returns 401 Unauthorized if not authenticated
- ✓ Returns current total calculated server-side

**Test Suite: PUT /api/cart/items/{productId}**
- ✓ Updates quantity successfully
- ✓ Validates new quantity is positive
- ✓ Returns 404 if product not in cart
- ✓ Returns 400 if quantity invalid

**Test Suite: DELETE /api/cart/items/{productId}**
- ✓ Removes item from cart
- ✓ Returns 204 No Content
- ✓ Returns 404 if product not in cart
- ✓ Idempotent (deleting twice doesn't error)

**Test Suite: DELETE /api/cart**
- ✓ Clears entire cart
- ✓ Returns 204 No Content
- ✓ Idempotent

**OWASP Focus:**
- A01:2021 – Broken Access Control: Verify user isolation (can't modify another user's cart)
- A02:2021 – Cryptographic Failures: Ensure prices sent over HTTPS only
- A03:2021 – Injection: Validate all numeric inputs server-side
- A04:2021 – Insecure Design: Verify prices cannot be manipulated client-side
- A07:2021 – Identification & Authentication: Authentication on all cart endpoints
- A08:2021 – Software & Data Integrity Failures: Validate cart total is calculated server-side
- A10:2021 – Server-Side Request Forgery: Validate productIds refer to real products user can purchase

---

### 2.4 Global Exception Handler Tests
**File:** `backend/Middleware/GlobalExceptionHandler.Tests.cs`

**Test Suite: Exception Handling**
- ✓ Catches ArgumentException and returns 400
- ✓ Catches validation errors and returns 400
- ✓ Catches unhandled exceptions and returns 500
- ✓ Never exposes stack traces in production
- ✓ Logs all exceptions properly
- ✓ Returns JSON response in all cases

**OWASP Focus:**
- A04:2021 – Insecure Design: Error handling reveals nothing about internals

---

### 2.5 Entity Framework Context Tests
**File:** `backend/Data/MarketplaceContext.Tests.cs`

**Test Suite: Database Initialization**
- ✓ Creates in-memory database correctly
- ✓ Seeds test data
- ✓ Product constraints enforced (e.g., price > 0)

**Test Suite: Data Integrity**
- ✓ Cannot insert product with negative price
- ✓ Cannot insert product with null name
- ✓ Cannot insert duplicate product IDs
- ✓ Cannot insert product with invalid category

**OWASP Focus:**
- A04:2021 – Insecure Design: Enforce business rule constraints at database level

---

### 2.6 Integration Tests
**File:** `backend/Tests/IntegrationTests.cs`

**Test Suite: End-to-End Workflows**
- ✓ Get all products → add to cart → retrieve cart → total matches
- ✓ Add product → update quantity → remove → cart empty
- ✓ Clear cart → verify empty
- ✓ Price calculation handles decimals correctly

**Test Suite: Security Workflows**
- ✓ Cannot add product with price different from server
- ✓ Cannot access cart without authentication (future)
- ✓ Cannot modify another user's cart (future)
- ✓ Cannot bypass quantity validation

**OWASP Focus:**
- A04:2021 – Insecure Design: End-to-end business rules

---

## Part 3: OWASP Security Test Coverage

### Critical Controls for Shopping Cart

| OWASP Risk | Test | Frontend | Backend |
|-----------|------|----------|---------|
| A01 – Broken Access Control | Verify user isolation, single tenant cart access | useCart isolation test | CartController auth test |
| A02 – Cryptographic Failures | HTTPS only, no secrets in logs | N/A | Exception handler test |
| A03 – Injection | Sanitize product names, URLs | cartReducer XSS tests | Input validation tests |
| A04 – Insecure Design | Price immutability, server-side total | Redux immutability tests | Price calculation test |
| A05 – Broken Access Control (repeat) | Verify cart modification permissions | N/A | PUT/DELETE endpoint auth |
| A06 – Vulnerable Components | Validate all inputs | Quantity bounds tests | Quantity bounds tests |
| A07 – Identification & Auth | Auth required for all cart endpoints | N/A | POST/PUT/DELETE auth |
| A08 – Software & Data Integrity | Server-side total, no client mutations | cartTotal calculation | GET cart endpoint |
| A09 – Logging & Monitoring | Log all cart modifications | N/A | Audit trail for cart changes |
| A10 – SSRF | Validate imgURL format, no arbitrary URLs | imageUrl format test | N/A |

---

## Part 4: Test Execution & CI/CD

### Frontend Test Commands
```bash
npm run test                    # Run all tests
npm run test:watch            # Watch mode
npm run test:coverage         # Coverage report
npm run test -- --ui          # UI mode
```

### Backend Test Commands
```bash
dotnet test                    # Run all tests
dotnet test --logger:trx      # TRX format for CI
dotnet test /p:CollectCoverage=true  # Coverage
```

### Pre-commit Checks
- ✓ All unit tests pass
- ✓ All integration tests pass
- ✓ No console warnings
- ✓ Coverage threshold met (80%+)
- ✓ ESLint passes (frontend)
- ✓ FxCop/StyleCop passes (backend)

---

## Part 5: Assertion Philosophy

**Core Principle: Never weaken assertions to make tests pass.**

- Tests verify behavior, not implementation details
- Assertions describe business rules and security requirements
- If a test fails, fix the code, not the test
- All numeric assertions include precision handling (e.g., decimal places)
- All security assertions include specific attack scenarios
- All state mutations are immutability-verified

---

## Implementation Timeline

1. **Phase 1:** Frontend testing infrastructure + cart reducer tests
2. **Phase 2:** Cart component tests
3. **Phase 3:** Backend test project + Product controller tests
4. **Phase 4:** Cart API tests (post M5)
5. **Phase 5:** Security integration tests
6. **Phase 6:** CI/CD pipeline integration

