using Xunit;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;
using backend.Controllers;
using backend.Data;
using backend.Models;

namespace backend.Tests.Controllers;

public class ProductsControllerTests
{
    private readonly MarketplaceContext _context;
    private readonly ProductsController _controller;

    public ProductsControllerTests()
    {
        // Arrange: Create in-memory database for testing
        var options = new DbContextOptionsBuilder<MarketplaceContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        _context = new MarketplaceContext(options);
        _controller = new ProductsController(_context);

        // Seed test data
        SeedTestData();
    }

    private void SeedTestData()
    {
        var electronics = new Category { Id = 1, Name = "Electronics" };
        var books = new Category { Id = 2, Name = "Books" };

        _context.Categories.AddRange(electronics, books);
        _context.SaveChanges();

        var products = new[]
        {
            new Product
            {
                Id = 1,
                Name = "Wireless Headphones",
                Description = "Noise-cancelling headphones",
                Price = 149.99m,
                CategoryId = 1,
                ImageUrl = "https://example.com/headphones.jpg"
            },
            new Product
            {
                Id = 2,
                Name = "Mechanical Keyboard",
                Description = "RGB keyboard",
                Price = 89.99m,
                CategoryId = 1,
                ImageUrl = "https://example.com/keyboard.jpg"
            },
            new Product
            {
                Id = 3,
                Name = "Clean Code",
                Description = "Software craftsmanship handbook",
                Price = 34.99m,
                CategoryId = 2,
                ImageUrl = "https://example.com/clean-code.jpg"
            }
        };

        _context.Products.AddRange(products);
        _context.SaveChanges();
    }

    // OWASP A01:2021 - Broken Access Control: Verify product visibility
    [Fact]
    public async Task GetAll_Returns200OK_WithProductList()
    {
        // Act
        var result = await _controller.GetAll(category: null, minPrice: null, maxPrice: null);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var products = okResult.Value.Should().BeAssignableTo<IEnumerable<dynamic>>().Subject.ToList();
        products.Should().HaveCount(3);
    }

    [Fact]
    public async Task GetAll_ReturnsProductsWithRequiredFields()
    {
        // Act
        var result = await _controller.GetAll(category: null, minPrice: null, maxPrice: null);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var productsResult = (IEnumerable<dynamic>)okResult.Value!;
        var products = productsResult.ToList();

        foreach (var product in products)
        {
            // Verify required fields exist
            product.Should().HaveProperty("Id");
            product.Should().HaveProperty("Name");
            product.Should().HaveProperty("Price");
            product.Should().HaveProperty("CategoryName");
        }
    }

    // OWASP A04:2021 - Insecure Design: Prices are non-negative
    [Fact]
    public async Task GetAll_AllPricesArePositive()
    {
        // Act
        var result = await _controller.GetAll(category: null, minPrice: null, maxPrice: null);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var productsResult = (IEnumerable<dynamic>)okResult.Value!;
        var products = productsResult.ToList();

        foreach (var product in products)
        {
            var price = (decimal)product.Price;
            price.Should().BeGreaterThan(0, "product prices must be positive");
        }
    }

    // OWASP A04:2021 - Insecure Design: No sensitive fields exposed
    [Fact]
    public async Task GetAll_DoesNotExposeProductCost()
    {
        // Act
        var result = await _controller.GetAll(category: null, minPrice: null, maxPrice: null);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var productsResult = (IEnumerable<dynamic>)okResult.Value!;
        var firstProduct = productsResult.FirstOrDefault();

        // Should not have Cost or DiscountCode fields
        var productDict = (IDictionary<string, object>)firstProduct!;
        productDict.Keys.Should().NotContain("Cost", "sensitive fields should not be exposed");
        productDict.Keys.Should().NotContain("DiscountCode", "sensitive fields should not be exposed");
    }

    [Fact]
    public async Task GetAll_FilterByCategory_ReturnsMatchingProducts()
    {
        // Act
        var result = await _controller.GetAll(category: "Electronics", minPrice: null, maxPrice: null);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var products = ((IEnumerable<dynamic>)okResult.Value!).ToList();

        products.Should().HaveCount(2);
        products.All(p => p.CategoryName == "Electronics").Should().BeTrue();
    }

