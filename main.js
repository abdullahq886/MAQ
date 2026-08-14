import './style.css'
import { getCategories, searchProducts } from './lib/products.js'
import { initHeader } from './lib/header.js'

// ================================================================
// HERO REQUEST CARDS — floating buyer requests (static marketing)
// ================================================================
const requestCards = [
  { badge: 'PART REQUEST', flag: '🇳🇱 Netherlands', part: 'Toyota Hilux Alternator 27060-0L020', meta: 'OEM · 12V 80A', status: '3 verified quotes' },
  { badge: 'PART REQUEST', flag: '🇩🇪 Germany', part: 'BMW N55 Valve Cover Gasket', meta: 'OEM · 11127561727', status: 'Shipped in 4 days' },
  { badge: 'PART REQUEST', flag: '🇬🇧 United Kingdom', part: 'Land Rover Defender Clutch Kit', meta: 'Aftermarket · 2.0L', status: '2 verified quotes' },
  { badge: 'PART REQUEST', flag: '🇰🇪 Kenya', part: 'Mitsubishi Canter Brake Master Cylinder', meta: 'OEM · MC-8843', status: 'Matched in 1 hour' },
  { badge: 'PART REQUEST', flag: '🇧🇪 Belgium', part: 'VW Golf GTI Turbocharger IHI IS12', meta: 'OEM · 06K145702K', status: '5 verified quotes' },
  { badge: 'PART REQUEST', flag: '🇫🇷 France', part: 'Peugeot 208 Headlight Assembly LH', meta: 'OEM · 6351L8', status: 'Shipped in 3 days' },
  { badge: 'PART REQUEST', flag: '🇿🇦 South Africa', part: 'Ford Ranger Intercooler', meta: 'OEM · LR025437', status: '4 verified quotes' },
  { badge: 'PART REQUEST', flag: '🇺🇸 USA', part: 'Chevy Silverado Fuel Pump Module', meta: 'Aftermarket · 89059309', status: 'Matched in 2 hours' },
]

function renderHeroCards() {
  const container = document.getElementById('hero-cards-container')
  if (!container) return

  const html = requestCards.map((c) => `
    <div class="hero-request-card">
      <div class="rc-top">
        <span class="rc-badge">${c.badge}</span>
        <span class="rc-flag">${c.flag}</span>
      </div>
      <p class="rc-part">${c.part}</p>
      <p class="rc-meta">${c.meta}</p>
      <p class="rc-status"><span class="rc-dot"></span>${c.status}</p>
    </div>
  `).join('')

  container.innerHTML = html + html
}

// ================================================================
// CATEGORIES GRID — fetched from database
// ================================================================
async function renderCategories() {
  const grid = document.getElementById('categories-grid')
  if (!grid) return

  try {
    const categories = await getCategories()
    const display = categories.slice(0, 6)

    grid.innerHTML = display.map((cat) => `
      <a href="/categories.html" class="cat-card">
        <img src="${cat.image_url}" alt="${cat.name}" loading="lazy" />
        <div class="cat-body">
          <h3>${cat.name}</h3>
          <p>${cat.description || ''}</p>
          <p class="cat-arrow">Browse ${cat.name.toLowerCase()} →</p>
        </div>
      </a>
    `).join('')
  } catch (err) {
    grid.innerHTML = '<p style="color:var(--c-muted); grid-column:1/-1; text-align:center">Unable to load categories.</p>'
  }
}

// ================================================================
// HERO SEARCH — wire to real product search
// ================================================================
function setupHeroSearch() {
  const form = document.querySelector('.hero-search')
  if (!form) return

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const input = form.querySelector('input[type="search"]')
    const query = input?.value.trim()
    if (query) {
      window.location.href = `/categories.html?q=${encodeURIComponent(query)}`
    }
  })
}

// ================================================================
// SCROLL REVEAL — fade-in on scroll using IntersectionObserver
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

// ================================================================
// INIT
// ================================================================
renderHeroCards()
renderCategories()
setupHeroSearch()
setupScrollReveal()
initHeader()
