import type { Book, PagedResult } from '../types/Book'

const API_BASE_URL = 'https://mission13gustin-dyfbe0cgdbbedhf5.westus2-01.azurewebsites.net/api'

export interface FetchBooksParams {
  page: number
  pageSize: number
  sortBy?: string | null
  sortDirection?: 'asc' | 'desc'
  category?: string
}

export async function fetchBooks({
  page,
  pageSize,
  sortBy,
  sortDirection = 'asc',
  category,
}: FetchBooksParams): Promise<PagedResult<Book>> {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('pageSize', String(pageSize))

  if (sortBy) {
    params.set('sortBy', sortBy)
    params.set('sortDirection', sortDirection)
  }
  if (category) {
    params.set('category', category)
  }

  const response = await fetch(`${API_BASE_URL}/api/books?${params.toString()}`)

  if (!response.ok) {
    throw new Error(`Error fetching books: ${response.statusText}`)
  }

  return (await response.json()) as PagedResult<Book>
}

export async function fetchCategories(): Promise<string[]> {
  const response = await fetch(`${API_BASE_URL}/api/books/categories`)

  if (!response.ok) {
    throw new Error(`Error fetching categories: ${response.statusText}`)
  }

  return (await response.json()) as string[]
}

export async function getBook(id: number): Promise<Book> {
  const response = await fetch(`${API_BASE_URL}/api/books/${id}`)

  if (response.status === 404) {
    throw new Error('Book not found.')
  }
  if (!response.ok) {
    throw new Error(`Error loading book: ${response.statusText}`)
  }

  return (await response.json()) as Book
}

export async function createBook(book: Book): Promise<Book> {
  const payload = { ...book, bookId: 0 }
  const response = await fetch(`${API_BASE_URL}/api/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const message = await tryReadErrorMessage(response)
    throw new Error(message ?? `Error creating book: ${response.statusText}`)
  }

  return (await response.json()) as Book
}

export async function updateBook(id: number, book: Book): Promise<Book> {
  const payload = { ...book, bookId: id }
  const response = await fetch(`${API_BASE_URL}/api/books/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (response.status === 404) {
    throw new Error('Book not found.')
  }
  if (!response.ok) {
    const message = await tryReadErrorMessage(response)
    throw new Error(message ?? `Error updating book: ${response.statusText}`)
  }

  return (await response.json()) as Book
}

export async function deleteBook(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/books/${id}`, {
    method: 'DELETE',
  })

  if (response.status === 404) {
    throw new Error('Book not found.')
  }
  if (!response.ok) {
    throw new Error(`Error deleting book: ${response.statusText}`)
  }
}

async function tryReadErrorMessage(response: Response): Promise<string | null> {
  try {
    const text = await response.text()
    if (!text) return null
    try {
      const data = JSON.parse(text) as { title?: string; message?: string }
      return data.title ?? data.message ?? text
    } catch {
      return text
    }
  } catch {
    return null
  }
}

