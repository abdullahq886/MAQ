import './style.css'
import { getCategories, getProductsByCategory, searchProducts } from './lib/products.js'
import { addToCart } from './lib/cart.js'
import { initHeader } from './lib/header.js'

// ================================================================
// CATEGORIES PAGE — fetch real categories + products from DB
// ================================================================

function setupScrollReveal() {
  const elements = document.querySelectorAll('.reveal')
  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('visible'))
    return
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  )
  elements.forEach((el) => observer.observe(el))
}

let allCategories = []

async function loadCategories() {
  const grid = document.getElementById('categories-grid')
  if (!grid) return

  try {
    allCategories = await getCategories()

    grid.innerHTML = allCategories.map((cat) => `
      <div class="cat-card" data-slug="${cat.slug}" style="cursor:pointer">
        <img src="${cat.image_url}" alt="${cat.name}" loading="lazy" />
        <div class="cat-body">
          <h3>${cat.name}</h3>
          <p>${cat.description || ''}</p>
          <p class="cat-arrow">Browse parts →</p>
        </div>
      </div>
    `).join('')

    const countEl = document.getElementById('cat-count')
    if (countEl) countEl.textContent = `${allCategories.length} ${allCategories.length === 1 ? 'category' : 'categories'}`

    // Wire up click to show products for category
    grid.querySelectorAll('.cat-card').forEach((card) => {
      card.addEventListener('click', () => showProductsForCategory(card.dataset.slug))
    })
  } catch (err) {
    grid.innerHTML = '<p style="color:var(--c-muted); grid-column:1/-1; text-align:center">Unable to load categories.</p>'
  }
}

async function showProductsForCategory(slug) {
  const grid = document.getElementById('categories-grid')
  if (!grid) return

  const cat = allCategories.find((c) => c.slug === slug)
  if (!cat) return

  grid.innerHTML = '<p style="color:var(--c-muted); grid-column:1/-1; text-align:center">Loading parts…</p>'

  try {
    const products = await getProductsByCategory(slug)

    if (products.length === 0) {
      grid.innerHTML = `
        <div style="grid-column:1/-1; text-align:center">
          <p style="color:var(--c-muted); margin-bottom:1rem">No parts listed in ${cat.name} yet.</p>
          <button class="btn-outline" id="back-to-cats">← Back to categories</button>
        </div>
      `
      document.getElementById('back-to-cats')?.addEventListener('click', () => loadCategories())
      return
    }

    const countEl = document.getElementById('cat-count')
    if (countEl) countEl.textContent = `${products.length} ${products.length === 1 ? 'part' : 'parts'} in ${cat.name}`

    grid.innerHTML = products.map((p) => `
      <div class="featured-card" data-product-id="${p.id}">
        <div class="featured-img">
          <img src="${p.image_url}" alt="${p.name}" loading="lazy" />
          <span class="featured-grade">${p.grade || ''}</span>
        </div>
        <div class="featured-body">
          <h3>${p.name}</h3>
          <p class="featured-oem">OEM: ${p.oem_number || '—'}</p>
          <div class="featured-footer">
            <span class="featured-price">$${parseFloat(p.price).toFixed(2)}</span>
            <button class="btn-primary btn-add-cart" data-product-id="${p.id}">Add to cart</button>
          </div>
        </div>
      </div>
    `).join('')

    // Wire add-to-cart buttons
    grid.querySelectorAll('.btn-add-cart').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation()
        const productId = btn.dataset.productId
        const originalText = btn.textContent
        try {
          await addToCart(productId, 1)
          btn.textContent = 'Added ✓'
          setTimeout(() => { btn.textContent = originalText }, 1500)
        } catch (err) {
          btn.textContent = 'Sign in to add'
          setTimeout(() => { btn.textContent = originalText }, 1500)
          window.location.href = '/account.html'
        }
      })
    })

    // Add a back button above grid
    const section = grid.closest('section')
    const header = section?.querySelector('.cat-header')
    if (header) {
      const backBtn = document.createElement('button')
      backBtn.className = 'btn-outline'
      backBtn.textContent = '← All categories'
      backBtn.style.marginBottom = '1rem'
      backBtn.onclick = () => loadCategories()
      const existing = header.querySelector('.back-to-cats')
      if (existing) existing.remove()
      backBtn.classList.add('back-to-cats')
      header.appendChild(backBtn)
    }
  } catch (err) {
    grid.innerHTML = '<p style="color:var(--c-muted); grid-column:1/-1; text-align:center">Unable to load parts.</p>'
  }
}

