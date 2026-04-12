# Shopping Cart Testing - Setup & Execution Guide

## Frontend Testing Setup

### Installation

From the `frontend/` directory:

```bash
npm install
```

This installs all test dependencies:
- **Vitest** - Fast unit test framework
- **@testing-library/react** - React component testing utilities
- **@testing-library/user-event** - User interaction simulation
- **jsdom** - DOM implementation for Node.js

### Running Tests

```bash
# Run all tests once
npm run test

# Run tests in watch mode (re-runs on file change)
npm run test:watch

# Run tests with UI dashboard
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### Test Files

- **`src/reducers/cartReducer.test.ts`** - Cart state machine tests
  - 80+ test cases covering all actions and security scenarios
  - OWASP injection prevention tests
  - Immutability invariant checks

- **`src/context/CartContext.test.tsx`** - Cart context & hooks tests
  - Component provider tests
  - Derived state calculations (itemCount, total)
  - Floating point precision tests
  - State isolation tests

### Test Coverage Goals

- **Lines:** 80%+
- **Functions:** 80%+
- **Branches:** 75%+
- **Statements:** 80%+

### Key Test Scenarios

#### Security Tests (OWASP)
- XSS prevention in product names and URLs
- Price immutability (cannot modify via state)
- Quantity validation (no non-positive values)
- Input bounds checking (prevent DoS)

#### Business Logic Tests
- Add to cart (new item + duplicate)
- Remove from cart (idempotent)
- Update quantity (validation + removal at 0)
- Clear cart
- Toggle sidebar

#### Calculation Tests
- `cartItemCount` correctly sums quantities
- `cartTotal` correctly multiplies price × quantity
- Decimal precision handling (e.g., $19.99)
- Non-negative total invariant

---

## Backend Testing Setup

### Prerequisites

- .NET 10.0 SDK or later
- Visual Studio, VS Code, or Rider IDE (optional)

### Installation

```bash
cd backend

# Restore NuGet packages
dotnet restore
```

### Test Project Structure

- **`backend.Tests.csproj`** - Test project configuration
  - xUnit test framework
  - Moq for mocking
  - FluentAssertions for readable tests
  - In-memory EF Core provider

### Running Tests

```bash
# Run all tests
dotnet test

# Run with verbose output
dotnet test --logger:console --verbosity:detailed

# Run specific test class
dotnet test --filter "ClassName=MarketplaceContextTests"

# Run specific test method
dotnet test --filter "Name~GetById_WithValidId"

# Run with code coverage
dotnet test /p:CollectCoverage=true

# Run in watch mode (requires dotnet watch)
dotnet watch test
```

### Test Files

- **`Tests/ProductsControllerTests.cs`** - Products API endpoint tests
  - 20+ test cases for GetAll and GetById endpoints
  - Filter validation (category, price range)
  - Status code assertions (200, 404)
  - OWASP A01 (broken access control)
  - OWASP A04 (insecure design - price validation)

- **`Tests/MarketplaceContextTests.cs`** - Database integrity tests
  - 20+ test cases for entity validation
  - Constraint enforcement
  - Relationship integrity
  - Decimal precision verification
  - OWASP A04 (insecure design - database constraints)

### Test Coverage Goals

- Controllers: 80%+ line coverage
- Models: 90%+ line coverage
- Overall: 75%+ line coverage

### Key Test Scenarios

#### Products Controller Tests
- `GetAll()` - returns 200 OK with all products
- `GetAll(category=X)` - filters by category
- `GetAll(minPrice=X, maxPrice=Y)` - price range filtering
- `GetById(id)` - returns 200 OK with product
- `GetById(999)` - returns 404 Not Found
- Price validation (positive, decimal precision)
- Sensitive field exclusion (cost, discount code)

#### Database Context Tests
- Default categories seeded correctly
- Default products seeded correctly
- Entity constraints enforced
- Relationship integrity
- Decimal column precision (12,2)
- Duplicate ID prevention
- Required fields validation
- Max length validation

---

## OWASP Security Test Coverage

### Frontend

| OWASP Risk | Test File | Test Case |
|-----------|-----------|-----------|
| A03 - Injection (XSS) | `cartReducer.test.ts` | `should handle productName with HTML tags safely` |
| A03 - Injection (XSS) | `cartReducer.test.ts` | `should handle imageUrl safely` |
| A04 - Insecure Design | `cartReducer.test.ts` | `should preserve price exactly as provided` |
| A04 - Insecure Design | `CartContext.test.tsx` | `should handle decimal prices correctly` |
| A06 - Vulnerable Components | `cartReducer.test.ts` | `should reject extremely large quantities` |
| A06 - Vulnerable Components | `cartReducer.test.ts` | `should reject float quantities` |

### Backend

| OWASP Risk | Test File | Test Case |
|-----------|-----------|-----------|
| A01 - Broken Access Control | `ProductsControllerTests.cs` | `GetAll returns all products user can see` |
| A04 - Insecure Design | `ProductsControllerTests.cs` | `all prices are positive` |
| A04 - Insecure Design | `MarketplaceContextTests.cs` | `Price decimal precision` |
| A04 - Insecure Design | `ProductsControllerTests.cs` | `does not expose cost or discount code` |

---

## CI/CD Integration

### Pre-commit Checks

Run before committing code:

```bash
# Frontend
cd frontend
npm run lint
npm run test
npm run test:coverage

