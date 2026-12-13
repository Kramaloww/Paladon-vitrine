// Site vitrine Paladon (FR/EN) : thème, onglets de la galerie, formulaire mailto. Aucune dépendance.
;(function () {
  'use strict'
  var root = document.documentElement
  var EMAIL = 'contact@paladon.net'
  root.classList.add('js')

  // Textes produits par le script : la langue vient de <html lang>
  var EN = root.lang === 'en'
  var T = EN ? {
    light: 'Light', dark: 'Dark', toLight: 'Switch to light theme', toDark: 'Switch to dark theme',
    copied: 'Copied', selected: 'Address selected: copy it with Ctrl+C or ⌘C.',
    msgCopied: 'Message copied. Paste it into an email to ', copyFail: 'Copy failed: select the text by hand.',
    enlarge: 'Enlarge screenshot: ', empty: 'Please write your message.', to: 'To: ', subject: 'Subject: ', locale: 'en-US'
  } : {
    light: 'Clair', dark: 'Sombre', toLight: 'Passer au thème clair', toDark: 'Passer au thème sombre',
    copied: 'Copié', selected: 'Adresse sélectionnée : copiez-la avec Ctrl+C ou ⌘C.',
    msgCopied: 'Message copié. Collez-le dans un e-mail à ', copyFail: 'La copie a échoué : sélectionnez le texte à la main.',
    enlarge: 'Agrandir la capture : ', empty: 'Merci d’écrire votre message.', to: 'À : ', subject: 'Sujet : ', locale: 'fr-FR'
  }

  // Thème : le choix est mémorisé (la valeur initiale est posée par theme-init.js)
  var toggle = document.querySelector('.theme-toggle')
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme)
    toggle.setAttribute('aria-label', theme === 'dark' ? T.toLight : T.toDark)
    toggle.textContent = theme === 'dark' ? T.light : T.dark
    // Captures de l'app dans le thème de la page (fichiers captures/dark-…, captures/light-… et captures/en-dark-…, captures/en-light-…)
    document.querySelectorAll('img[src*="captures/"]').forEach(function (img) {
      var src = img.getAttribute('src'), next = src.replace(/captures\/(en-)?(dark|light)-/, 'captures/$1' + theme + '-')
      if (next !== src) img.setAttribute('src', next)
    })
  }
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark')
  toggle.addEventListener('click', function () {
    var theme = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light'
    applyTheme(theme)
    try { localStorage.setItem('paladon-vitrine-theme', theme) } catch (e) {}
  })

  if (!document.getElementById('contact-form')) return // pages sans galerie ni formulaire (mentions légales)

  // Apparition au défilement : seulement si le mouvement est accepté (sans JS, tout reste visible)
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  var revealed = document.querySelectorAll('.reveal')
  function showAll() { root.classList.remove('motion-ok'); revealed.forEach(function (el) { el.classList.add('is-visible') }) }
  if (!reduced.matches && 'IntersectionObserver' in window) {
    root.classList.add('motion-ok')
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return
        e.target.classList.add('is-visible')
        io.unobserve(e.target)
      })
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })
    revealed.forEach(function (el) { io.observe(el) })
    reduced.addEventListener('change', function (e) { if (e.matches) showAll() })
  }

  // Parallaxe du hero (max ~30 px) : seulement avec motion-ok
  var stage = document.querySelector('[data-stage]')
  if (stage && root.classList.contains('motion-ok')) {
    var tick = false
    var park = function () { tick = false; stage.style.setProperty('--p', Math.min(window.scrollY / 500, 1).toFixed(3)) }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(park) } }, { passive: true })
  }

  // Chiffres vivants : compteur au premier affichage (la valeur finale est déjà dans le HTML)
  var motion = root.classList.contains('motion-ok')
  var fmtEur = new Intl.NumberFormat(T.locale, { style: 'currency', currency: EN ? 'GBP' : 'EUR' })
  var fmtInt = new Intl.NumberFormat(T.locale)
  if (motion) document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = +el.getAttribute('data-count')
    var cents = el.hasAttribute('data-cents')
    var final = el.textContent
    var fmt = function (v) { return cents ? fmtEur.format(v / 100) : fmtInt.format(v) }
    el.textContent = fmt(0)
    var co = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return
      co.disconnect()
      var t0 = null
      var step = function (t) {
        if (t0 === null) t0 = t
        var k = Math.min((t - t0) / 1400, 1)
        el.textContent = k < 1 ? fmt(Math.round(target * (1 - Math.pow(1 - k, 3)))) : final
        if (k < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
    co.observe(el)
  })

  // Journée : heure collante qui suit le moment affiché (grand écran)
  var moments = document.querySelectorAll('.moment')
  var big = document.querySelector('[data-big]')
  if (big && 'IntersectionObserver' in window) {
    root.classList.add('js-story')
    var label = document.querySelector('[data-big-label]')
    var links = document.querySelectorAll('.frise a')
    var current = -1
    var show = function (i) {
      if (i === current) return
      current = i
      var m = moments[i]
      var apply = function () {
        big.textContent = m.querySelector('time').textContent
        big.classList.toggle('long', big.textContent.length > 8)
        label.textContent = m.querySelector('h3').textContent
        document.querySelector('[data-big-line]').textContent = m.getAttribute('data-line')
        links.forEach(function (a, k) {
          a.parentNode.classList.toggle('done', k <= i)
          if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current')
        })
        big.classList.remove('out')
      }
      if (root.classList.contains('motion-ok')) { big.classList.add('out'); setTimeout(apply, 150) } else apply()
    }
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) show(Array.prototype.indexOf.call(moments, e.target)) })
    }, { rootMargin: '-35% 0px -55% 0px' })
    moments.forEach(function (m) { so.observe(m) })
  }

  // Sources : sur mobile, 4 cartes d'abord ; le bouton déplie le reste
  var srcList = document.querySelector('.sources')
  var more = document.getElementById('more-sources')
  more.addEventListener('click', function () { srcList.classList.add('open'); more.setAttribute('aria-expanded', 'true') })

  // Copier l'adresse e-mail (repli : sélection du texte)
  var copyBtn = document.getElementById('copy-mail')
  var copyStat = document.getElementById('copy-mail-status')
  copyBtn.addEventListener('click', function () {
    var ok = function () { copyStat.textContent = T.copied; setTimeout(function () { copyStat.textContent = '' }, 2500) }
    var fallback = function () {
      var r = document.createRange(); r.selectNodeContents(document.getElementById('mail-addr'))
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r)
      copyStat.textContent = T.selected
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(EMAIL).then(ok, fallback)
    else fallback()
  })

  // Sources : filtre par catégorie
  var fbtns = document.querySelectorAll('.filters button')
  fbtns.forEach(function (b) {
    b.addEventListener('click', function () {
      fbtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false') })
      srcList.classList.add('open')
      document.querySelectorAll('.sources li').forEach(function (li) {
        li.hidden = b.getAttribute('data-f') !== 'all' && li.getAttribute('data-cat').split(' ').indexOf(b.getAttribute('data-f')) < 0
      })
    })
  })

  // Points cliquables : une bulle à la fois
  var pins = document.querySelectorAll('.pin')
  function closePins(except) {
    pins.forEach(function (p) {
      if (p === except) return
      p.setAttribute('aria-expanded', 'false')
      document.getElementById(p.getAttribute('aria-controls')).hidden = true
    })
  }
  pins.forEach(function (p) {
    p.addEventListener('click', function () {
      var tip = document.getElementById(p.getAttribute('aria-controls'))
      closePins(p)
      tip.hidden = !tip.hidden
      p.setAttribute('aria-expanded', tip.hidden ? 'false' : 'true')
    })
  })
  document.addEventListener('click', function (e) { if (!e.target.closest('.pin-wrap')) closePins() })
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePins() })

  // Schéma : un élément survolé ou activé s'allume et s'explique
  var info = document.getElementById('flow-info')
  var infoDefault = info.textContent
  var nodes = document.querySelectorAll('.node[data-info]')
  nodes.forEach(function (n) {
    var on = function () { nodes.forEach(function (o) { o.classList.toggle('on', o === n) }); info.textContent = n.getAttribute('data-info') }
    n.addEventListener('mouseenter', on)
    n.addEventListener('click', on)
    n.addEventListener('focus', on)
    n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on() } })
  })
  document.querySelector('.flow').addEventListener('mouseleave', function () {
    nodes.forEach(function (o) { o.classList.remove('on') }); info.textContent = infoDefault
  })

  // Visionneuse : un clic sur une capture l'agrandit (flèches, Échap, clic dehors)
  var lb = document.querySelector('.lightbox')
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot img')).filter(function (im) { return im.alt })
  var lbIndex = 0
  var opener = null
  function lbShow(i) {
    lbIndex = (i + shots.length) % shots.length
    var im = shots[lbIndex]
    var lbImg = lb.querySelector('img')
    lbImg.src = im.currentSrc || im.src
    lbImg.alt = im.alt
    lb.querySelector('figcaption').textContent = im.parentNode.querySelector('figcaption').textContent
  }
  shots.forEach(function (im, i) {
    im.tabIndex = 0
    im.setAttribute('role', 'button')
    im.setAttribute('aria-label', T.enlarge + im.alt)
    var open = function () { opener = im; lbShow(i); lb.showModal(); lb.querySelector('.lb-close').focus() }
    im.addEventListener('click', open)
    im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open() } })
  })
  lb.querySelector('.lb-prev').addEventListener('click', function () { lbShow(lbIndex - 1) })
  lb.querySelector('.lb-next').addEventListener('click', function () { lbShow(lbIndex + 1) })
  lb.querySelector('.lb-close').addEventListener('click', function () { lb.close() })
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close() })
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') lbShow(lbIndex - 1)
    if (e.key === 'ArrowRight') lbShow(lbIndex + 1)
  })
  lb.addEventListener('close', function () { if (opener) opener.focus() })

  // Onglets : flèches, Début, Fin
  var tablist = document.querySelector('[data-tabs]')
  var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'))
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab
      t.setAttribute('aria-selected', on ? 'true' : 'false')
      t.tabIndex = on ? 0 : -1
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on
    })
    if (focus) tab.focus()
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab) })
    tab.addEventListener('keydown', function (e) {
      var j = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key]
      if (j === undefined) return
      e.preventDefault()
      select(tabs[(j + tabs.length) % tabs.length], true)
    })
  })

  // Formulaire : ouvre la messagerie (mailto:), avec secours webmail et copie
  var form = document.getElementById('contact-form')
  var copyText = ''
  var status = document.getElementById('cf-copy-status')
  document.getElementById('cf-copy').addEventListener('click', function () {
    function done(ok) { status.textContent = ok ? T.msgCopied + EMAIL + '.' : T.copyFail }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(copyText).then(function () { done(true) }, function () { done(false) })
    else done(false)
  })
  form.addEventListener('submit', function (event) {
    event.preventDefault()
    var message = form.elements.message
    var empty = message.value.trim() === ''
    message.setAttribute('aria-invalid', empty ? 'true' : 'false')
    document.getElementById('cf-error').textContent = empty ? T.empty : ''
    if (empty) return message.focus()
    var name = form.elements.name.value.trim()
    var subject = '[Paladon] Message'
    var body = message.value.trim() + (name ? '\n\n' + name : '')
    var enc = encodeURIComponent
    document.getElementById('cf-gmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + enc(EMAIL) + '&su=' + enc(subject) + '&body=' + enc(body)
    document.getElementById('cf-outlook').href = 'https://outlook.live.com/mail/0/deeplink/compose?to=' + enc(EMAIL) + '&subject=' + enc(subject) + '&body=' + enc(body)
    copyText = T.to + EMAIL + '\n' + T.subject + subject + '\n\n' + body
    status.textContent = ''
    document.getElementById('cf-fallback').hidden = false
    window.location.href = 'mailto:' + EMAIL + '?subject=' + enc(subject) + '&body=' + enc(body)
  })
})()
