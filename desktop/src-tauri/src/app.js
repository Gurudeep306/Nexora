// NexoraGuru desktop app: added to every page by the app's own server
// (src/bridge.rs, `inject`). Not part of the website.
//
// 1. The site's alerts (new messages) become the system's notifications.
// 2. Live updates: when a new version of the site is out, the app reloads
//    quietly while you're away, or shows a small "Reload" bar while you're
//    using it. It never reloads on its own during a test, an exam, a Live
//    room, or while something you typed is on the page.
;(() => {
  if (window.top !== window || window.__NEXORA_APP__) return
  window.__NEXORA_APP__ = true

  /* ── 1. Notifications ─────────────────────────────────────────────────── */

  class AppNotification extends EventTarget {
    constructor(title, opts = {}) {
      super()
      this.title = String(title ?? '')
      this.body = String(opts.body ?? '')
      fetch('/__nexora-app/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: this.title.slice(0, 120), body: this.body.slice(0, 300) }),
      }).catch(() => {})
    }
    close() {}
    static get permission() {
      return 'granted'
    }
    static requestPermission(done) {
      if (typeof done === 'function') done('granted')
      return Promise.resolve('granted')
    }
  }
  try {
    Object.defineProperty(window, 'Notification', { value: AppNotification, configurable: true, writable: true })
  } catch {}

  /* ── 2. Live updates ──────────────────────────────────────────────────── */

  const mine = document.querySelector('meta[name="nexora-build"]')?.getAttribute('content')
  if (!mine) return

  // Places where a reload would lose something: tests, the exam console, Live.
  const BUSY_PLACES = /^\/(gate\/(cbt|tests|test)|live|contests\/[^/]+\/live)(\/|$)/
  const hasTyping = () => {
    if (document.querySelector('.monaco-editor, .cm-editor')) return true
    for (const el of document.querySelectorAll('textarea, input:not([type]), input[type="text"], input[type="search"], [contenteditable="true"]')) {
      const v = 'value' in el ? el.value : el.textContent
      if (v && v.trim() && el.getAttribute('role') !== 'combobox' && !el.closest('[role="search"], form[role="search"]')) return true
    }
    return false
  }
  const busy = () => BUSY_PLACES.test(location.pathname) || hasTyping()

  let ready = false
  let bar = null

  async function check() {
    if (ready) return
    try {
      const r = await fetch('/__nexora-app/version', { cache: 'no-store' })
      if (!r.ok) return
      const { build } = await r.json()
      if (build && build !== mine) {
        ready = true
        if (document.visibilityState === 'hidden' && !busy()) location.reload()
        else showBar()
      }
    } catch {}
  }

  function showBar() {
    if (bar) return
    const dark = document.documentElement.classList.contains('dark')
    const ink = dark ? '#ededef' : '#18181b'
    const paper = dark ? '#1f2025' : '#ffffff'
    bar = document.createElement('div')
    bar.setAttribute('role', 'status')
    bar.setAttribute('aria-live', 'polite')
    bar.style.cssText = [
      'position:fixed', 'left:50%', 'bottom:96px', 'transform:translateX(-50%)', 'z-index:2147483000',
      'display:flex', 'align-items:center', 'gap:12px', 'padding:10px 10px 10px 16px', 'max-width:calc(100vw - 32px)',
      `background:${paper}`, `color:${ink}`, 'border-radius:12px', 'font:500 14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif',
      'box-shadow:0 0 0 1px rgb(0 0 0 / 0.06),0 4px 12px -2px rgb(0 0 0 / 0.18),0 16px 40px -12px rgb(0 0 0 / 0.35)',
    ].join(';')
    const text = document.createElement('span')
    text.textContent = BUSY_PLACES.test(location.pathname)
      ? 'A new version of NexoraGuru is ready. Reload when you finish here.'
      : 'A new version of NexoraGuru is ready.'
    const reload = document.createElement('button')
    reload.type = 'button'
    reload.textContent = 'Reload'
    reload.style.cssText = `height:32px;padding:0 14px;border:0;border-radius:8px;cursor:pointer;font:600 13px system-ui,-apple-system,"Segoe UI",sans-serif;background:${ink};color:${paper}`
    reload.addEventListener('click', () => location.reload())
    const later = document.createElement('button')
    later.type = 'button'
    later.textContent = 'Later'
    later.style.cssText = `height:32px;padding:0 10px;border:0;border-radius:8px;cursor:pointer;font:500 13px system-ui,-apple-system,"Segoe UI",sans-serif;background:transparent;color:${ink};opacity:.7`
    later.addEventListener('click', () => {
      bar.remove()
      bar = null
    })
    bar.append(text, reload, later)
    document.body.appendChild(bar)
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      // Away from the window: take the new version now, unless it would lose something.
      if (ready && !busy()) location.reload()
    } else {
      check()
    }
  })
  window.addEventListener('focus', check)
  setInterval(check, 90_000)
  setTimeout(check, 20_000)
})()
