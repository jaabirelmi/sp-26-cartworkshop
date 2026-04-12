# Test Execution Quick Reference

## Local Development Testing

### Frontend Quick Start

```bash
cd frontend

# Install dependencies (first time only)
npm install

# Run all tests
npm run test

# Development workflow: watch mode
npm run test:watch

# Interactive UI dashboard
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### Backend Quick Start

```bash
cd backend

# Restore packages (first time only)
dotnet restore

# Run all tests
dotnet test

# Run with verbose output
dotnet test -v normal

# Focus on one test file
dotnet test --filter "ClassName=ProductsControllerTests"

# Specific test method
dotnet test --filter "Name~HandlesPriceDecimalPrecision"
```

---

## Pre-Commit Checklist

Before pushing code:

### Frontend
```bash
cd frontend
npm run lint              # ESLint checks
npm run test              # All tests must pass
npm run test:coverage     # Verify coverage thresholds
```

✅ All tests pass  
✅ No lint errors  
✅ Coverage ≥ 80%

### Backend
```bash
cd backend
dotnet test               # All tests must pass
dotnet test /p:CollectCoverage=true  # Coverage report
```

✅ All tests pass  
✅ No compiler warnings  
✅ Coverage ≥ 75%

---

## Test Organization

### Frontend - `frontend/src/`

```
src/
├── reducers/
│   ├── cartReducer.ts
│   └── cartReducer.test.ts              ← 80+ tests
├── context/
│   ├── CartContext.tsx
│   └── CartContext.test.tsx             ← 25+ tests
└── components/
    ├── AddToCartButton/
    │   ├── AddToCartButton.tsx
    │   └── AddToCartButton.test.tsx     ← Future: 15+ tests
    ├── CartSidebar/
    │   ├── CartSidebar.tsx
    │   └── CartSidebar.test.tsx         ← Future: 20+ tests
    └── ...
```

### Backend - `backend/Tests/`

```
backend/
├── backend.csproj
├── backend.Tests.csproj                 ← xUnit + Moq + FluentAssertions
├── Controllers/
│   ├── ProductsController.cs
│   └── ProductsController.Tests.cs      ← 20+ tests
├── Data/
│   ├── MarketplaceContext.cs
│   └── MarketplaceContext.Tests.cs      ← 20+ tests
└── Tests/
    ├── ProductsControllerTests.cs       ← 20+ tests
    ├── MarketplaceContextTests.cs       ← 20+ tests
    └── CartIntegrationTests.cs          ← 10+ security tests
```

---

## Test Categories by OWASP Risk

### Injection (A03)
- **File:** `frontend/src/reducers/cartReducer.test.ts`
- **Test:** `should handle productName with HTML tags safely`
- **Focus:** XSS prevention in cart items

### Broken Access Control (A01)
- **File:** `backend/Tests/ProductsControllerTests.cs`
- **Test:** `GetAll_Returns200OK_WithProductList`
- **Focus:** Verify product visibility rules

### Cryptographic Failures (A02)
- **File:** `backend/Tests/GlobalExceptionHandler.Tests.cs` (future)
- **Focus:** No secrets in error messages, HTTPS enforcement

### Insecure Design (A04)
- **File:** `frontend/src/reducers/cartReducer.test.ts`
- **Tests:** Price validation, quantity validation, immutability
- **File:** `backend/Tests/MarketplaceContextTests.cs`
- **Tests:** Database constraints, decimal precision

### Vulnerable & Outdated Components (A06)
- **File:** `frontend/src/reducers/cartReducer.test.ts`
- **Tests:** Input bounds checking, float rejection

### Identification & Authentication (A07)
- **File:** `backend/Tests/CartController.Tests.cs` (future)
- **Focus:** Auth required on all cart endpoints

### Software & Data Integrity (A08)
- **File:** `backend/Tests/CartIntegrationTests.cs`
- **Tests:** Server-side total calculation, price immutability

### Logging & Monitoring (A09)
- **File:** `backend/Tests/GlobalExceptionHandler.Tests.cs` (future)
- **Focus:** Audit trails for cart modifications

### SSRF (A10)
- **File:** `frontend/src/reducers/cartReducer.test.ts`
- **Tests:** Image URL validation
- **File:** `backend/Tests/CartIntegrationTests.cs`
- **Tests:** URL protocol validation

---

## Common Test Patterns

### Frontend - Testing Reducer Actions

```typescript
import { describe, it, expect } from "vitest";
import { cartReducer, initialCartState } from "./cartReducer";

