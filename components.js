// Shared navbar + footer injection — keeps all pages in sync
// Usage: include <div id="navbar"></div> and <div id="footer"></div> and import this after main.js

const navHTML = `
<nav class="navbar-custom">
  <div class="container">
    <div class="d-flex align-items-center justify-content-between">
      <a href="/" class="navbar-brand-custom">
        <span class="logo-mark"><i class="bi bi-graph-up-arrow"></i></span>
        <span class="logo-text">24<span>markets</span></span>
      </a>

      <ul class="navbar-nav-custom">
        <li><a href="/"><i class="bi bi-house"></i> Home</a></li>
        <li class="dropdown">
          <a href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
            <i class="bi bi-grid"></i> Products <i class="bi bi-chevron-down" style="font-size:.7rem"></i>
          </a>
          <ul class="dropdown-menu">
            <li><a href="/trading-tools">Forex</a></li>
            <li><a href="/trading-tools">Stocks</a></li>
            <li><a href="/trading-tools">Indices</a></li>
            <li><a href="/trading-tools">Crypto</a></li>
            <li><a href="/trading-tools">Commodities</a></li>
            <li><a href="/trading-tools">Real Shares</a></li>
          </ul>
        </li>
        <li class="dropdown">
          <a href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
            <i class="bi bi-laptop"></i> Platforms <i class="bi bi-chevron-down" style="font-size:.7rem"></i>
          </a>
          <ul class="dropdown-menu">
            <li><a href="/app">24Trade App</a></li>
            <li><a href="/trading-tools">MetaTrader 5</a></li>
            <li><a href="/trading-tools">Web Platform</a></li>
          </ul>
        </li>
        <li><a href="/trading-tools"><i class="bi bi-tools"></i> Features</a></li>
        <li><a href="/account-types"><i class="bi bi-person"></i> Accounts</a></li>
        <li><a href="/education"><i class="bi bi-mortarboard"></i> Learn</a></li>
        <li><a href="/about"><i class="bi bi-building"></i> Company</a></li>
      </ul>

      <div class="navbar-actions">
        <a href="/login" class="btn btn-outline-light btn-sm d-none-mobile">Login</a>
        <a href="/register" class="btn btn-gold btn-sm d-none-mobile">Demo Account</a>
        <button class="navbar-toggler-custom" aria-label="Menu"><i class="bi bi-list"></i></button>
      </div>
    </div>
  </div>
</nav>

<div class="mobile-drawer">
  <div class="d-flex justify-content-between align-items-center mb-4">
    <span class="navbar-brand-custom"><span class="logo-mark"><i class="bi bi-graph-up-arrow"></i></span><span class="logo-text">24<span>markets</span></span></span>
    <button class="drawer-close btn btn-outline-light btn-sm"><i class="bi bi-x-lg"></i></button>
  </div>
  <a href="/" class="drawer-link">Home</a>
  <a href="/trading-tools" class="drawer-link">Products</a>
  <a href="/app" class="drawer-link">Platforms</a>
  <a href="/trading-tools" class="drawer-link">Features</a>
  <a href="/account-types" class="drawer-link">Accounts</a>
  <a href="/education" class="drawer-link">Learn</a>
  <a href="/about" class="drawer-link">Company</a>
  <a href="/login" class="drawer-link">Login</a>
  <div class="mt-4">
    <a href="/register" class="btn btn-gold w-100">Demo Account</a>
  </div>
</div>
<div class="mobile-drawer-overlay"></div>
`

