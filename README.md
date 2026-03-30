## Online Bookstore - Mission 11 + Extension

This repository contains the IS 413 bookstore app built with ASP.NET Core API + React.

- Backend: ASP.NET Core Web API (.NET 10), Entity Framework Core, SQLite
- Frontend: React + TypeScript + Vite
- Database: `backend/Bookstore.Api/Bookstore.sqlite` (pre-seeded)

## Mission 11 Context (from assignment PDF)

Mission #11 requires:

- Build an online bookstore app using ASP.NET Core API + React
- Connect to the provided pre-populated SQLite database
- Ensure model fields match the database table
- Display all required book fields:
  - Title
  - Author
  - Publisher
  - ISBN
  - Classification/Category
  - Number of Pages
  - Price
- Add pagination (5 books per page by default)
- Let user change results per page
- Add sorting by book title (`#notcoveredinthevideos`)
- Style the page using Bootstrap
- Submit GitHub repo link through Learning Suite

## Mission 11 Extension Context (additional instructions)

Continue the existing Mission 11 project and add:

- Category filtering (for example, Biography, Self-Help, etc.)
- Pagination/page count must adjust based on selected category
- Shopping cart:
  - Add books to cart
  - Update quantity, price, subtotal, and total
  - Persist cart data for the session while user navigates
  - Include "Continue Shopping" to return to where user left off
  - Show cart summary on the main book list page
- Use Bootstrap Grid to arrange the website
- Add two Bootstrap features not previously covered in videos
- In Learning Suite submission comments, explicitly state which Bootstrap attributes/features were used and where they appear

Selected "new Bootstrap" features in this implementation:

- `badge` (cart item count in cart summary)
- `toast` (confirmation message when adding a book to cart)

## Folder Structure

- `backend/Bookstore.Api`
  - `Controllers/BooksController.cs` - books API, paging/sorting/filtering
  - `Data/BookstoreContext.cs` - EF Core DbContext
  - `Models/Book.cs` - book model
- `backend/Bookstore.Api.Tests`
  - Fast xUnit tests for category filtering + pagination behavior
- `frontend`
  - `src/App.tsx` - React Router: `/` bookstore, `/adminbooks` admin CRUD
  - `src/components/BookList.tsx` - main list, filters, cart summary, cart view
  - `src/components/AdminBooks.tsx` - admin add/edit/delete books (Mission 13)
  - `public/routes.json` - SPA fallback for Azure (all paths serve `index.html`)
  - `src/api/booksApi.ts` - frontend API helper (GET/POST/PUT/DELETE books)
  - `src/utils/cartUtils.ts` - cart calculations/session persistence helpers
  - `src/utils/cartUtils.test.ts` - fast Vitest tests for cart logic

## Run the App

### Backend

1. Open terminal in `backend/Bookstore.Api`
2. Run:

```bash
dotnet run
```

### Frontend

1. Open terminal in `frontend`
2. Install dependencies (first time):

```bash
npm install
```

3. Run Vite:

```bash
npm run dev
```

4. Open the local URL printed by Vite (usually `http://localhost:5173`)

## Run Fast Tests

### Backend tests

```bash
cd backend/Bookstore.Api.Tests
dotnet test
```

### Frontend tests

```bash
cd frontend
npm test
```

## Learning Suite Comment (required rubric note)

Use a comment like this with your submission link:

"Two Bootstrap features not covered in the videos:
1) `badge` - used in the cart summary card on the main book list page to show item count.
2) `toast` - used in the top-right notification when a user adds a book to the cart."