describe("cartReducer", () => {
  it("should add item to cart", () => {
    const action = {
      type: "ADD_TO_CART" as const,
      payload: {
        productId: 1,
        productName: "Test",
        price: 10.0,
      },
    };

    const newState = cartReducer(initialCartState, action);

    expect(newState.items).toHaveLength(1);
    expect(newState.items[0].quantity).toBe(1);
  });
});
```

### Backend - Testing Controller

```csharp
using Xunit;
using FluentAssertions;

public class ProductsControllerTests
{
    [Fact]
    public async Task GetAll_Returns200OK()
    {
        // Arrange
        var controller = new ProductsController(_context);

        // Act
        var result = await controller.GetAll(null, null, null);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        okResult.StatusCode.Should().Be(200);
    }
}
```

### Backend - Testing Database

```csharp
[Fact]
public void Product_PriceIsDecimal()
{
    // Arrange
    var context = CreateContext();
    var product = new Product { Price = 19.99m };

    // Act
    context.Products.Add(product);
    context.SaveChanges();

    // Assert
    var saved = context.Products.Find(product.Id);
    saved?.Price.Should().Be(19.99m);
}
```

---

## Files Created in This Session

### Documentation
- ✅ `TESTING-PLAN.md` - Comprehensive test planning document
- ✅ `TEST-SETUP.md` - Setup and execution guide
- ✅ `TEST-QUICK-REFERENCE.md` - This file

### Frontend Tests
- ✅ `frontend/vitest.config.ts` - Vitest configuration
- ✅ `frontend/package.json` - Updated with test dependencies and scripts
- ✅ `frontend/src/reducers/cartReducer.test.ts` - 80+ cart reducer tests
- ✅ `frontend/src/context/CartContext.test.tsx` - 25+ context tests

### Backend Tests & Configuration
- ✅ `backend/backend.Tests.csproj` - Test project setup
- ✅ `backend/Tests/ProductsControllerTests.cs` - 20+ controller tests
- ✅ `backend/Tests/MarketplaceContextTests.cs` - 20+ database tests
- ✅ `backend/Tests/CartIntegrationTests.cs` - 10+ security integration tests

---

## Next Steps

### Phase 1 - Immediate (Current)
- [ ] Run `npm install` in frontend to verify test setup
- [ ] Run `dotnet restore` in backend to verify test project
- [ ] Execute `npm run test` in frontend to verify tests pass
- [ ] Execute `dotnet test` in backend to verify tests pass
- [ ] Review test coverage reports

### Phase 2 - Component Tests (M4)
- [ ] `AddToCartButton.test.tsx` - 15+ tests
- [ ] `CartSidebar.test.tsx` - 20+ tests
- [ ] Integration tests for cart workflow

### Phase 3 - API Tests (M5)
- [ ] `CartController.Tests.cs` - API endpoint tests
- [ ] Auth/authorization tests
- [ ] Rate limiting tests

### Phase 4 - Security Tests (Post-MVP)
- [ ] End-to-end workflow tests
- [ ] OWASP Top 10 security verification
- [ ] Penetration testing scenarios

---

## Assertion Philosophy Reminders

✅ **DO**
- Write tests that verify business rules
- Assert on public behavior, not implementation
- Test security assumptions explicitly
- Include OWASP mapping in test comments
- Keep assertions simple and readable

❌ **DON'T**
- Weaken assertions to make tests pass
- Test private implementation details
- Skip security-related assertions
- Use vague assertions like `.toBeTruthy()`
- Mock unnecessarily (test real behavior)

---

## Test Execution Examples

### Run All Tests
```bash
npm run test          # Frontend
dotnet test           # Backend
```

### Run Specific Category
```bash
npm run test -- --grep "XSS"     # Frontend - XSS tests only
dotnet test --filter "Name~Injection"  # Backend - injection tests
```

### Watch Mode Development
```bash
npm run test:watch    # Re-run on file change
```

### Coverage Report
```bash
npm run test:coverage    # Frontend - creates coverage/ directory
dotnet test /p:CollectCoverage=true  # Backend - creates coverage report
```

---

## Troubleshooting

### Tests timeout
```bash
npm run test -- --reporter=verbose
# or
npm run test -- --bail  # Stop on first failure
```

### Clear test cache
```bash
rm -rf frontend/node_modules/.vite
dotnet clean
```

### Run single test file
```bash
npm run test -- cartReducer.test.ts
dotnet test --filter "ClassName=ProductsControllerTests"
```

### See test output
```bash
npm run test -- --reporter=verbose
dotnet test --logger:console
```

---

## Resources

- Vitest Documentation: https://vitest.dev/
- React Testing Library: https://testing-library.com/docs/react-testing-library/intro/
- xUnit.net: https://xunit.net/docs/getting-started/netcore
- FluentAssertions: https://fluentassertions.com/
- OWASP Testing Guide: https://owasp.org/www-project-web-security-testing-guide/

