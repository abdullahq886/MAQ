import './style.css'
import { initHeader } from './lib/header.js'

// Shared scroll-reveal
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

// FAQ accordion
function setupFAQ() {
  const items = document.querySelectorAll('.faq-item')
  items.forEach((item) => {
    const btn = item.querySelector('.faq-question')
    const answer = item.querySelector('.faq-answer')
    if (!btn || !answer) return

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open')

      items.forEach((other) => {
        other.classList.remove('open')
        other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false')
      })

      if (!isOpen) {
        item.classList.add('open')
        btn.setAttribute('aria-expanded', 'true')
      }
    })
  })
}

setupScrollReveal()
setupFAQ()
initHeader()
