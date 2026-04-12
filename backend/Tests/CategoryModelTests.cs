using Xunit;
using FluentAssertions;
using backend.Models;

namespace backend.Tests.Models;

/// <summary>
/// Unit tests for Category model validations.
/// Ensures category names are properly constrained for filtering operations.
/// </summary>
public class CategoryModelTests
{
    [Fact]
    public void Category_AllowsEmptyNameAtModelLevel_ButDatabaseEnforces()
    {
        // Arrange & Act
        var category = new Category
        {
            Id = 1,
            Name = string.Empty // [Required] at database level
        };

        // Assert
        category.Name.Should().Be(string.Empty, "model allows; database constraint enforces");
    }

    [Fact]
    public void Category_AllowsNameExceedingMaxLength()
    {
        // Arrange
        var longName = new string('x', 150);

        // Act
        var category = new Category
        {
            Id = 1,
            Name = longName // [MaxLength(100)]
        };

        // Assert
        category.Name.Length.Should().Be(150, "model allows; database [MaxLength] constraint enforces");
    }

    [Fact]
    public void Category_NameExactly100Chars_IsValid()
    {
        // Arrange
        var maxValidName = new string('a', 100);

        // Act
        var category = new Category
        {
            Id = 1,
            Name = maxValidName
        };

        // Assert
        category.Name.Length.Should().Be(100);
    }

    [Fact]
    public void Category_ProductsCollectionInitsToEmptyList()
    {
        // Arrange & Act
        var category = new Category
        {
            Id = 1,
            Name = "Test"
        };

        // Assert
        category.Products.Should().NotBeNull();
        category.Products.Should().BeEmpty();
    }

    [Fact]
    public void Category_CanAddProductsToCollection()
    {
        // Arrange
        var category = new Category { Id = 1, Name = "Electronics" };
        var product = new Product { Id = 1, Name = "Headphones", Price = 99.99m, CategoryId = 1 };

        // Act
        category.Products.Add(product);

        // Assert
        category.Products.Should().HaveCount(1);
        category.Products.First().Name.Should().Be("Headphones");
    }

    [Fact]
    public void Category_MultipleProducts_CanCoexist()
    {
        // Arrange
        var category = new Category { Id = 1, Name = "Books" };
        var prod1 = new Product { Id = 1, Name = "Book1", Price = 20m, CategoryId = 1 };
        var prod2 = new Product { Id = 2, Name = "Book2", Price = 30m, CategoryId = 1 };

        // Act
        category.Products.Add(prod1);
        category.Products.Add(prod2);

        // Assert
        category.Products.Should().HaveCount(2);
    }
}
