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
  const control = photo.parentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = still.matches
  let index = 0
  let cover
  const duration = Math.max(3,seconds)*1000

  function isPoster(src) {
    return src.length === 164579 && src.startsWith('xA//E1bj5gj9aB0pRzX5LD/AIKX6r/0T',64000)
  }
  const repeat = slides.length === 1 && isPoster(slides[0]) && !still.matches

  function showSlide() {
    cover?.remove()
    cover = null
    const src = slides[index]
    photo.onload = () => {
      applyCrop(photo,crops[index])
      // Identify this flattened poster by content, even after reordering slides.
      photo.style.visibility = 'visible'
      if (still.matches || !isPoster(src)) return
      photo.alt = 'People who يحبون to eat, always come هنا — Burger777'
      cover = document.createElement('div')
      cover.setAttribute('aria-hidden','true')
      cover.style.cssText = photo.style.cssText
      cover.style.position = 'absolute'
      cover.style.pointerEvents = 'none'
      control.append(cover)
      // Row edges in the original 1448px artwork. Keep the logo uncovered.
      const edges = [255,398,563,696,831,992]
      const colors = ['#55534d','#53524d','#53514c','#52514c','#51504b']
      const step = Math.min(680,duration*.14)
      colors.forEach((color,i)=>{
        const strip = document.createElement('div')
        Object.assign(strip.style,{
          position:'absolute',left:0,right:0,background:color,
          top:100*edges[i]/1448+'%',bottom:100*(1448-edges[i+1])/1448+'%'
        })
        cover.append(strip)
        // A shared timeline keeps the full poster visible for five seconds.
        const fadeTime = step*.8
        const cycle = step*(colors.length-1) + fadeTime + 5000
        const fade = strip.animate([
          {opacity:1,offset:0},
          {opacity:1,offset:step*i/cycle,easing:'ease-in-out'},
          {opacity:0,offset:(step*i+fadeTime)/cycle},
          {opacity:0,offset:1}
        ],{duration:cycle,iterations:repeat ? Infinity : 1,fill:'both'})
        if(paused || document.hidden) fade.pause()
      })
    }
    photo.style.visibility = "hidden"
    photo.alt = src==='storefront.webp' ? 'واجهة برجر 777 | Burger777' : 'Burger777'
    photo.src = src
  }
  showSlide()
  if (slides.length < 2 && !repeat) return
  control.setAttribute('role','button')
  control.tabIndex = 0
  function update() {
    control.setAttribute('aria-label', paused ? 'تشغيل / Play' : 'إيقاف مؤقت / Pause')
  }
  update()
  function syncAnimation(){
    for(const fade of cover?.getAnimations({subtree:true}) ?? []){
      if(fade.playState !== 'finished') paused || document.hidden ? fade.pause() : fade.play()
    }
  }
  document.addEventListener('visibilitychange',syncAnimation)
  control.onclick = () => { paused = !paused; syncAnimation(); update() }
  control.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!event.repeat) control.click()
    }
  }
  if (repeat) return
  setInterval(() => {
    if (!paused && !document.hidden) {
      index = (index + 1) % slides.length
      showSlide()
    }
  }, duration)
}
loadContent().catch(() => console.warn('Using default restaurant content'))