const footerHTML = `
<footer class="footer">
  <div class="container">
    <div class="row g-4">
      <div class="col-lg-4">
        <a href="/" class="navbar-brand-custom mb-3">
          <span class="logo-mark"><i class="bi bi-graph-up-arrow"></i></span>
          <span class="logo-text">24<span>markets</span></span>
        </a>
        <p style="font-size:.88rem;max-width:340px">
          Built on Trust. Driven by Performance. Trade CFDs, invest in real shares, or get funded — all from one powerful platform.
        </p>
        <div class="footer-social mt-3">
          <a href="#" aria-label="Facebook"><i class="bi bi-facebook"></i></a>
          <a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
          <a href="#" aria-label="X"><i class="bi bi-twitter-x"></i></a>
          <a href="#" aria-label="LinkedIn"><i class="bi bi-linkedin"></i></a>
          <a href="#" aria-label="Discord"><i class="bi bi-discord"></i></a>
        </div>
      </div>
      <div class="col-6 col-lg-2">
        <h5>Trading</h5>
        <ul>
          <li><a href="/trading-tools">Forex</a></li>
          <li><a href="/trading-tools">Stocks</a></li>
          <li><a href="/trading-tools">Indices</a></li>
          <li><a href="/trading-tools">Crypto</a></li>
          <li><a href="/trading-tools">Commodities</a></li>
        </ul>
      </div>
      <div class="col-6 col-lg-2">
        <h5>About</h5>
        <ul>
          <li><a href="/about">About Us</a></li>
          <li><a href="/account-types">Account Types</a></li>
          <li><a href="/app">Trading App</a></li>
          <li><a href="/education">Education</a></li>
        </ul>
      </div>
      <div class="col-6 col-lg-2">
        <h5>Markets</h5>
        <ul>
          <li><a href="/trading-tools">Market Insights</a></li>
          <li><a href="/trading-tools">Market Buzz</a></li>
          <li><a href="/trading-tools">Trading Tools</a></li>
          <li><a href="/trading-tools">Platforms</a></li>
        </ul>
      </div>
      <div class="col-6 col-lg-2">
        <h5>Support</h5>
        <ul>
          <li><a href="/login">Login</a></li>
          <li><a href="/register">Register</a></li>
          <li><a href="/about">Contact</a></li>
          <li><a href="/about">Help Center</a></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <p>
        24markets.com is operated by P24 Capital Markets LTD, incorporated in Mauritius (Reg. No. 205994), authorized and regulated by the Financial Services Commission (FSC) of Mauritius as a Securities Dealer (License No. GB23202449). Group entities include Figtree Capital (Pty) Ltd (South Africa, FSCA license no. 51524) and PCM 24 Tech Services Ltd (Cyprus, Reg. No. HE 476373).
      </p>
      <p class="mt-2">
        <strong>Risk Warning:</strong> Trading CFDs and FX carries a high level of risk to your capital and you may lose more than your initial investment. These products are not suitable for all investors. Ensure you fully understand the risks and seek independent advice if necessary.
      </p>
      <div class="d-flex flex-wrap justify-content-between align-items-center mt-3 gap-3">
        <span>&copy; 2024 24markets.com — All rights reserved.</span>
        <div class="d-flex gap-2">
          <span class="app-badge"><i class="bi bi-apple"></i><span><span class="ab-small">Download on</span><br><span class="ab-big">App Store</span></span></span>
          <span class="app-badge"><i class="bi bi-google-play"></i><span><span class="ab-small">Get it on</span><br><span class="ab-big">Google Play</span></span></span>
        </div>
      </div>
    </div>
  </div>
</footer>
`

export function injectLayout() {
  const navSlot = document.getElementById('navbar')
  const footerSlot = document.getElementById('footer')
  if (navSlot) navSlot.innerHTML = navHTML
  if (footerSlot) footerSlot.innerHTML = footerHTML

  // Re-run navbar/drawer bindings since elements are now in DOM
  const navbar = document.querySelector('.navbar-custom')
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 30) navbar.classList.add('scrolled')
      else navbar.classList.remove('scrolled')
    }, { passive: true })
  }

  const toggler = document.querySelector('.navbar-toggler-custom')
  const drawer = document.querySelector('.mobile-drawer')
  const overlay = document.querySelector('.mobile-drawer-overlay')
  const closeBtn = document.querySelector('.drawer-close')

  const open = () => { drawer?.classList.add('open'); overlay?.classList.add('open'); document.body.style.overflow = 'hidden' }
  const close = () => { drawer?.classList.remove('open'); overlay?.classList.remove('open'); document.body.style.overflow = '' }

  toggler?.addEventListener('click', open)
  overlay?.addEventListener('click', close)
  closeBtn?.addEventListener('click', close)
  drawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', close))
}
