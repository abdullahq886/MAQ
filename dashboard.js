import './style.css'
import { getCurrentUser, signOut, updateProfile } from './lib/auth.js'
import { getOrders } from './lib/orders.js'
import { initHeader } from './lib/header.js'

// ================================================================
// USER DASHBOARD — profile + order history
// ================================================================

let currentUser = null

async function init() {
  await initHeader()
  currentUser = await getCurrentUser()

  if (!currentUser) {
    window.location.href = '/account.html'
    return
  }

  if (currentUser.role === 'admin') {
    window.location.href = '/admin.html'
    return
  }

  // Show content
  document.getElementById('dashboard-loading').style.display = 'none'
  document.getElementById('dashboard-content').style.display = 'block'

  // Populate welcome
  document.getElementById('welcome-title').textContent = `Welcome, ${currentUser.name || 'User'}`
  document.getElementById('welcome-email').textContent = currentUser.email

  // Load orders
  loadOrders()

  // Populate profile form
  document.getElementById('profile-name').value = currentUser.name || ''
  document.getElementById('profile-email').value = currentUser.email
  document.getElementById('profile-role').value = currentUser.role

  // Setup tabs
  document.querySelectorAll('.dashboard-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab))
  })

  // Profile form
  document.getElementById('profile-form').addEventListener('submit', handleProfileSave)

  // Logout
  document.getElementById('logout-btn').addEventListener('click', handleLogout)
}

async function loadOrders() {
  const container = document.getElementById('orders-list')

  try {
    const orders = await getOrders()

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state-card">
          <p>You haven't placed any orders yet.</p>
          <a href="/categories.html" class="btn-primary">Browse Parts →</a>
        </div>
      `
      return
    }

    container.innerHTML = orders.map((order) => {
      const items = order.order_items || []
      const itemsHtml = items.map((item) => `
        <div class="order-item-row">
          <span class="order-item-name">${escapeHtml(item.product_name)}</span>
          <span class="order-item-qty">×${item.quantity}</span>
          <span class="order-item-price">$${parseFloat(item.unit_price).toFixed(2)}</span>
        </div>
      `).join('')

      return `
        <div class="order-card">
          <div class="order-card-header">
            <div>
              <span class="order-id">Order #${order.id.slice(0, 8)}</span>
              <span class="order-date">${new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
            </div>
            <span class="order-status order-status-${order.status}">${order.status}</span>
          </div>
          <div class="order-card-items">
            ${itemsHtml}
          </div>
          <div class="order-card-footer">
            <span class="order-total-label">Total</span>
            <span class="order-total-value">$${parseFloat(order.total).toFixed(2)}</span>
          </div>
        </div>
      `
    }).join('')
  } catch (err) {
    container.innerHTML = `<p class="empty-state error-text">Failed to load orders: ${escapeHtml(err.message)}</p>`
  }
}

function switchTab(tabName) {
  document.querySelectorAll('.dashboard-tab').forEach((t) => t.classList.remove('active'))
  document.querySelector(`[data-tab="${tabName}"]`).classList.add('active')

  document.querySelectorAll('.dashboard-panel').forEach((p) => {
    p.classList.remove('active')
    p.style.display = 'none'
  })

  const panel = document.getElementById(`panel-${tabName}`)
  panel.classList.add('active')
  panel.style.display = 'block'
}

async function handleProfileSave(e) {
  e.preventDefault()
  clearProfileMessages()

  const name = document.getElementById('profile-name').value.trim()

  if (!name) {
    setProfileError('Name is required')
    return
  }

  setBtnLoading('profile-submit', true)

  try {
    await updateProfile({ name })
    currentUser.name = name
    document.getElementById('welcome-title').textContent = `Welcome, ${name}`
    setProfileSuccess('Profile updated successfully')
  } catch (err) {
    setProfileError(err.message || 'Failed to update profile')
  }

  setBtnLoading('profile-submit', false)
}

async function handleLogout() {
  try {
    await signOut()
    window.location.href = '/account.html'
  } catch (err) {
    console.error('Logout failed:', err)
  }
}

// Helpers
function setProfileError(msg) {
  document.getElementById('profile-error').textContent = msg
}
function setProfileSuccess(msg) {
  document.getElementById('profile-success').textContent = msg
  setTimeout(() => { document.getElementById('profile-success').textContent = '' }, 3000)
}
function clearProfileMessages() {
  document.getElementById('profile-error').textContent = ''
  document.getElementById('profile-success').textContent = ''
}
function setBtnLoading(id, loading) {
  const btn = document.getElementById(id)
  if (!btn) return
  const text = btn.querySelector('.btn-text')
  const spinner = btn.querySelector('.btn-loading')
  if (loading) {
    btn.disabled = true
    if (text) text.style.display = 'none'
    if (spinner) spinner.style.display = 'inline'
  } else {
    btn.disabled = false
    if (text) text.style.display = 'inline'
    if (spinner) spinner.style.display = 'none'
  }
}
function escapeHtml(str) {
  const div = document.createElement('div')
  div.textContent = str
  return div.innerHTML
}

init()
