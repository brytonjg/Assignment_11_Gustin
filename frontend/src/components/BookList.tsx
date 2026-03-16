import { useEffect, useState } from 'react'
import { fetchBooks } from '../api/booksApi'
import type { Book } from '../types/Book'

type SortDirection = 'asc' | 'desc' | null

function BookList() {
  const [books, setBooks] = useState<Book[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [totalCount, setTotalCount] = useState(0)
  const [sortDirection, setSortDirection] = useState<SortDirection>(null)

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  useEffect(() => {
    const loadBooks = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const sortBy = sortDirection ? 'title' : null

        const data = await fetchBooks({
          page,
          pageSize,
          sortBy,
          sortDirection: sortDirection ?? undefined,
        })

        setBooks(data.items)
        setTotalCount(data.totalCount)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setIsLoading(false)
      }
    }

    loadBooks()
  }, [page, pageSize, sortDirection])

  const handleToggleTitleSort = () => {
    setPage(1)
    setSortDirection((current) => {
      if (current === null) return 'asc'
      if (current === 'asc') return 'desc'
      return null
    })
  }

  const handlePrevious = () => {
    setPage((current) => Math.max(1, current - 1))
  }

  const handleNext = () => {
    setPage((current) => Math.min(totalPages, current + 1))
  }

  const handlePageSizeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = Number(event.target.value)
    setPageSize(newSize)
    setPage(1)
  }

  const renderSortIcon = () => {
    if (sortDirection === 'asc') return '▲'
    if (sortDirection === 'desc') return '▼'
    return ''
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <label className="form-label me-2 mb-0" htmlFor="pageSizeSelect">
            Results per page:
          </label>
          <select
            id="pageSizeSelect"
            className="form-select d-inline-block w-auto"
            value={pageSize}
            onChange={handlePageSizeChange}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
        </div>
        <div>
          <span className="text-muted">
            Showing page {page} of {totalPages} ({totalCount} books total)
          </span>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead>
            <tr>
              <th style={{ cursor: 'pointer' }} onClick={handleToggleTitleSort}>
                Title {renderSortIcon()}
              </th>
              <th>Author</th>
              <th>Publisher</th>
              <th>ISBN</th>
              <th>Classification</th>
              <th>Category</th>
              <th className="text-end">Pages</th>
              <th className="text-end">Price</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={8} className="text-center">
                  Loading books...
                </td>
              </tr>
            ) : books.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center">
                  No books found.
                </td>
              </tr>
            ) : (
              books.map((book) => (
                <tr key={book.bookId}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.publisher}</td>
                  <td>{book.isbn}</td>
                  <td>{book.classification}</td>
                  <td>{book.category}</td>
                  <td className="text-end">{book.pageCount}</td>
                  <td className="text-end">
                    ${book.price.toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-between align-items-center mt-3">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handlePrevious}
          disabled={page <= 1}
        >
          Previous
        </button>
        <span className="text-muted">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleNext}
          disabled={page >= totalPages}
        >
          Next
        </button>
      </div>
    </div>
  )
}

export default BookList

