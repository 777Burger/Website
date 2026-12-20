const language = document.querySelector('#language')
const labels = document.querySelectorAll('[data-en]')
labels.forEach(label => label.dataset.ar = label.textContent)
language.onclick = () => {
  const root = document.documentElement
  const english = root.lang === 'ar'
  root.lang = english ? 'en' : 'ar'
  root.dir = english ? 'ltr' : 'rtl'
  language.textContent = english ? 'العربية' : 'English'
  labels.forEach(label => label.textContent = label.dataset[root.lang])
}

const slides = document.querySelectorAll('section img')
const caption = document.querySelector('b')
const pause = document.querySelector('#pause')
let stopped = matchMedia('(prefers-reduced-motion: reduce)').matches
function updateControl(){
  pause.textContent = stopped ? '▶' : 'Ⅱ'
  pause.setAttribute('aria-label', stopped ? 'تشغيل / Play' : 'إيقاف مؤقت / Pause')
}
pause.onclick = () => {
  stopped = !stopped
  updateControl()
}
updateControl()
setInterval(() => {
  if (stopped || document.hidden) return
  const next = slides[0].hidden ? slides[0] : slides[1]
  if (!next.naturalWidth) return
  slides.forEach(slide => slide.hidden = slide !== next)
  ;[caption.dataset.ar, caption.dataset.en] = next.alt.split(' | ')
  caption.textContent = caption.dataset[document.documentElement.lang]
}, 4000)
