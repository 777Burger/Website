const modal=document.querySelector('dialog')
const content=document.querySelector('#content')
let english=false
const t=(ar,en)=>english?en:ar
const labels=document.querySelectorAll('[data-en]')
labels.forEach(el=>el.dataset.ar=el.textContent)
document.querySelector('#language').onclick=function(){
  english=!english
  document.documentElement.lang=t('ar','en')
  document.documentElement.dir=t('rtl','ltr')
  this.textContent=t('English','العربية')
  labels.forEach(el=>el.textContent=t(el.dataset.ar,el.dataset.en))
}
document.querySelector('#close').onclick=()=>modal.close()
document.querySelectorAll('[data-open]').forEach(button=>button.onclick=()=>{
  document.querySelector('#heading').textContent=button.textContent
  const branches = [
    [t('فرع المصيف','Al Masif'), 'https://maps.app.goo.gl/LyFWMbzSEehWBvFL7?g_st=ic'],
    [t('فرع الملقا','Al Malqa'), 'https://maps.app.goo.gl/KkEeYR5ckvhTBJ4L8?g_st=ic']
  ]
  const social = [
    [t('تيك توك','TikTok'), 'https://www.tiktok.com/@777burger?_r=1&_t=ZS-9CN2d8BPMXs'],
    [t('إنستغرام','Instagram'), 'https://www.instagram.com/777burger?bqrl=YmxrNDdrMDd0YmVu'],
    [t('سناب شات','Snapchat'), 'https://snapchat.com/t/kmScMacV']
  ]
  const panel = button.dataset.open
  content.replaceChildren()
  if (panel === 'support') {
    content.append(t('للاستفسارات والملاحظات، راسلنا عبر إنستغرام.','For questions and feedback, message us on Instagram.'))
  }
  if (panel === 'branches') content.append(t('اختر فرعًا لفتح خرائط Google','Select a branch to open Google Maps'))
  const links = {branches, social, support:[social[1]]}
  for (const [label, url] of links[panel]) {
    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.rel = 'noopener'
    link.textContent = label + ' ↗'
    content.append(link)
  }
  modal.showModal()
})