async function loadFeatured() {
  const grid = document.getElementById('featured-grid')
  if (!grid) return

  try {
    const { getFeaturedProducts } = await import('./lib/products.js')
    const products = await getFeaturedProducts(8)

    grid.innerHTML = products.map((p) => `
      <div class="featured-card" data-product-id="${p.id}">
        <div class="featured-img">
          <img src="${p.image_url}" alt="${p.name}" loading="lazy" />
          <span class="featured-grade">${p.grade || ''}</span>
        </div>
        <div class="featured-body">
          <h3>${p.name}</h3>
          <p class="featured-oem">OEM: ${p.oem_number || '—'}</p>
          <div class="featured-footer">
            <span class="featured-price">$${parseFloat(p.price).toFixed(2)}</span>
            <button class="btn-primary btn-add-cart" data-product-id="${p.id}">Add to cart</button>
          </div>
        </div>
      </div>
    `).join('')

    grid.querySelectorAll('.btn-add-cart').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation()
        const productId = btn.dataset.productId
        const originalText = btn.textContent
        try {
          await addToCart(productId, 1)
          btn.textContent = 'Added ✓'
          setTimeout(() => { btn.textContent = originalText }, 1500)
        } catch (err) {
          window.location.href = '/account.html'
        }
      })
    })
  } catch (err) {
    grid.innerHTML = '<p style="color:var(--c-muted)">Unable to load featured parts.</p>'
  }
}

function setupFilters() {
  const chips = document.querySelectorAll('.filter-chip')
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'))
      chip.classList.add('active')
      const filter = chip.dataset.filter
      if (filter === 'all') {
        loadCategories()
      } else {
        showProductsForCategory(filter)
      }
    })
  })

  const search = document.getElementById('category-search')
  search?.addEventListener('input', debounce(async (e) => {
    const q = e.target.value.toLowerCase().trim()
    if (!q) {
      loadCategories()
      return
    }
    await performSearch(q)
  }, 300))
}

async function performSearch(query) {
  const grid = document.getElementById('categories-grid')
  if (!grid) return

  try {
    const results = await searchProducts(query)
    const countEl = document.getElementById('cat-count')

    if (results.length === 0) {
      grid.innerHTML = '<p style="color:var(--c-muted); grid-column:1/-1; text-align:center">No parts found. Try a different search.</p>'
      if (countEl) countEl.textContent = '0 results'
      return
    }

    if (countEl) countEl.textContent = `${results.length} ${results.length === 1 ? 'result' : 'results'}`

    grid.innerHTML = results.map((p) => `
      <div class="featured-card" data-product-id="${p.id}">
        <div class="featured-img">
          <img src="${p.image_url}" alt="${p.name}" loading="lazy" />
          <span class="featured-grade">${p.grade || ''}</span>
        </div>
        <div class="featured-body">
          <h3>${p.name}</h3>
          <p class="featured-oem">OEM: ${p.oem_number || '—'}</p>
          <p style="font-size:0.75rem; color:var(--c-muted)">${p.categories?.name || ''}</p>
          <div class="featured-footer">
            <span class="featured-price">$${parseFloat(p.price).toFixed(2)}</span>
            <button class="btn-primary btn-add-cart" data-product-id="${p.id}">Add to cart</button>
          </div>
        </div>
      </div>
    `).join('')

    grid.querySelectorAll('.btn-add-cart').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation()
        const productId = btn.dataset.productId
        const originalText = btn.textContent
        try {
          await addToCart(productId, 1)
          btn.textContent = 'Added ✓'
          setTimeout(() => { btn.textContent = originalText }, 1500)
        } catch (err) {
          window.location.href = '/account.html'
        }
      })
    })
  } catch (err) {
    grid.innerHTML = '<p style="color:var(--c-muted); grid-column:1/-1; text-align:center">Search failed.</p>'
  }
}

function debounce(fn, ms) {
  let timer
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms) }
}

// Check URL for query param from hero search
async function checkUrlSearch() {
  const params = new URLSearchParams(window.location.search)
  const q = params.get('q')
  if (q) {
    const search = document.getElementById('category-search')
    if (search) search.value = q
    await performSearch(q.toLowerCase())
  }
}

// ================================================================
// INIT
// ================================================================
setupScrollReveal()
setupFilters()
;(async () => {
  await loadCategories()
  await loadFeatured()
  await checkUrlSearch()
  initHeader()
})()
