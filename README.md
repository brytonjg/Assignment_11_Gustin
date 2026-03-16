## Online Bookstore – Mission 11

This repo contains a simple fullstack bookstore app for IS 413 Mission 11.

- **Backend**: ASP.NET Core Web API (.NET 10 SDK) with Entity Framework Core and SQLite
- **Frontend**: React + TypeScript + Vite with Bootstrap styling
- **Database**: Existing `Bookstore.sqlite` file (pre-seeded with books)

### Folder structure

- `backend/Bookstore.Api` – Web API project
  - `Models/Book.cs` – Book entity (matches the SQLite table)
  - `Data/BookstoreContext.cs` – EF Core `DbContext`
  - `Controllers/BooksController.cs` – `/api/books` endpoint with paging and sorting
- `frontend/` – Vite React + TypeScript app
  - `src/App.tsx` – Top-level layout
  - `src/components/BookList.tsx` – Book table with pagination and sorting
  - `src/api/booksApi.ts` – Small API helper for fetching books
  - `src/types/Book.ts` – Shared TypeScript types

### Database location

The SQLite file lives in the repo root and is already named:

- `Bookstore.sqlite`

The backend connection string in `backend/Bookstore.Api/appsettings.json` points to:

- `Data Source=../../Bookstore.sqlite`

You do **not** need to create or migrate the database – it is pre-created and seeded.

### How to run the backend

1. Open a terminal in the `backend/Bookstore.Api` folder.
2. Run:

   ```bash
   dotnet run
   ```

3. By default the app will listen on HTTPS. Make sure the URL matches the `API_BASE_URL` in the frontend (`frontend/src/api/booksApi.ts`). Right now it is set to:

   ```ts
   const API_BASE_URL = 'https://localhost:5001'
   ```

   If your backend runs on a different port (for example, `https://localhost:7053`), update that constant to match.

4. Test the API in a browser or tool like Postman:

   - `GET https://localhost:5001/api/books?page=1&pageSize=5`

   You should see JSON data with `items`, `totalCount`, `page`, and `pageSize`.

### How to run the frontend

1. Open a second terminal in the `frontend` folder.
2. Install dependencies (only needed the first time):

   ```bash
   npm install
   ```

3. Start the Vite dev server:

   ```bash
   npm run dev
   ```

4. Open the URL Vite prints (usually `http://localhost:5173`) in your browser.

You should see:

- A Bootstrap-styled page titled **Online Bookstore**
- A table showing books from the database
- Pagination controls (Previous / Next + page count)
- A **Results per page** dropdown (5, 10, 25)
- A clickable **Title** column header that cycles sorting:
  - No sort → ascending (A–Z) → descending (Z–A) → no sort

### Assignment checklist

- **All fields displayed**: Title, Author, Publisher, ISBN, Classification, Category, Number of Pages, Price.
- **Pagination**: 5 books per page by default; user can flip pages.
- **Change page size**: Dropdown lets the user switch between 5, 10, and 25 results per page.
- **Sorting**: Clicking the Title header sorts by book title (ascending/descending).
- **Styling**: Page uses Bootstrap classes for a clean, simple look.

