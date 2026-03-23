using Bookstore.Api.Controllers;
using Bookstore.Api.Data;
using Bookstore.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Bookstore.Api.Tests;

public class BooksControllerTests
{
    [Fact]
    public async Task GetBooks_FiltersByCategory_AndReturnsCorrectCount()
    {
        await using var context = CreateContext();
        SeedBooks(context);
        var controller = new BooksController(context);

        var actionResult = await controller.GetBooks(page: 1, pageSize: 10, category: "Biography");
        var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
        var payload = Assert.IsType<PagedResult<Book>>(okResult.Value);

        Assert.Equal(2, payload.TotalCount);
        Assert.All(payload.Items, book => Assert.Equal("Biography", book.Category));
    }

    [Fact]
    public async Task GetBooks_PaginatesFilteredResults()
    {
        await using var context = CreateContext();
        SeedBooks(context);
        var controller = new BooksController(context);

        var actionResult = await controller.GetBooks(page: 2, pageSize: 1, category: "Biography");
        var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
        var payload = Assert.IsType<PagedResult<Book>>(okResult.Value);

        Assert.Equal(2, payload.TotalCount);
        Assert.Single(payload.Items);
        Assert.Equal("Book B", payload.Items[0].Title);
    }

    private static BookstoreContext CreateContext()
    {
        var connection = new SqliteConnection("DataSource=:memory:");
        connection.Open();

        var options = new DbContextOptionsBuilder<BookstoreContext>()
            .UseSqlite(connection)
            .Options;

        var context = new BookstoreContext(options);
        context.Database.EnsureCreated();
        return context;
    }

    private static void SeedBooks(BookstoreContext context)
    {
        context.Books.AddRange(
            new Book { BookId = 1, Title = "Book A", Author = "A", Publisher = "P", Isbn = "1", Classification = "C", Category = "Biography", PageCount = 100, Price = 10 },
            new Book { BookId = 2, Title = "Book B", Author = "B", Publisher = "P", Isbn = "2", Classification = "C", Category = "Biography", PageCount = 110, Price = 11 },
            new Book { BookId = 3, Title = "Book C", Author = "C", Publisher = "P", Isbn = "3", Classification = "C", Category = "Self-Help", PageCount = 120, Price = 12 }
        );
        context.SaveChanges();
    }
}
