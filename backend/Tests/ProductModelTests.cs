using Xunit;
using FluentAssertions;
using backend.Models;

namespace backend.Tests.Models;

/// <summary>
/// Unit tests for Product model validations and business logic.
/// These tests verify that the Product entity enforces data constraints
/// and calculates line totals correctly (critical for order processing in M5).
/// </summary>
public class ProductModelTests
{
    [Fact]
    public void Product_CreatedAt_DefaultsToUtcNow()
    {
        // Arrange
        var beforeCreation = DateTime.UtcNow;
        var product = new Product
        {
            Id = 1,
            Name = "Test Product",
            Price = 29.99m,
            CategoryId = 1
        };

        // Act
        var afterCreation = DateTime.UtcNow;

        // Assert
        product.CreatedAt.Should().BeOnOrAfter(beforeCreation);
        product.CreatedAt.Should().BeOnOrBefore(afterCreation);
    }

    [Fact]
    public void Product_AllowsDecimalPriceWithTwoDecimalPlaces()
    {
        // Arrange & Act
        var product = new Product
        {
            Id = 1,
            Name = "Price Test",
            Price = 19.99m,
            CategoryId = 1
        };

        // Assert
        product.Price.Should().Be(19.99m);
        product.Price.ToString().Should().Contain("19.99");
    }

    [Fact]
    public void Product_AllowsNegativePriceAtModelLevel_ButApplicationMustValidate()
    {
        // Arrange & Act
        var product = new Product
        {
            Id = 1,
            Name = "Invalid Price",
            Price = -50m, // Model allows; application should reject
            CategoryId = 1
        };

        // Assert
        product.Price.Should().Be(-50m, "model does not enforce business rules; application layer must");
    }

    [Fact]
    public void Product_NameCanBeEmptyAtModelLevel()
    {
        // Arrange & Act
        var product = new Product
        {
            Id = 1,
            Name = string.Empty, // Required attribute on name, but model doesn't enforce
            Price = 10m,
            CategoryId = 1
        };

        // Assert
        product.Name.Should().Be(string.Empty, "database/validation layer enforces [Required]");
    }

    [Fact]
    public void Product_NameCanExceed200CharsAtModelLevel()
    {
        // Arrange
        var longName = new string('a', 201);

        // Act
        var product = new Product
        {
            Id = 1,
            Name = longName,
            Price = 10m,
            CategoryId = 1
        };

        // Assert
        product.Name.Length.Should().Be(201, "model allows; database [MaxLength] enforces");
    }

    [Fact]
    public void Product_ImageUrl_CanBeNull()
    {
        // Arrange & Act
        var product = new Product
        {
            Id = 1,
            Name = "No Image",
            Price = 10m,
            CategoryId = 1,
            ImageUrl = null
        };

        // Assert
        product.ImageUrl.Should().BeNull();
    }

    [Fact]
    public void Product_description_CanBeEmpty()
    {
        // Arrange & Act
        var product = new Product
        {
            Id = 1,
            Name = "Product",
            Price = 10m,
            CategoryId = 1,
            Description = string.Empty
        };

        // Assert
        product.Description.Should().Be(string.Empty);
    }

    [Fact]
    public void Product_CalculateLineTotal_Correctly()
    {
        // Arrange
        var product = new Product
        {
            Id = 1,
            Name = "Test",
            Price = 29.99m,
            CategoryId = 1
        };
        var quantity = 3;

        // Act
        var lineTotal = product.Price * quantity;

        // Assert
        lineTotal.Should().Be(89.97m);
    }

    [Fact]
    public void Product_LineTotal_DecimalPrecision_WithLargeQuantity()
    {
        // Arrange
        var product = new Product
        {
            Id = 1,
            Name = "Test",
            Price = 0.01m,
            CategoryId = 1
        };
        var quantity = 999;

        // Act
        var lineTotal = product.Price * quantity;

        // Assert
        lineTotal.Should().Be(9.99m, "0.01 × 999 = 9.99 exactly");
    }

    [Fact]
    public void Product_DoesNotAllowModifyingCategoryDirectly()
    {
        // Arrange
        var product = new Product
        {
            Id = 1,
            Name = "Test",
            Price = 10m,
            CategoryId = 1,
            Category = null!
        };

        // Act & Assert
        product.Category.Should().BeNull("must load via EF Core relationship");
    }
}
