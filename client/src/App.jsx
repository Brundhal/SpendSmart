
import { useEffect, useState } from 'react'
import './App.css'

const API = 'http://localhost:5000/api/expenses'

function App() {
  const [transactions, setTransactions] = useState([])
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('expense')
  const [category, setCategory] = useState('Food')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  // Load transactions from MongoDB through Express
  async function fetchTransactions() {
    try {
      const response = await fetch(API)
      if (!response.ok) throw new Error('Could not load transactions.')
      const data = await response.json()
      setTransactions(data)
    } catch (error) {
      alert(error.message + ' Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  const income = transactions
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const expenses = transactions
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const balance = income - expenses

  async function addTransaction(e) {
    e.preventDefault()

    if (!title.trim() || !amount || Number(amount) <= 0) {
      alert('Please enter a valid title and amount.')
      return
    }

    const newTransaction = {
      title: title.trim(),
      amount: Number(amount),
      type,
      category: type === 'income' ? 'Income' : category,
      date
    }

    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTransaction)
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not add transaction.')

      setTransactions(previous => [data, ...previous])
      setTitle('')
      setAmount('')
      setCategory('Food')
      alert('Transaction added successfully!')
    } catch (error) {
      alert(error.message)
    }
  }

  async function deleteTransaction(id) {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not delete transaction.')

      setTransactions(previous => previous.filter(item => item._id !== id))
    } catch (error) {
      alert(error.message)
    }
  }

  const filteredTransactions = transactions.filter(item => {
    if (filter === 'all') return true
    return item.type === filter
  })

  const formatMoney = value =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value)

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">₹</span>
          <span>Spend<span className="brand-light">Smart</span></span>
        </div>

        <p className="menu-label">MENU</p>
        <div className="nav-item active">▦ &nbsp; Dashboard</div>
        <div className="nav-item">↔ &nbsp; Transactions</div>
        <div className="nav-item">◷ &nbsp; Budgets</div>
        <div className="nav-item">▤ &nbsp; Analytics</div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">B</div>
          <div>
            <strong>My Account</strong>
            <small>Personal Finance</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's your financial overview.</p>
          </div>
          <div className="date-label">
            📅 {new Date().toLocaleDateString('en-IN', {
              day: 'numeric', month: 'long', year: 'numeric'
            })}
          </div>
        </header>

        <section className="summary-grid">
          <div className="summary-card balance-card">
            <div className="card-heading">
              <span>Total Balance</span>
              <span className="card-icon">₹</span>
            </div>
            <h2>{formatMoney(balance)}</h2>
            <small>Your available balance</small>
          </div>

          <div className="summary-card">
            <div className="card-heading">
              <span>Total Income</span>
              <span className="card-icon income-icon">↗</span>
            </div>
            <h2>{formatMoney(income)}</h2>
            <small className="green-text">Money received</small>
          </div>

          <div className="summary-card">
            <div className="card-heading">
              <span>Total Expenses</span>
              <span className="card-icon expense-icon">↘</span>
            </div>
            <h2>{formatMoney(expenses)}</h2>
            <small className="red-text">Money spent</small>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel form-panel">
            <h2>Add Transaction</h2>
            <p className="panel-subtitle">Record your income or expenses.</p>

            <form onSubmit={addTransaction}>
              <label>Transaction Name</label>
              <input
                type="text"
                placeholder="e.g. Grocery shopping"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />

              <label>Transaction Type</label>
              <select value={type} onChange={e => setType(e.target.value)}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              {type === 'expense' && (
                <>
                  <label>Category</label>
                  <select value={category} onChange={e => setCategory(e.target.value)}>
                    <option>Food</option>
                    <option>Travel</option>
                    <option>Shopping</option>
                    <option>Education</option>
                    <option>Bills</option>
                    <option>Entertainment</option>
                    <option>Other</option>
                  </select>
                </>
              )}

              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
              />

              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />

              <button className="submit-button" type="submit">
                + Add Transaction
              </button>
            </form>
          </div>

          <div className="panel transactions-panel">
            <div className="transaction-header">
              <div>
                <h2>Recent Transactions</h2>
                <p className="panel-subtitle">Your latest financial activity.</p>
              </div>
              <select value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="all">All</option>
                <option value="income">Income</option>
                <option value="expense">Expenses</option>
              </select>
            </div>

            <div className="transaction-list">
              {loading ? (
                <p className="empty-message">Loading transactions...</p>
              ) : filteredTransactions.length === 0 ? (
                <p className="empty-message">No transactions found. Add one to get started!</p>
              ) : (
                filteredTransactions.map(item => (
                  <div className="transaction-item" key={item._id}>
                    <div className={`transaction-icon ${item.type}`}>
                      {item.type === 'income' ? '↗' : '↘'}
                    </div>

                    <div className="transaction-details">
                      <strong>{item.title}</strong>
                      <small>
                        {item.category} · {new Date(item.date).toLocaleDateString('en-IN')}
                      </small>
                    </div>

                    <div className="transaction-amount">
                      <strong className={item.type === 'income' ? 'green-text' : 'red-text'}>
                        {item.type === 'income' ? '+' : '-'}{formatMoney(item.amount)}
                      </strong>
                      <button
                        className="delete-button"
                        onClick={() => deleteTransaction(item._id)}
                        type="button"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <footer>
          SpendSmart © 2026 · Manage your money wisely.
        </footer>
      </main>
    </div>
  )
}

export default App