# Backend
cd ../backend
dotnet test
dotnet test /p:CollectCoverage=true
```

### GitHub Actions Example

Create `.github/workflows/tests.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: cd frontend && npm install && npm run test

  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '10.0.x'
      - run: cd backend && dotnet test
```

---

## Assertion Philosophy

### Core Principle
**Never weaken assertions to make tests pass.** Tests verify behavior, not implementation details.

### Guidelines

1. **Business Rule Assertions**
   - Verify cart total = sum(price × quantity)
   - Verify quantities must be positive integers
   - Verify prices must be positive decimals

2. **Security Assertions**
   - Verify no XSS payload execution
   - Verify prices immutable from client
   - Verify no sensitive fields exposed

3. **Type Safety Assertions**
   - Verify numeric types are decimal (prices), not float
   - Verify quantity is integer
   - Verify all IDs are positive

4. **Invariant Assertions**
   - Verify cart total never negative
   - Verify quantities never non-positive
   - Verify prices never negative

### Example: Fix Code, Not Test

❌ **WRONG**: Weaken the assertion
```csharp
// Test expects: product.Price.Should().Be(149.99m);
// Code returns: 150.00m
// Solution: Change test to expect 150.00m ← WRONG!
product.Price.Should().Be(150.00m);
```

✅ **RIGHT**: Fix the code
```csharp
// Test expects: product.Price.Should().Be(149.99m);
// Code returns: 150.00m
// Solution: Fix code to return correct price
// Change API response to use correct price from database
```

---

## Troubleshooting

### Frontend Test Issues

**"Cannot find module '@testing-library/react'"**
```bash
npm install
```

**"vitest: command not found"**
```bash
npx vitest
# or add 'npm run test' to scripts
```

**Tests timeout**
```bash
# Increase timeout
npm run test -- --reporter=verbose
```

### Backend Test Issues

**"No test sources found"**
- Ensure test files are in the project directory
- Check that `backend.Tests.csproj` references `backend.csproj`

**"Data inconsistency between tests"**
- Each test creates a fresh in-memory database
- Use `Guid.NewGuid().ToString()` for database names (prevents conflicts)

**"DbUpdateException during tests"**
- Verify foreign keys are set correctly
- Ensure categories are seeded before adding products

---

## Adding New Tests

### Frontend

1. Create test file: `src/components/MyComponent/MyComponent.test.tsx`
2. Import test utilities:
   ```typescript
   import { describe, it, expect } from "vitest";
   import { render, screen } from "@testing-library/react";
   ```
3. Write test:
   ```typescript
   describe("MyComponent", () => {
     it("should render correctly", () => {
       render(<MyComponent />);
       expect(screen.getByText("Expected Text")).toBeInTheDocument();
     });
   });
   ```

### Backend

1. Create test file: `Tests/MyFeatureTests.cs`
2. Use xUnit and FluentAssertions:
   ```csharp
   using Xunit;
   using FluentAssertions;

   public class MyFeatureTests
   {
     [Fact]
     public void MyMethod_WithCondition_ReturnsExpectedResult()
     {
       // Arrange
       var input = "test";
       
       // Act
       var result = MyMethod(input);
       
       // Assert
       result.Should().Be("expected");
     }
   }
   ```

---

## Test Maintenance

- Review tests monthly for coverage gaps
- Update tests when business rules change
- Never delete failing tests - fix them or document as known issues
- Keep test data realistic and representative
- Use `[Skip]` attribute for temporarily disabled tests with explanation

