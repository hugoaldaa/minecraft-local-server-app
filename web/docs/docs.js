;(function () {
  var root = document.documentElement
  var button = document.getElementById('theme')
  var media = window.matchMedia('(prefers-color-scheme: dark)')

  function apply(theme) {
    if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme)
    else root.removeAttribute('data-theme')
  }

  var stored = null
  try {
    stored = localStorage.getItem('docs-theme')
  } catch (error) {}
  apply(stored)

  if (button) {
    button.addEventListener('click', function () {
      var current = root.getAttribute('data-theme')
      if (!current) current = media.matches ? 'dark' : 'light'
      var next = current === 'dark' ? 'light' : 'dark'
      apply(next)
      try {
        localStorage.setItem('docs-theme', next)
      } catch (error) {}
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
})()
