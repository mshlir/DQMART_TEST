import { supabase, getUser, logout, fmt, toast } from './supabase.js'
export { supabase, fmt, toast }

// ─── Detect depth for asset paths ─────────────────────────────
const depth = location.pathname.split('/').filter(Boolean).length
const root  = depth === 0 ? '.' : '../'.repeat(depth)

// ─── Navbar ────────────────────────────────────────────────────
export async function renderNav(active = '') {
  const user = await getUser()
  const links = [
    { href: `${root}`,         label: 'Beranda',  key: 'home' },
    { href: `${root}produk/`,  label: 'Produk',   key: 'produk' },
    { href: `${root}artikel/`, label: 'Artikel',  key: 'artikel' },
  ]
  const navLinks = links.map(l =>
    `<a href="${l.href}" class="${active===l.key?'active':''}">${l.label}</a>`
  ).join('')

  const authHTML = user ? `
    ${user.role==='admin' ? `<a href="${root}admin/" class="btn btn-sm btn-yellow" style="font-size:12px">Dashboard</a>` : ''}
    <div class="dd" id="userDd">
      <button class="ava" id="ddBtn">${(user.name||user.email||'U')[0].toUpperCase()}</button>
      <div class="dd-menu">
        <div class="dd-hdr"><p>Login sebagai</p><p>${user.role||'user'}</p></div>
        <button class="dd-item" id="logoutBtn">Keluar</button>
      </div>
    </div>` : `
    <a href="${root}login/" class="btn btn-sm btn-outline">Masuk</a>
    <a href="${root}register/" class="btn btn-sm btn-primary">Daftar</a>`

  const nav = document.createElement('div')
  nav.innerHTML = `
    <nav class="nav">
      <div class="stripe"></div>
      <div class="nav-inner">
        <a href="${root}" class="nav-brand">
          <img src="${root}assets/images/logo.jpeg" alt="DQMART OMI">
          <div class="nav-brand-txt">
            <p>Website Katalog</p>
            <p>DQMART OMI</p>
          </div>
        </a>
        <div class="nav-links" id="navLinks">${navLinks}</div>
        <div class="nav-actions">
          ${authHTML}
          <button class="hamburger" id="hamburger" aria-label="Menu">
            <svg width="22" height="22" fill="none" stroke="#374151" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
        </div>
      </div>
    </nav>`
  document.body.prepend(nav.firstElementChild)

  document.getElementById('hamburger')?.addEventListener('click', () =>
    document.getElementById('navLinks').classList.toggle('open'))
  document.getElementById('ddBtn')?.addEventListener('click', (e) => {
    e.stopPropagation()
    document.getElementById('userDd').classList.toggle('open')
  })
  document.addEventListener('click', () =>
    document.getElementById('userDd')?.classList.remove('open'))
  document.getElementById('logoutBtn')?.addEventListener('click', logout)
}

// ─── Footer ────────────────────────────────────────────────────
export function renderFooter() {
  document.body.insertAdjacentHTML('beforeend', `
    <footer>
      <div class="stripe"></div>
      <div class="foot-inner">
        <div class="foot-brand">
          <img src="${root}assets/images/logo.jpeg" alt="DQMART OMI">
          <p>Katalog produk resmi DQMART OMI — Mitra Indogrosir.</p>
        </div>
        <div class="foot-col">
          <h4>Navigasi</h4>
          <ul>
            <li><a href="${root}">Beranda</a></li>
            <li><a href="${root}produk/">Katalog Produk</a></li>
            <li><a href="${root}artikel/">Artikel</a></li>
          </ul>
        </div>
        <div class="foot-col">
          <h4>Akun</h4>
          <ul>
            <li><a href="${root}login/">Masuk</a></li>
            <li><a href="${root}register/">Daftar</a></li>
          </ul>
        </div>
      </div>
      <div class="foot-bottom">&copy; ${new Date().getFullYear()} DQMART OMI — Mitra Indogrosir.</div>
    </footer>`)
}

