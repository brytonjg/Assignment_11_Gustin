import type { Book } from '../types/Book'
import type { CartItem, CartSummary } from '../types/Cart'

const CART_STORAGE_KEY = 'bookstore_cart'

export function addToCart(cart: CartItem[], book: Book): CartItem[] {
  const existing = cart.find((item) => item.book.bookId === book.bookId)

  if (!existing) {
    return [...cart, { book, quantity: 1 }]
  }

  return cart.map((item) =>
    item.book.bookId === book.bookId
      ? { ...item, quantity: item.quantity + 1 }
      : item,
  )
}

export function updateQuantity(
  cart: CartItem[],
  bookId: number,
  quantity: number,
): CartItem[] {
  if (quantity <= 0) {
    return cart.filter((item) => item.book.bookId !== bookId)
  }

  return cart.map((item) =>
    item.book.bookId === bookId ? { ...item, quantity } : item,
  )
}

export function getLineSubtotal(item: CartItem): number {
  return item.book.price * item.quantity
}

export function getCartSummary(cart: CartItem[]): CartSummary {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + getLineSubtotal(item), 0)
  return { itemCount, total }
}

export function saveCartToSession(cart: CartItem[]): void {
  sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
}

export function loadCartFromSession(): CartItem[] {
  const raw = sessionStorage.getItem(CART_STORAGE_KEY)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw) as CartItem[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item) =>
        item &&
        typeof item.quantity === 'number' &&
        item.book &&
        typeof item.book.bookId === 'number',
    )
  } catch {
    return []
  }
}
