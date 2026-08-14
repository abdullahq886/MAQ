import './style.css'
import { getCurrentUser, signOut } from './lib/auth.js'
import { getCart, updateCartItem, removeFromCart } from './lib/cart.js'
import { createOrder } from './lib/orders.js'
import { initHeader } from './lib/header.js'

// ================================================================
// CHECKOUT PAGE — auth gate, real cart, real order creation
// ================================================================

const gate = document.getElementById('checkout-gate')
const body = document.getElementById('checkout-body')
const form = document.getElementById('checkout-form')
const statusEl = document.getElementById('checkout-status')

let currentUser = null

async function init() {
  await initHeader()
  currentUser = await getCurrentUser()

  if (!currentUser) {
    showGate()
  } else {
    await showCheckout()
  }

  // Wire gate buttons to redirect to account page
  document.getElementById('gate-signin')?.addEventListener('click', (e) => {
    e.preventDefault()
    window.location.href = '/account.html'
  })

  document.getElementById('gate-register')?.addEventListener('click', (e) => {
    e.preventDefault()
    window.location.href = '/account.html?mode=register'
  })

  document.getElementById('signout-btn')?.addEventListener('click', async () => {
    await signOut()
    currentUser = null
    showGate()
  })

  form?.addEventListener('submit', handleSubmit)
}

function showGate() {
  if (gate) gate.style.display = 'block'
  if (body) body.style.display = 'none'
}

async function showCheckout() {
  if (gate) gate.style.display = 'none'
  if (body) body.style.display = 'grid'

  // Populate buyer info
  const buyerName = document.getElementById('buyer-name')
  const buyerEmail = document.getElementById('buyer-email')
  if (buyerName) buyerName.textContent = currentUser.name || 'User'
  if (buyerEmail) buyerEmail.textContent = currentUser.email

  // Load cart and render summary
  await renderCartSummary()
}

async function renderCartSummary() {
  const totalsEl = document.getElementById('checkout-totals')
  if (!totalsEl) return

  try {
    const cart = await getCart()

    if (cart.length === 0) {
      totalsEl.innerHTML = `
        <p style="color:var(--c-muted); text-align:center; padding:1.5rem 0">Your cart is empty.</p>
        <a href="/categories.html" class="btn-outline btn-full" style="margin-top:0.5rem">Browse Parts →</a>
      `
      const submitBtn = form?.querySelector('button[type="submit"]')
      if (submitBtn) submitBtn.disabled = true
      return
    }

    const subtotal = cart.reduce((sum, item) => {
      return sum + parseFloat(item.products.price) * item.quantity
    }, 0)
    const shipping = subtotal > 200 ? 0 : 25
    const protectionFee = Math.round(subtotal * 0.03 * 100) / 100
    const total = subtotal + shipping + protectionFee
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

    // Render cart items + totals
    let html = cart.map((item) => `
      <div class="summary-row summary-cart-item">
        <span class="label">
          <span class="cart-item-thumb">${item.products.name}</span>
          <span style="font-size:0.7rem; color:var(--c-muted)">×${item.quantity}</span>
        </span>
        <span class="value">$${(parseFloat(item.products.price) * item.quantity).toFixed(2)}</span>
      </div>
    `).join('')

    html += `
      <div class="summary-divider"></div>
      <div class="summary-row">
        <span class="label">Subtotal (${itemCount} ${itemCount === 1 ? 'item' : 'items'})</span>
        <span class="value">$${subtotal.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span class="label">Shipping</span>
        <span class="value">${shipping === 0 ? 'Free' : '$' + shipping.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span class="label">Buyer protection fee</span>
        <span class="value">$${protectionFee.toFixed(2)}</span>
      </div>
      <div class="summary-divider"></div>
      <div class="summary-total">
        <span class="label">Total</span>
        <span class="value">$${total.toFixed(2)}</span>
      </div>
    `

    totalsEl.innerHTML = html
  } catch (err) {
    totalsEl.innerHTML = '<p style="color:var(--c-error)">Failed to load cart.</p>'
  }
}

async function handleSubmit(e) {
  e.preventDefault()

  let valid = true
  const fields = form.querySelectorAll('[required]')

  fields.forEach((field) => {
    const errorEl = form.querySelector(`[data-error-for="${field.id}"]`)
    if (errorEl) errorEl.textContent = ''

    if (!field.value.trim()) {
      if (errorEl) errorEl.textContent = 'This field is required.'
      valid = false
    }
  })

  if (!valid) {
    if (statusEl) statusEl.textContent = 'Please fill in all required fields.'
    return
  }

  // Validate cart not empty
  try {
    const cart = await getCart()
    if (cart.length === 0) {
      if (statusEl) statusEl.textContent = 'Your cart is empty.'
      return
    }
  } catch {
    if (statusEl) statusEl.textContent = 'Unable to verify cart. Please try again.'
    return
  }

  const submitBtn = form.querySelector('button[type="submit"]')
  if (submitBtn) {
    submitBtn.textContent = 'Placing order…'
    submitBtn.disabled = true
  }

  // Build shipping address object
  const shippingAddress = {
    line1: document.getElementById('line1').value.trim(),
    line2: document.getElementById('line2')?.value.trim() || '',
    city: document.getElementById('city').value.trim(),
    postalCode: document.getElementById('postalCode').value.trim(),
    country: document.getElementById('country').value,
    phone: document.getElementById('phone')?.value.trim() || '',
  }

  const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value || 'card'

  try {
    const order = await createOrder(shippingAddress, paymentMethod)

    if (statusEl) {
      statusEl.textContent = 'Order placed successfully!'
      statusEl.classList.remove('sr-only')
      statusEl.style.color = 'var(--c-accent)'
    }

    // Show success state
    body.innerHTML = `
      <div class="checkout-success">
        <div class="card" style="padding:3rem; text-align:center">
          <div style="width:64px; height:64px; border-radius:50%; background:var(--c-accent); display:grid; place-items:center; margin:0 auto 1.5rem">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--c-on-accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <h2 class="h-display" style="font-size:1.5rem">Order confirmed!</h2>
          <p style="color:var(--c-muted); margin-top:0.5rem">Order #${order.id.slice(0, 8)}</p>
          <p style="color:var(--c-warm); margin-top:1rem">Your order has been placed. You can track it from your dashboard.</p>
          <div style="display:flex; gap:0.75rem; justify-content:center; margin-top:2rem">
            <a href="/dashboard.html" class="btn-primary">View My Orders →</a>
            <a href="/categories.html" class="btn-outline">Continue Shopping</a>
          </div>
        </div>
      </div>
    `
  } catch (err) {
    if (statusEl) {
      statusEl.textContent = err.message || 'Failed to place order. Please try again.'
      statusEl.classList.remove('sr-only')
      statusEl.style.color = 'var(--c-error)'
    }
    if (submitBtn) {
      submitBtn.textContent = 'Place order'
      submitBtn.disabled = false
    }
  }
}

init()
