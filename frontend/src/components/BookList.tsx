import { useEffect, useMemo, useState } from 'react'
import { fetchBooks, fetchCategories } from '../api/booksApi'
import type { Book } from '../types/Book'
import type { CartItem } from '../types/Cart'
import {
  addToCart,
  getCartSummary,
  getLineSubtotal,
  loadCartFromSession,
  saveCartToSession,
  updateQuantity,
} from '../utils/cartUtils'

type SortDirection = 'asc' | 'desc' | null

function BookList() {
  const [books, setBooks] = useState<Book[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [totalCount, setTotalCount] = useState(0)
  const [sortDirection, setSortDirection] = useState<SortDirection>(null)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [cart, setCart] = useState<CartItem[]>(() => loadCartFromSession())
  const [showCart, setShowCart] = useState(false)
  const [showToast, setShowToast] = useState(false)

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const cartSummary = useMemo(() => getCartSummary(cart), [cart])

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories()
        setCategories(data)
      } catch {
        setCategories([])
      }
    }

    loadCategories()
  }, [])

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
          category: selectedCategory || undefined,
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
  }, [page, pageSize, sortDirection, selectedCategory])

  useEffect(() => {
    saveCartToSession(cart)
  }, [cart])

  useEffect(() => {
    if (!showToast) return
    const timer = window.setTimeout(() => setShowToast(false), 1700)
    return () => window.clearTimeout(timer)
  }, [showToast])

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

  const handleCategoryChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(event.target.value)
    setPage(1)
  }

  const handleAddToCart = (book: Book) => {
    setCart((current) => addToCart(current, book))
    setShowToast(true)
  }

  const handleQuantityChange = (bookId: number, quantity: number) => {
    setCart((current) => updateQuantity(current, bookId, quantity))
  }

  const renderSortIcon = () => {
    if (sortDirection === 'asc') return '▲'
    if (sortDirection === 'desc') return '▼'
    return ''
  }

  if (showCart) {
    return (
      <div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 mb-0">Shopping Cart</h2>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => setShowCart(false)}
          >
            Continue Shopping
          </button>
        </div>

        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Title</th>
                <th className="text-end">Price</th>
                <th className="text-end">Qty</th>
                <th className="text-end">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {cart.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center">
                    Your cart is empty.
                  </td>
                </tr>
              ) : (
                cart.map((item) => (
                  <tr key={item.book.bookId}>
                    <td>{item.book.title}</td>
                    <td className="text-end">${item.book.price.toFixed(2)}</td>
                    <td className="text-end" style={{ width: '120px' }}>
                      <input
                        type="number"
                        min={0}
                        className="form-control form-control-sm text-end"
                        value={item.quantity}
                        onChange={(event) =>
                          handleQuantityChange(item.book.bookId, Number(event.target.value))
                        }
                      />
                    </td>
                    <td className="text-end">${getLineSubtotal(item).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="text-end fw-bold">Total: ${cartSummary.total.toFixed(2)}</div>
      </div>
    )
  }

  return (
    <div className="row g-3">
      <div className="col-lg-10">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-3">
          <div className="d-flex align-items-center gap-2">
            <label className="form-label mb-0" htmlFor="pageSizeSelect">
              Results:
            </label>
            <select
              id="pageSizeSelect"
              className="form-select w-auto"
              value={pageSize}
              onChange={handlePageSizeChange}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
            </select>
            <label className="form-label mb-0 ms-2" htmlFor="categorySelect">
              Category:
            </label>
            <select
              id="categorySelect"
              className="form-select w-auto"
              value={selectedCategory}
              onChange={handleCategoryChange}
            >
              <option value="">All</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <span className="text-muted">
            Page {page} of {totalPages} ({totalCount} books)
          </span>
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
                <th className="text-end">Cart</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="text-center">
                    Loading books...
                  </td>
                </tr>
              ) : books.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center">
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
                    <td className="text-end">${book.price.toFixed(2)}</td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => handleAddToCart(book)}
                      >
                        Add
                      </button>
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

      <div className="col-lg-2">
        <div className="card">
          <div className="card-body">
            <h3 className="h6 d-flex align-items-center justify-content-between">
              Cart Summary
              <span className="badge text-bg-primary rounded-pill">{cartSummary.itemCount}</span>
            </h3>
            <p className="mb-2">Total: ${cartSummary.total.toFixed(2)}</p>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => setShowCart(true)}
            >
              View Cart
            </button>
          </div>
        </div>
      </div>

      {showToast && (
        <div className="toast-container position-fixed top-0 end-0 p-3">
          <div className="toast show align-items-center text-bg-success border-0" role="alert">
            <div className="d-flex">
              <div className="toast-body">Book added to cart.</div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                onClick={() => setShowToast(false)}
                aria-label="Close"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BookList

