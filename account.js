import './style.css'
import { supabase } from './lib/supabase.js'
import { signIn, signUp, getCurrentUser } from './lib/auth.js'
import { initHeader } from './lib/header.js'

// ================================================================
// ACCOUNT PAGE — login / signup with real Supabase Auth
// ================================================================

const signinForm = document.getElementById('signin-form')
const signupForm = document.getElementById('signup-form')
const toggleSignin = document.getElementById('toggle-signin')
const toggleSignup = document.getElementById('toggle-signup')

// Check if already logged in — redirect
async function checkExistingSession() {
  const user = await getCurrentUser()
  if (user) {
    window.location.href = user.role === 'admin' ? '/admin.html' : '/dashboard.html'
  }
}

// Toggle between sign in / sign up
toggleSignin.addEventListener('click', () => {
  toggleSignin.classList.add('active')
  toggleSignup.classList.remove('active')
  signinForm.style.display = 'block'
  signupForm.style.display = 'none'
  clearErrors()
})

toggleSignup.addEventListener('click', () => {
  toggleSignup.classList.add('active')
  toggleSignin.classList.remove('active')
  signupForm.style.display = 'block'
  signinForm.style.display = 'none'
  clearErrors()
})

// Check URL param for mode
const params = new URLSearchParams(window.location.search)
if (params.get('mode') === 'register') {
  toggleSignup.click()
}

// Sign in handler
signinForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  clearErrors()

  const email = document.getElementById('signin-email').value.trim()
  const password = document.getElementById('signin-password').value

  let valid = true
  if (!email) {
    setError('email', 'Email is required')
    valid = false
  } else if (!isValidEmail(email)) {
    setError('email', 'Please enter a valid email')
    valid = false
  }
  if (!password) {
    setError('password', 'Password is required')
    valid = false
  }
  if (!valid) return

  setLoading('signin-submit', true)

  try {
    await signIn(email, password)
    // Auth state change will redirect, but also do it explicitly
    const user = await getCurrentUser()
    if (user) {
      if (user.status === 'inactive') {
        document.getElementById('signin-error').textContent = 'Your account has been deactivated. Please contact support.'
        await supabase.auth.signOut()
        setLoading('signin-submit', false)
        return
      }
      window.location.href = user.role === 'admin' ? '/admin.html' : '/dashboard.html'
    }
  } catch (err) {
    const msg = err.message || 'Sign in failed'
    document.getElementById('signin-error').textContent = msg.includes('Invalid login')
      ? 'Invalid email or password'
      : msg
    setLoading('signin-submit', false)
  }
})

// Sign up handler
signupForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  clearErrors()

  const name = document.getElementById('signup-name').value.trim()
  const email = document.getElementById('signup-email').value.trim()
  const password = document.getElementById('signup-password').value

  let valid = true
  if (!name) {
    setError('name', 'Name is required')
    valid = false
  }
  if (!email) {
    setError('email', 'Email is required')
    valid = false
  } else if (!isValidEmail(email)) {
    setError('email', 'Please enter a valid email')
    valid = false
  }
  if (!password) {
    setError('password', 'Password is required')
    valid = false
  } else if (password.length < 6) {
    setError('password', 'Password must be at least 6 characters')
    valid = false
  }
  if (!valid) return

  setLoading('signup-submit', true)

  try {
    await signUp(name, email, password)
    // After signup, Supabase auto-signs in (email confirm is off)
    window.location.href = '/dashboard.html'
  } catch (err) {
    const msg = err.message || 'Sign up failed'
    document.getElementById('signup-error').textContent = msg.includes('already')
      ? 'An account with this email already exists. Try signing in.'
      : msg
    setLoading('signup-submit', false)
  }
})

// Helpers
function setError(field, message) {
  const el = document.querySelector(`[data-error-for="${field}"]`)
  if (el) el.textContent = message
}

function clearErrors() {
  document.querySelectorAll('.field-error').forEach((el) => (el.textContent = ''))
  document.getElementById('signin-error').textContent = ''
  document.getElementById('signup-error').textContent = ''
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId)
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

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// Init
initHeader()
checkExistingSession()
