;(function () {
  var root = document.documentElement
  var themeButton = document.getElementById('theme')
  var langButton = document.getElementById('lang')
  var media = window.matchMedia('(prefers-color-scheme: dark)')
  var themeKey = 'site-theme'
  var langKey = 'lang'

  function currentLang() {
    return root.dataset.lang === 'es' ? 'es' : 'en'
  }

  function applyTheme(theme) {
    if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme)
    else root.removeAttribute('data-theme')
  }

  function applyLang(lang) {
    root.lang = lang
    root.dataset.lang = lang

    var title = document.querySelector('title')
    if (title && title.dataset[lang]) title.textContent = title.dataset[lang]
    var meta = document.querySelector('meta[name="description"]')
    if (meta && meta.dataset[lang]) meta.content = meta.dataset[lang]

    document.querySelectorAll('[data-aria-en]').forEach(function (el) {
      var label = el.getAttribute(lang === 'es' ? 'data-aria-es' : 'data-aria-en')
      if (label) el.setAttribute('aria-label', label)
    })

    if (langButton) {
      langButton.textContent = lang === 'es' ? 'EN' : 'ES'
      langButton.setAttribute('aria-label', lang === 'es' ? 'Switch to English' : 'Cambiar a español')
    }
    if (themeButton) {
      var themeLabel = lang === 'es' ? 'Cambiar entre modo claro y oscuro' : 'Toggle light/dark mode'
      themeButton.setAttribute('aria-label', themeLabel)
      themeButton.title = themeLabel
    }

    try {
      localStorage.setItem(langKey, lang)
    } catch (error) {}
  }

  var storedTheme = null
  try {
    storedTheme = localStorage.getItem(themeKey)
  } catch (error) {}
  applyTheme(storedTheme)

  if (themeButton) {
    themeButton.addEventListener('click', function () {
      var current = root.getAttribute('data-theme')
      if (current !== 'light' && current !== 'dark') current = media.matches ? 'dark' : 'light'
      var next = current === 'dark' ? 'light' : 'dark'
      applyTheme(next)
      try {
        localStorage.setItem(themeKey, next)
      } catch (error) {}
    })
  }

  var storedLang = null
  try {
    storedLang = localStorage.getItem(langKey)
  } catch (error) {}
  if (storedLang !== 'en' && storedLang !== 'es') storedLang = currentLang()
  applyLang(storedLang)

  if (langButton) {
    langButton.addEventListener('click', function () {
      applyLang(currentLang() === 'es' ? 'en' : 'es')
    })
  }

  var toggle = document.querySelector('.nav-toggle')
  var nav = document.getElementById('docnav')
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open')
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false')
    })
  }

  var header = document.querySelector('.top')
  if (header && window.matchMedia('(min-width: 821px)').matches) {
    var last = window.scrollY
    window.addEventListener(
      'scroll',
      function () {
        var y = window.scrollY
        var delta = y - last
        if (y < 10 || delta < -4) header.classList.remove('hide')
        else if (delta > 4 && y > 80) header.classList.add('hide')
        if (Math.abs(delta) > 4) last = y
      },
      { passive: true }
    )
    header.addEventListener('focusin', function () {
      header.classList.remove('hide')
    })
  }
})()
