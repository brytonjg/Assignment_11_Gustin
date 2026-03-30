import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import AdminBooks from './components/AdminBooks'
import BookList from './components/BookList'

function HomePage() {
  return (
    <>
      <div className="row mb-4">
        <div className="col">
          <h1 className="mb-2">Online Bookstore</h1>
          <p className="text-muted">
            Browse books, filter by category, and add books to a session cart.
          </p>
        </div>
      </div>
      <div className="row">
        <div className="col">
          <BookList />
        </div>
      </div>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <div className="container-fluid px-4 mt-4">
        <div className="row mb-3">
          <div className="col">
            <nav className="d-flex gap-3">
              <Link to="/">Bookstore</Link>
              <Link to="/adminbooks">Admin books</Link>
            </nav>
          </div>
        </div>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/adminbooks" element={<AdminBooks />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
