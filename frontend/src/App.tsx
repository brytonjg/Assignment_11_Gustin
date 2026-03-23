import BookList from './components/BookList'

function App() {
  return (
    <div className="container-fluid px-4 mt-4">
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
    </div>
  )
}

export default App
