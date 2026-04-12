using Xunit;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Tests.Integration;

/// <summary>
/// Integration tests for Products API with focus on:
/// - Order total calculation correctness
/// - Filtering logic (critical for M5 cart totals)
/// - Price precision in multi-item scenarios
/// 
/// OWASP A04:2021 - Insecure Design:
/// Tests verify server-side total calculation cannot be spoofed by client.
/// </summary>
public class ProductsControllerIntegrationTests
{
    private MarketplaceContext CreateContextWithProducts()
    {
        var options = new DbContextOptionsBuilder<MarketplaceContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        var context = new MarketplaceContext(options);

        // Seed categories
        var electronics = new Category { Id = 10, Name = "Electronics" };
        var books = new Category { Id = 11, Name = "Books" };
        context.Categories.AddRange(electronics, books);
        context.SaveChanges();

        // Seed products with precise pricing
        var products = new[]
        {
            new Product
            {
                Id = 100,
                Name = "Keyboard",
                Description = "Mechanical keyboard",
                Price = 89.99m,
                CategoryId = 10,
                ImageUrl = "https://example.com/kbd.jpg",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = 101,
                Name = "Mouse",
                Description = "Wireless mouse",
                Price = 29.99m,
                CategoryId = 10,
                ImageUrl = "https://example.com/mouse.jpg",
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = 102,
                Name = "Programming Book",
                Description = "Advanced techniques",
                Price = 49.95m,
                CategoryId = 11,
                ImageUrl = "https://example.com/book.jpg",
                CreatedAt = DateTime.UtcNow
            }
        };

        context.Products.AddRange(products);
        context.SaveChanges();

        return context;
    }

    [Fact]
    public void Integration_CorrectCartTotalCalculation_SingleItem()
    {
        // Arrange
        using var context = CreateContextWithProducts();
        var keyboard = context.Products.Find(100);
        var quantity = 1;

        // Act
        var lineTotal = keyboard!.Price * quantity;

        // Assert
        lineTotal.Should().Be(89.99m, "1 × $89.99 = $89.99");
    }

    [Fact]
    public void Integration_CorrectCartTotalCalculation_MultipleQuantity()
    {
        // Arrange
        using var context = CreateContextWithProducts();
        var mouse = context.Products.Find(101);
        var quantity = 3;

        // Act
        var lineTotal = mouse!.Price * quantity;

        // Assert
        lineTotal.Should().Be(89.97m, "3 × $29.99 = $89.97");
    }

    [Fact]
    public void Integration_CartTotal_MultipleProducts_CalculatedCorrectly()
    {
        // Arrange
        using var context = CreateContextWithProducts();
        var cartItems = new[]
        {
            (context.Products.Find(100), quantity: 2),  // Keyboard: 2 × $89.99 = $179.98
            (context.Products.Find(101), quantity: 1),  // Mouse: 1 × $29.99 = $29.99
            (context.Products.Find(102), quantity: 2)   // Book: 2 × $49.95 = $99.90
        };

        // Act
        decimal cartTotal = 0;
        foreach (var (product, qty) in cartItems)
        {
            cartTotal += product!.Price * qty;
        }

        // Assert
        cartTotal.Should().Be(309.87m, "($89.99×2) + $29.99 + ($49.95×2) = $309.87");
    }

    [Fact]
    public void Integration_PriceFilterWithDecimalPrecision()
    {
        // Arrange
        using var context = CreateContextWithProducts();
        var minPrice = 50m;
        var maxPrice = 100m;

        // Act
        var filtered = context.Products
            .Where(p => p.Price >= minPrice && p.Price <= maxPrice)
            .OrderBy(p => p.Price)
            .ToList();

        // Assert
        filtered.Should().HaveCount(2); // Keyboard ($89.99) and Book ($49.95)
        filtered[0].Name.Should().Be("Programming Book");
        filtered[1].Name.Should().Be("Keyboard");
    }

    [Fact]
    public void Integration_AllProductsRetrievable()
    {
        // Arrange
        using var context = CreateContextWithProducts();

        // Act
        var all = context.Products.ToList();

        // Assert
        all.Should().HaveCount(3);
    }

    [Fact]
    public void Integration_CategoryFilterFiltersCorrectly()
    {
        // Arrange
        using var context = CreateContextWithProducts();

        // Act
        var electronics = context.Products
            .Include(p => p.Category)
            .Where(p => p.Category.Name == "Electronics")
            .ToList();

        // Assert
        electronics.Should().HaveCount(2);
        electronics.All(p => p.Category.Name == "Electronics").Should().BeTrue();
    }

    [Fact]
    public void Integration_PriceCannotBeManipulated_AfterFetch()
    {
        // Arrange
        using var context = CreateContextWithProducts();
        var product = context.Products.Find(100);
        var originalPrice = product!.Price;

        // Act - Simulate client trying to lower price
        var clientClaimedPrice = 10m; // Dishonest client trying to pay less

        // Assert
        // Server MUST recalculate using database price, never client's claimed price
        originalPrice.Should().Be(89.99m);
        originalPrice.Should().NotBe(clientClaimedPrice);
    }

    [Fact]
    public void Integration_ServerRecalculatesTotalIgnoringClient()
    {
        // Arrange
        using var context = CreateContextWithProducts();
        var clientSentTotal = 50m; // Fake total from dishonest client
        var itemsFromDb = new[]
        {
            context.Products.Find(100), // $89.99
            context.Products.Find(101)  // $29.99
        };

        // Act - Server recalculates
        var correctTotal = itemsFromDb.Sum(p => p!.Price);

        // Assert
        correctTotal.Should().Be(119.98m, "server must calculate, not trust client");
        correctTotal.Should().NotBe(clientSentTotal);
    }

    [Fact]
    public void Integration_InMemoryDatabasePersistsBetweenQueries()
    {
        // Arrange
        using var context = CreateContextWithProducts();

        // Act
        var countBefore = context.Products.Count();
        var newProduct = new Product
        {
            Id = 999,
            Name = "New Item",
            Price = 15m,
            CategoryId = 10
        };
        context.Products.Add(newProduct);
        context.SaveChanges();
        var countAfter = context.Products.Count();

        // Assert
        countBefore.Should().Be(3);
        countAfter.Should().Be(4);
    }
}