    [Fact]
    public async Task GetAll_FilterByMinPrice_ReturnsProductsAboveThreshold()
    {
        // Act
        var result = await _controller.GetAll(category: null, minPrice: 100m, maxPrice: null);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var products = ((IEnumerable<dynamic>)okResult.Value!).ToList();

        products.Should().HaveCount(1);
        products[0].Name.Should().Be("Wireless Headphones");
        ((decimal)products[0].Price).Should().BeGreaterThanOrEqualTo(100m);
    }

    [Fact]
    public async Task GetAll_FilterByMaxPrice_ReturnsProductsBelowThreshold()
    {
        // Act
        var result = await _controller.GetAll(category: null, minPrice: null, maxPrice: 100m);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var products = ((IEnumerable<dynamic>)okResult.Value!).ToList();

        products.Should().HaveCount(2);
        products.All(p => ((decimal)p.Price) <= 100m).Should().BeTrue();
    }

    [Fact]
    public async Task GetAll_FilterByPriceRange_ReturnsProductsInRange()
    {
        // Act
        var result = await _controller.GetAll(category: null, minPrice: 50m, maxPrice: 100m);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var products = ((IEnumerable<dynamic>)okResult.Value!).ToList();

        products.Should().HaveCount(1);
        products[0].Name.Should().Be("Mechanical Keyboard");
    }

    [Fact]
    public async Task GetById_WithValidId_Returns200OK()
    {
        // Act
        var result = await _controller.GetById(1);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var product = okResult.Value.Should().BeOfType<dynamic>().Subject;
        product.Id.Should().Be(1);
        product.Name.Should().Be("Wireless Headphones");
    }

    [Fact]
    public async Task GetById_WithValidId_ReturnsProductWithRequiredFields()
    {
        // Act
        var result = await _controller.GetById(1);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var product = okResult.Value.Should().BeOfType<dynamic>().Subject;

        product.Should().HaveProperty("Id");
        product.Should().HaveProperty("Name");
        product.Should().HaveProperty("Price");
        product.Should().HaveProperty("CategoryName");
        ((decimal)product.Price).Should().BeGreaterThan(0);
    }

    [Fact]
    public async Task GetById_WithNonExistentId_Returns404NotFound()
    {
        // Act
        var result = await _controller.GetById(999);

        // Assert
        result.Result.Should().BeOfType<NotFoundResult>();
    }

    [Fact]
    public async Task GetById_WithZeroId_Returns404NotFound()
    {
        // Act
        var result = await _controller.GetById(0);

        // Assert
        result.Result.Should().BeOfType<NotFoundResult>();
    }

    [Fact]
    public async Task GetById_WithNegativeId_Returns404NotFound()
    {
        // Act
        var result = await _controller.GetById(-1);

        // Assert
        result.Result.Should().BeOfType<NotFoundResult>();
    }

    // OWASP A04:2021 - Insecure Design: Product prices match exactly
    [Fact]
    public async Task GetById_ReturnsPriceWithCorrectPrecision()
    {
        // Act
        var result = await _controller.GetById(1);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var product = okResult.Value.Should().BeOfType<dynamic>().Subject;
        ((decimal)product.Price).Should().Be(149.99m);
    }

    [Fact]
    public async Task GetAll_WithNullFilters_ReturnsAllProducts()
    {
        // Act
        var result = await _controller.GetAll(category: null, minPrice: null, maxPrice: null);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var products = ((IEnumerable<dynamic>)okResult.Value!).ToList();
        products.Should().HaveCount(3);
    }

    [Fact]
    public async Task GetAll_WithEmptyCategory_ReturnsAllProducts()
    {
        // Act
        var result = await _controller.GetAll(category: string.Empty, minPrice: null, maxPrice: null);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var products = ((IEnumerable<dynamic>)okResult.Value!).ToList();
        products.Should().HaveCount(3, "empty category filter should be ignored");
    }

    [Fact]
    public async Task GetAll_WithNonExistentCategory_ReturnsEmptyList()
    {
        // Act
        var result = await _controller.GetAll(category: "NonExistent", minPrice: null, maxPrice: null);

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var products = ((IEnumerable<dynamic>)okResult.Value!).ToList();
        products.Should().BeEmpty();
    }

    [Fact]
    public void Dispose()
    {
        _context.Dispose();
    }
}
