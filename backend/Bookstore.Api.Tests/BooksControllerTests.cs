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

    [Fact]
    public async Task GetBookById_ReturnsOk_WhenBookExists()
    {
        await using var context = CreateContext();
        SeedBooks(context);
        var controller = new BooksController(context);

        var actionResult = await controller.GetBookById(2);

        var ok = Assert.IsType<OkObjectResult>(actionResult.Result);
        var book = Assert.IsType<Book>(ok.Value);
        Assert.Equal("Book B", book.Title);
        Assert.Equal(2, book.BookId);
    }

    [Fact]
    public async Task GetBookById_ReturnsNotFound_WhenMissing()
    {
        await using var context = CreateContext();
        SeedBooks(context);
        var controller = new BooksController(context);

        var actionResult = await controller.GetBookById(999);

        Assert.IsType<NotFoundResult>(actionResult.Result);
    }

    [Fact]
    public async Task CreateBook_ReturnsBadRequest_WhenTitleMissing()
    {
        await using var context = CreateContext();
        var controller = new BooksController(context);

        var actionResult = await controller.CreateBook(new Book { Title = "   " });

        Assert.IsType<BadRequestObjectResult>(actionResult.Result);
    }

    [Fact]
    public async Task CreateBook_Returns201_AndAssignsBookId()
    {
        await using var context = CreateContext();
        SeedBooks(context);
        var controller = new BooksController(context);

        var newBook = new Book
        {
            Title = "New Title",
            Author = "Author",
            Publisher = "Publisher",
            Isbn = "999",
            Classification = "Nonfiction",
            Category = "Test",
            PageCount = 50,
            Price = 9.99m,
        };

        var actionResult = await controller.CreateBook(newBook);
        var created = Assert.IsType<CreatedAtActionResult>(actionResult.Result);
        var returned = Assert.IsType<Book>(created.Value);
        Assert.Equal(nameof(BooksController.GetBookById), created.ActionName);

        Assert.True(returned.BookId > 0);
        Assert.Equal("New Title", returned.Title);
        Assert.Contains(context.Books, b => b.BookId == returned.BookId && b.Title == "New Title");
    }

    [Fact]
    public async Task UpdateBook_UpdatesFields_ReturnsOk()
    {
        await using var context = CreateContext();
        SeedBooks(context);
        var controller = new BooksController(context);

        var updates = new Book
        {
            BookId = 1,
            Title = "Updated A",
            Author = "A2",
            Publisher = "P2",
            Isbn = "1b",
            Classification = "C2",
            Category = "Biography",
            PageCount = 150,
            Price = 20m,
        };

        var actionResult = await controller.UpdateBook(1, updates);
        var ok = Assert.IsType<OkObjectResult>(actionResult.Result);
        var returned = Assert.IsType<Book>(ok.Value);

        Assert.Equal("Updated A", returned.Title);
        Assert.Equal(150, returned.PageCount);

        var fromDb = await context.Books.FindAsync(1);
        Assert.NotNull(fromDb);
        Assert.Equal("Updated A", fromDb!.Title);
        Assert.Equal("A2", fromDb.Author);
    }

    [Fact]
    public async Task UpdateBook_ReturnsNotFound_WhenMissing()
    {
        await using var context = CreateContext();
        SeedBooks(context);
        var controller = new BooksController(context);

        var actionResult = await controller.UpdateBook(
            999,
            new Book { BookId = 999, Title = "Nope", Author = "a", Publisher = "p", Isbn = "i", Classification = "c", Category = "cat", PageCount = 1, Price = 1 });

        Assert.IsType<NotFoundResult>(actionResult.Result);
    }

    [Fact]
    public async Task UpdateBook_ReturnsBadRequest_WhenBookIdMismatchesRoute()
    {
        await using var context = CreateContext();
        SeedBooks(context);
        var controller = new BooksController(context);

        var body = new Book
        {
            BookId = 2,
            Title = "Wrong",
            Author = "a",
            Publisher = "p",
            Isbn = "i",
            Classification = "c",
            Category = "cat",
            PageCount = 1,
            Price = 1,
        };

        var actionResult = await controller.UpdateBook(1, body);

        Assert.IsType<BadRequestObjectResult>(actionResult.Result);
    }

    [Fact]
    public async Task DeleteBook_RemovesRow_ReturnsNoContent()
    {
        await using var context = CreateContext();
        SeedBooks(context);
        var controller = new BooksController(context);

        var actionResult = await controller.DeleteBook(1);

        Assert.IsType<NoContentResult>(actionResult);

        Assert.Null(await context.Books.FindAsync(1));

        var getResult = await controller.GetBookById(1);
        Assert.IsType<NotFoundResult>(getResult.Result);
    }

    [Fact]
    public async Task DeleteBook_ReturnsNotFound_WhenMissing()
    {
        await using var context = CreateContext();
        SeedBooks(context);
        var controller = new BooksController(context);

        var actionResult = await controller.DeleteBook(999);

        Assert.IsType<NotFoundResult>(actionResult);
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