// ─── Sidebar admin ─────────────────────────────────────────────
export async function renderAdminSidebar(active = '') {
  const { requireAdmin } = await import('./supabase.js')
  const user = await requireAdmin()
  if (!user) return null

  const links = [
    { href: '../', label: 'Dashboard', key: 'dashboard', icon: 'M3 7a2 2 0 012-2h4a2 2 0 012 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2V7zm0 9a2 2 0 012-2h4a2 2 0 012 2v1a2 2 0 01-2 2H5a2 2 0 01-2-2v-1zm10-9a2 2 0 012-2h4a2 2 0 012 2v9a2 2 0 01-2 2h-4a2 2 0 01-2-2V7z' },
    { href: '../products/', label: 'Produk',    key: 'products', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10' },
    { href: '../articles/', label: 'Artikel',   key: 'articles', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { href: '../users/',    label: 'Pengguna',  key: 'users',    icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
  ]

  const sidebarHTML = `
    <aside class="sidebar">
      <div class="sb-brand">
        <a href="../../" target="_blank"><img src="../../assets/images/logo.jpeg" alt="DQMART"></a>
        <p>Panel Admin</p>
      </div>
      <nav class="sb-nav">
        ${links.slice(0,1).map(l => `
          <a href="${l.href}" class="sb-link ${active===l.key?'active':''}">
            <svg viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="${l.icon}"/></svg>
            ${l.label}
          </a>`).join('')}
        <p class="sb-sec">Konten</p>
        ${links.slice(1,3).map(l => `
          <a href="${l.href}" class="sb-link ${active===l.key?'active':''}">
            <svg viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="${l.icon}"/></svg>
            ${l.label}
          </a>`).join('')}
        <p class="sb-sec">Pengaturan</p>
        ${links.slice(3).map(l => `
          <a href="${l.href}" class="sb-link ${active===l.key?'active':''}">
            <svg viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="${l.icon}"/></svg>
            ${l.label}
          </a>`).join('')}
        <a href="../../" target="_blank" class="sb-link">
          <svg viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
          Lihat Website
        </a>
      </nav>
      <div class="sb-user">
        <div class="sb-user-row">
          <div class="sb-ava">${(user.name||'A')[0].toUpperCase()}</div>
          <div>
            <p style="font-size:13px;font-weight:600;color:#fff">${user.name||user.email}</p>
            <p style="font-size:11px;color:#93c5fd">Admin</p>
          </div>
        </div>
        <button class="sb-logout" id="logoutBtn">
          <svg viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
          Keluar
        </button>
      </div>
    </aside>`

  document.querySelector('.adm-wrap').insertAdjacentHTML('afterbegin', sidebarHTML)
  document.getElementById('logoutBtn').addEventListener('click', logout)
  return user
}

// ─── Cards ────────────────────────────────────────────────────
export function prodCard(p, rootPath = '../../') {
  const img = p.image
    ? `<img src="${p.image}" alt="${p.name}" loading="lazy">`
    : `<svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10"/></svg>`
  const stk = p.stock > 0
    ? `<span class="sbadge sbadge-ok">Stok: ${p.stock}</span>`
    : `<span class="sbadge sbadge-out">Habis</span>`
  return `
    <div class="prod-card" onclick="location.href='${rootPath}produk/${p.slug}/'">
      <div class="prod-img">${img}</div>
      <div class="prod-body">
        ${p.categories?.name ? `<div class="prod-cat">${p.categories.name}</div>` : ''}
        <div class="prod-name">${p.name}</div>
        <div class="prod-price">${fmt.rupiah(p.price)}</div>
        <div class="prod-unit">per ${p.unit}</div>
        ${stk}
      </div>
    </div>`
}

export function artCard(a, rootPath = '../../') {
  const src = a.thumbnail || `${rootPath}assets/images/logo.jpeg`
  const isLogo = !a.thumbnail
  return `
    <div class="art-card" onclick="location.href='${rootPath}artikel/${a.slug}/'">
      <div class="art-img">
        <img src="${src}" alt="${a.title}" loading="lazy" ${isLogo?'style="height:48px;width:auto;opacity:.25;object-fit:contain"':''}>
      </div>
      <div class="art-body">
        ${a.categories?.name ? `<span class="art-cat">${a.categories.name}</span>` : ''}
        <div class="art-title">${a.title}</div>
        <div class="art-exc">${a.excerpt||''}</div>
        <div class="art-meta">
          <div class="art-ava">${(a.profiles?.name||'A')[0].toUpperCase()}</div>
          <span>${a.profiles?.name||'Admin'} · ${fmt.dateShort(a.published_at)}</span>
        </div>
      </div>
    </div>`
}

// ─── Skeleton ─────────────────────────────────────────────────
export function skelCards(n = 8, ratio = '1') {
  return Array(n).fill(`
    <div>
      <div class="ske" style="aspect-ratio:${ratio};border-radius:14px;margin-bottom:8px"></div>
      <div class="ske" style="height:13px;width:60%;margin-bottom:6px"></div>
      <div class="ske" style="height:17px;width:80%;margin-bottom:6px"></div>
      <div class="ske" style="height:12px;width:40%"></div>
    </div>`).join('')
}

// ─── Pagination ───────────────────────────────────────────────
export function renderPag(containerId, page, total, pageSize, onClickFn) {
  const pages = Math.ceil(total / pageSize)
  if (pages <= 1) { document.getElementById(containerId).innerHTML = ''; return }
  let html = `<div class="pag">`
  html += `<button class="pag-btn" ${page===1?'disabled':''} onclick="${onClickFn}(${page-1})">‹</button>`
  for (let i = 1; i <= pages; i++)
    html += `<button class="pag-btn ${i===page?'active':''}" onclick="${onClickFn}(${i})">${i}</button>`
  html += `<button class="pag-btn" ${page===pages?'disabled':''} onclick="${onClickFn}(${page+1})">›</button></div>`
  document.getElementById(containerId).innerHTML = html
}
