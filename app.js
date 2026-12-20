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
  const panels={
    branches:t('ابحث عن Burger777 في خرائط Google.','Search Google Maps for Burger777.')+
      '<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=Burger777">'+t('فتح الخرائط ↗','Open Maps ↗')+'</a>',
    support:t('رقم خدمة العملاء غير متاح في النسخة التجريبية.','Customer care contact details are unavailable in this beta.'),
    social:t('سنضيف روابط حساباتنا بعد التحقق منها.','Social links will appear here once verified.'),
    order:t('تجربة فقط. لن يُرسل الطلب للمطعم.','Demo only. No order will be sent.')+
      '<form><label>'+t('البرجر','Burger')+'<select><option>'+t('سفنز','Sevens')+'</option><option>'+t('ماكسي تشيكن','Maxi Chicken')+'</option><option>'+t('سبايسي بيف XL','Spicy Beef XL')+'</option></select></label><label>'+t('الكمية','Quantity')+'<input type="number" required min="1" max="99" value="1"></label><button class="primary">'+t('مراجعة الطلب','Review order')+'</button></form><p role="status"></p>'
  }
  content.innerHTML=panels[button.dataset.open]
  const form=content.querySelector('form')
  if(form){
    const summary=content.querySelector('p')
    form.oninput=()=>summary.textContent=''
    form.onsubmit=e=>{
      e.preventDefault()
      summary.textContent=form.elements[0].value+' × '+form.elements[1].value+t(' — لم يُرسل الطلب',' — Order not sent')
    }
  }
  modal.showModal()
})
