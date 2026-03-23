import type { Book, PagedResult } from '../types/Book'

const API_BASE_URL = 'http://localhost:5118'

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

