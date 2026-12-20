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

