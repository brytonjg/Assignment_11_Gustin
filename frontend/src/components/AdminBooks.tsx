import { useCallback, useEffect, useState } from 'react'
import {
  createBook,
  deleteBook,
  fetchBooks,
  updateBook,
} from '../api/booksApi'
import type { Book } from '../types/Book'

function emptyBook(): Book {
  return {
    bookId: 0,
    title: '',
    author: '',
    publisher: '',
    isbn: '',
    classification: '',
    category: '',
    pageCount: 0,
    price: 0,
  }
}

type FormMode = 'hidden' | 'new' | 'edit'

function AdminBooks() {
  const [books, setBooks] = useState<Book[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formMode, setFormMode] = useState<FormMode>('hidden')
  const [draft, setDraft] = useState<Book>(emptyBook)

  const loadBooks = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await fetchBooks({
        page: 1,
        pageSize: 5000,
        sortBy: 'title',
        sortDirection: 'asc',
      })
      setBooks(data.items)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load books.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadBooks()
  }, [loadBooks])

  const startNew = () => {
    setDraft(emptyBook())
    setFormMode('new')
    setError(null)
  }

  const startEdit = (book: Book) => {
    setDraft({ ...book })
    setFormMode('edit')
    setError(null)
  }

  const cancelForm = () => {
    setFormMode('hidden')
    setDraft(emptyBook())
  }

  const handleSave = async () => {
    try {
      setError(null)
      if (formMode === 'new') {
        await createBook(draft)
      } else if (formMode === 'edit') {
        await updateBook(draft.bookId, draft)
      }
      await loadBooks()
      cancelForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.')
    }
  }

  const handleDelete = async (book: Book) => {
    if (!window.confirm(`Delete "${book.title}"?`)) return
    try {
      setError(null)
      await deleteBook(book.bookId)
      if (formMode === 'edit' && draft.bookId === book.bookId) {
        cancelForm()
      }
      await loadBooks()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.')
    }
  }

  const updateDraft = (field: keyof Book, value: string | number) => {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h4 mb-0">Admin — Books</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={startNew}>
          Add book
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {formMode !== 'hidden' && (
        <div className="card mb-3">
          <div className="card-body">
            <h3 className="h6">{formMode === 'new' ? 'New book' : 'Edit book'}</h3>
            <div className="row g-2">
              <div className="col-md-6">
                <label className="form-label" htmlFor="admin-title">
                  Title
                </label>
                <input
                  id="admin-title"
                  className="form-control form-control-sm"
                  value={draft.title}
                  onChange={(e) => updateDraft('title', e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="admin-author">
                  Author
                </label>
                <input
                  id="admin-author"
                  className="form-control form-control-sm"
                  value={draft.author}
                  onChange={(e) => updateDraft('author', e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="admin-publisher">
                  Publisher
                </label>
                <input
                  id="admin-publisher"
                  className="form-control form-control-sm"
                  value={draft.publisher}
                  onChange={(e) => updateDraft('publisher', e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="admin-isbn">
                  ISBN
                </label>
                <input
                  id="admin-isbn"
                  className="form-control form-control-sm"
                  value={draft.isbn}
                  onChange={(e) => updateDraft('isbn', e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="admin-classification">
                  Classification
                </label>
                <input
                  id="admin-classification"
                  className="form-control form-control-sm"
                  value={draft.classification}
                  onChange={(e) => updateDraft('classification', e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="admin-category">
                  Category
                </label>
                <input
                  id="admin-category"
                  className="form-control form-control-sm"
                  value={draft.category}
                  onChange={(e) => updateDraft('category', e.target.value)}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label" htmlFor="admin-pages">
                  Pages
                </label>
                <input
                  id="admin-pages"
                  type="number"
                  min={0}
                  className="form-control form-control-sm"
                  value={draft.pageCount || ''}
                  onChange={(e) => updateDraft('pageCount', Number(e.target.value))}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label" htmlFor="admin-price">
                  Price
                </label>
                <input
                  id="admin-price"
                  type="number"
                  min={0}
                  step="0.01"
                  className="form-control form-control-sm"
                  value={draft.price}
                  onChange={(e) => updateDraft('price', Number.parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>
            <div className="mt-3 d-flex gap-2">
              <button type="button" className="btn btn-success btn-sm" onClick={handleSave}>
                Save
              </button>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={cancelForm}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-sm table-striped align-middle">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Category</th>
              <th className="text-end">Pages</th>
              <th className="text-end">Price</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6} className="text-center">
                  Loading…
                </td>
              </tr>
            ) : books.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center">
                  No books.
                </td>
              </tr>
            ) : (
              books.map((book) => (
                <tr key={book.bookId}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.category}</td>
                  <td className="text-end">{book.pageCount}</td>
                  <td className="text-end">${book.price.toFixed(2)}</td>
                  <td className="text-end text-nowrap">
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm me-1"
                      onClick={() => startEdit(book)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDelete(book)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminBooks
