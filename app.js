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
