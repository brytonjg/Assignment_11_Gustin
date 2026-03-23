import { describe, expect, it, beforeEach } from 'vitest'
import type { Book } from '../types/Book'
import {
  addToCart,
  getCartSummary,
  loadCartFromSession,
  saveCartToSession,
  updateQuantity,
} from './cartUtils'

const testBook: Book = {
  bookId: 1,
  title: 'Test Book',
  author: 'Author',
  publisher: 'Publisher',
  isbn: '123',
  classification: 'Nonfiction',
  category: 'Biography',
  pageCount: 200,
  price: 10,
}

describe('cartUtils', () => {
  beforeEach(() => {
    const storage = new Map<string, string>()
    Object.defineProperty(globalThis, 'sessionStorage', {
      value: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
      configurable: true,
    })
  })

  it('increments quantity when adding same book', () => {
    const cart = addToCart([], testBook)
    const updated = addToCart(cart, testBook)
    expect(updated[0].quantity).toBe(2)
  })

  it('updates totals and removes item at zero quantity', () => {
    const cart = updateQuantity([{ book: testBook, quantity: 2 }], 1, 0)
    expect(cart).toHaveLength(0)
    expect(getCartSummary(cart)).toEqual({ itemCount: 0, total: 0 })
  })

  it('saves and loads from session storage', () => {
    const cart = [{ book: testBook, quantity: 3 }]
    saveCartToSession(cart)
    expect(loadCartFromSession()).toEqual(cart)
  })
})
