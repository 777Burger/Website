const language = document.querySelector('#language')
const labels = document.querySelectorAll('[data-en]')
labels.forEach(label => label.dataset.ar = label.textContent)
const languages = document.querySelector('#languages')
const picker = language.parentElement
function setOpen(open) {
  languages.hidden = !open
  language.setAttribute('aria-expanded', String(open))
}
language.onclick = () => setOpen(languages.hidden)
for (const choice of languages.children) {
  choice.onclick = () => {
    const root = document.documentElement
    root.lang = choice.lang
    root.dir = choice.dir
    labels.forEach(label => label.textContent = label.dataset[root.lang])
    for (const button of languages.children) {
      button.setAttribute('aria-pressed', String(button === choice))
    }
    setOpen(false)
    language.focus()
  }
}
document.addEventListener('click', event => {
  if (!picker.contains(event.target)) setOpen(false)
})
picker.addEventListener('focusout', event => {
  if (event.relatedTarget && !picker.contains(event.relatedTarget)) setOpen(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !languages.hidden) {
    setOpen(false)
    language.focus()
  }
})

async function loadContent() {
  const response = await fetch('site.json', {cache:'no-cache'})
  if (!response.ok) return
  const {links,slides,seconds,crops=[]} = await response.json()
  for (const element of document.querySelectorAll('[data-link]')) {
    const key = element.dataset.link
    const value = links[key]
    if (key === 'phone' && /^05\d{8}$/.test(value)) {
      element.href = 'tel:+966' + value.slice(1)
      element.querySelector('bdi').textContent = value
    } else if (/^https:\/\//i.test(value)) {
      if (element.tagName === 'A') element.href = value
      else {
        const link = document.createElement('a')
        link.href = value
        link.append(...element.childNodes)
        element.replaceWith(link)
      }
    }
  }
  const photo = document.querySelector('.frame img')
  let index = 0
  function showSlide() {
    photo.onload = () => applyCrop(photo,crops[index])
    photo.src = slides[index]
    if (slides[index] !== 'storefront.webp') photo.alt = 'Burger777'
  }
  showSlide()
  if (slides.length < 2) return
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
  const control = photo.parentElement
  control.setAttribute('role','button')
  control.tabIndex = 0
  function update() {
    control.setAttribute('aria-label', paused ? 'تشغيل / Play' : 'إيقاف مؤقت / Pause')
  }
  update()
  control.onclick = () => { paused = !paused; update() }
  control.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!event.repeat) control.click()
    }
  }
  setInterval(() => {
    if (!paused && !document.hidden) {
      index = (index + 1) % slides.length
      showSlide()
    }
  }, Math.max(3,seconds)*1000)
}
loadContent().catch(() => console.warn('Using default restaurant content'))
