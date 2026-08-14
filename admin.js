import './style.css'
import { getCurrentUser, signOut } from './lib/auth.js'
import { adminGetStats, adminGetUsers, adminUpdateUser, adminDeleteUser } from './lib/admin.js'
import { initHeader } from './lib/header.js'

// ================================================================
// ADMIN DASHBOARD — stats, user CRUD, search, filter, pagination
// ================================================================

let currentPage = 1
const perPage = 10
let currentSearch = ''
let currentStatusFilter = ''
let currentUser = null

async function init() {
  await initHeader()
  currentUser = await getCurrentUser()

  if (!currentUser) {
    window.location.href = '/account.html'
    return
  }

  if (currentUser.role !== 'admin') {
    window.location.href = '/dashboard.html'
    return
  }

  document.getElementById('admin-loading').style.display = 'none'
  document.getElementById('admin-content').style.display = 'block'
  document.getElementById('admin-welcome').textContent = `Signed in as ${currentUser.email}`

  // Load stats and users
  await loadStats()
  await loadUsers()

  // Wire up events
  document.getElementById('admin-logout').addEventListener('click', handleLogout)
  document.getElementById('user-search').addEventListener('input', debounce(handleSearch, 300))
  document.getElementById('user-status-filter').addEventListener('change', handleStatusFilter)

  // Modal events
  document.getElementById('edit-modal-close').addEventListener('click', () => closeModal('edit-modal'))
  document.getElementById('edit-modal-cancel').addEventListener('click', () => closeModal('edit-modal'))
  document.getElementById('edit-user-form').addEventListener('submit', handleEditSave)

  document.getElementById('delete-modal-close').addEventListener('click', () => closeModal('delete-modal'))
  document.getElementById('delete-modal-cancel').addEventListener('click', () => closeModal('delete-modal'))
  document.getElementById('delete-user-confirm').addEventListener('click', handleDeleteConfirm)
}

async function loadStats() {
  const grid = document.getElementById('admin-stats-grid')

  try {
    const stats = await adminGetStats()
    const s = Array.isArray(stats) ? stats[0] : stats

    const cards = [
      { label: 'Total Users', value: s.total_users || 0, icon: 'circle' },
      { label: 'Active Users', value: s.active_users || 0, icon: 'square' },
      { label: 'Inactive Users', value: s.inactive_users || 0, icon: 'diamond' },
      { label: 'Total Orders', value: s.total_orders || 0, icon: 'circle' },
      { label: 'Total Revenue', value: `$${parseFloat(s.total_revenue || 0).toFixed(2)}`, icon: 'square' },
      { label: 'Pending Orders', value: s.pending_orders || 0, icon: 'diamond' },
    ]

    grid.innerHTML = cards.map((c) => `
      <div class="stat-card">
        <span class="stat-card-icon"><span class="shape shape-${c.icon}"></span></span>
        <p class="stat-card-value">${c.value}</p>
        <p class="stat-card-label">${c.label}</p>
      </div>
    `).join('')

    // Recent registrations
    const recent = s.recent_users || []
    const recentGrid = document.getElementById('admin-recent-grid')
    if (recent.length === 0) {
      recentGrid.innerHTML = '<p class="empty-state">No recent registrations.</p>'
    } else {
      recentGrid.innerHTML = recent.map((u) => `
        <div class="recent-user-card">
          <span class="recent-user-avatar">${(u.name || u.email || 'U')[0].toUpperCase()}</span>
          <div>
            <p class="recent-user-name">${escapeHtml(u.name || 'Unknown')}</p>
            <p class="recent-user-email">${escapeHtml(u.email)}</p>
            <p class="recent-user-date">${new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
          </div>
        </div>
      `).join('')
    }
  } catch (err) {
    grid.innerHTML = `<p class="error-text">Failed to load stats: ${escapeHtml(err.message)}</p>`
  }
}

async function loadUsers() {
  const tbody = document.getElementById('users-tbody')

  try {
    const users = await adminGetUsers(currentSearch, currentStatusFilter, currentPage, perPage)

    if (users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No users found.</td></tr>'
      renderPagination(0)
      return
    }

    const totalCount = users[0].total_count

    tbody.innerHTML = users.map((u) => `
      <tr>
        <td class="user-cell-name">${escapeHtml(u.name || '—')}</td>
        <td class="user-cell-email">${escapeHtml(u.email)}</td>
        <td><span class="badge badge-${u.role}">${u.role}</span></td>
        <td><span class="badge badge-${u.status}">${u.status}</span></td>
        <td class="user-cell-date">${new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
        <td class="user-cell-actions">
          <button class="action-btn" onclick="editUser('${u.id}')" title="Edit">Edit</button>
          <button class="action-btn action-btn-danger" onclick="confirmDelete('${u.id}','${escapeHtml(u.name || u.email)}')" title="Delete">Delete</button>
        </td>
      </tr>
    `).join('')

    renderPagination(totalCount)
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="error-text">Failed to load users: ${escapeHtml(err.message)}</td></tr>`
  }
}

function renderPagination(totalCount) {
  const container = document.getElementById('admin-pagination')
  const totalPages = Math.ceil(totalCount / perPage)

  if (totalPages <= 1) {
    container.innerHTML = ''
    return
  }

  let html = ''
  if (currentPage > 1) {
    html += `<button class="page-btn" onclick="goToPage(${currentPage - 1})">← Prev</button>`
  }

  for (let i = 1; i <= totalPages; i++) {
    if (i === currentPage) {
      html += `<button class="page-btn page-btn-active">${i}</button>`
    } else if (Math.abs(i - currentPage) <= 2 || i === 1 || i === totalPages) {
      html += `<button class="page-btn" onclick="goToPage(${i})">${i}</button>`
    } else if (i === currentPage - 3 || i === currentPage + 3) {
      html += '<span class="page-ellipsis">…</span>'
    }
  }

  if (currentPage < totalPages) {
    html += `<button class="page-btn" onclick="goToPage(${currentPage + 1})">Next →</button>`
  }

  container.innerHTML = html
}

// Make functions global for inline onclick handlers
window.editUser = async function(userId) {
  try {
    const { data: user } = await import('./lib/supabase.js').then(m =>
      m.supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
    )

    if (!user) return

    document.getElementById('edit-user-id').value = user.id
    document.getElementById('edit-user-name').value = user.name
    document.getElementById('edit-user-email').value = user.email
    document.getElementById('edit-user-role').value = user.role
    document.getElementById('edit-user-status').value = user.status
    document.getElementById('edit-user-error').textContent = ''

    openModal('edit-modal')
  } catch (err) {
    console.error('Failed to load user for edit:', err)
  }
}

window.confirmDelete = function(userId, userName) {
  document.getElementById('edit-user-id').value = userId
  document.getElementById('delete-confirm-text').textContent = `Are you sure you want to delete ${userName}? This action cannot be undone.`
  document.getElementById('delete-user-error').textContent = ''
  openModal('delete-modal')
}

window.goToPage = function(page) {
  currentPage = page
  loadUsers()
}

async function handleEditSave(e) {
  e.preventDefault()
  const userId = document.getElementById('edit-user-id').value
  const role = document.getElementById('edit-user-role').value
  const status = document.getElementById('edit-user-status').value
  const errorEl = document.getElementById('edit-user-error')

  setBtnLoading('edit-user-save', true)
  errorEl.textContent = ''

  try {
    await adminUpdateUser(userId, { role, status })
    closeModal('edit-modal')
    await loadUsers()
    await loadStats()
  } catch (err) {
    errorEl.textContent = err.message || 'Failed to update user'
  }

  setBtnLoading('edit-user-save', false)
}

async function handleDeleteConfirm() {
  const userId = document.getElementById('edit-user-id').value
  const errorEl = document.getElementById('delete-user-error')

  setBtnLoading('delete-user-confirm', true)
  errorEl.textContent = ''

  try {
    await adminDeleteUser(userId)
    closeModal('delete-modal')
    await loadUsers()
    await loadStats()
  } catch (err) {
    errorEl.textContent = err.message || 'Failed to delete user'
  }

  setBtnLoading('delete-user-confirm', false)
}

function handleSearch(e) {
  currentSearch = e.target.value.trim()
  currentPage = 1
  loadUsers()
}

function handleStatusFilter(e) {
  currentStatusFilter = e.target.value
  currentPage = 1
  loadUsers()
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
function openModal(id) { document.getElementById(id).style.display = 'flex' }
function closeModal(id) { document.getElementById(id).style.display = 'none' }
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
  if (!str) return ''
  const div = document.createElement('div')
  div.textContent = str
  return div.innerHTML
}
function debounce(fn, ms) {
  let timer
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms) }
}

init()
