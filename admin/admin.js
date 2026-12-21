'use strict'
if (window.top !== window.self) {
  document.body.replaceChildren()
  throw Error('Frames disabled')
}
const $ = id => document.getElementById(id)
const repo = '/repos/777Burger/Website'
const path = repo + '/contents/site.json'
const names = {
  menu:'قائمة الطعام',phone:'جوال حفلات الشواء',masif:'فرع المصيف',malqa:'فرع الملقا',
  apple:'App Store',google:'Google Play',hunger:'هنقرستيشن',ninja:'نينجا',
  jahez:'جاهز (اختياري)',toyou:'تويو (اختياري)',instagram:'إنستغرام',tiktok:'تيك توك',snapchat:'سناب شات'
}
let token, sha, data, slot
function notify(text) {
  const login = !$('login').hidden
  $('status').textContent = login ? '' : text
  $('feedback').textContent = login ? text : ''
  if(login && text) $('feedback').scrollIntoView({block:'nearest'})
}
$('token').oninput = () => notify('')
async function request(route, body) {
  const res = await fetch('https://api.github.com'+route, {
    method:body?'PUT':'GET', cache:'no-store', redirect:'error',credentials:'omit',
    headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},
    body:body && JSON.stringify(body)
  })
  if (res.status===403) {
    const {message=''}=await res.json().catch(()=>({}))
    if(res.headers.get('x-ratelimit-remaining')==='0'||/rate limit|abuse detection/i.test(message)){
      throw Error('بلغت حد طلبات GitHub مؤقتًا. انتظر ثم أعد المحاولة دون تحديث الصفحة.')
    }
    if(body) {
      $('retry').hidden=false
      throw Error('رفض GitHub النشر (403). التعديلات ما زالت في هذه الصفحة. راجع صلاحية الكتابة أعلاه قبل إعادة المحاولة.')
    }
  }
  if(res.status===401){
    if(body) $('retry').hidden=false
    throw Error('رمز GitHub غير صالح أو منتهي الصلاحية. أدخل رمزًا صالحًا.')
  }
  if (res.status===409) throw Error('تغيّر المحتوى على GitHub. سجّل الدخول مجددًا لمراجعة النسخة الأحدث.')
  if (!res.ok) throw Error('تعذّر الوصول إلى GitHub ('+res.status+'). تحقق من الرمز وصلاحية Contents للمستودع Website.')
  return res.json()
}
function report(error) {
  notify(error instanceof TypeError ? 'تعذر الاتصال بـ GitHub. تحقق من الاتصال وأعد المحاولة.' : error.message)
}
function render() {
  $('slides').replaceChildren()
  data.slides.forEach((src,i)=>{
    const img = new Image()
    img.src = src==='storefront.webp'?'../storefront.webp':src
    img.alt = 'معاينة '+(i+1)
    $('slides').append(img)
    function button(text,handler){
      const btn=document.createElement('button')
      btn.type='button'
      btn.textContent=text
      btn.onclick=handler
      $('slides').append(btn)
    }
    button('تغيير الصورة',()=>choose(i))
    if(i) button('اجعلها الأولى',()=>{ data.slides.unshift(...data.slides.splice(i,1)); render() })
    if(data.slides.length>1) button('إزالة',()=>{data.slides.splice(i,1);render()})
  })
  $('add').hidden=data.slides.length>=5
}
function choose(i){
  slot=i
  $('file').value=''
  $('file').click()
}
$('add').onclick=()=>choose(data.slides.length)
$('restore').onclick=()=>{ data.slides=['storefront.webp']; render() }
$('file').onchange=async()=>{
  const file=$('file').files[0]
  if(!file) return
  const target=slot
  const session=data
  $('editor').inert=true
  notify('جارٍ تجهيز الصورة…')
  try{
    const img=await createImageBitmap(file)
    const canvas=document.createElement('canvas')
    const ratio=Math.min(1,1200/img.width,1600/img.height)
    canvas.width=Math.max(1,Math.round(img.width*ratio))
    canvas.height=Math.max(1,Math.round(img.height*ratio))
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
    img.close()
    let src
    for(const quality of [.88,.75,.60,.45]){
      src=canvas.toDataURL('image/webp',quality)
      if(src.length<180000) break
      src=canvas.toDataURL('image/jpeg',quality)
      if(src.length<180000) break
    }
    if(!src.startsWith('data:image/') || src.length>=180000) throw Error()
    if(session!==data) return
    data.slides[target]=src
    render()
    notify('تم تجهيز المعاينة. اضغط حفظ ونشر لتحديث الموقع.')
  }catch{notify('تعذر تجهيز الصورة. جرّب صورة أصغر بصيغة JPG أو PNG.')}
  finally{$('editor').inert=false}
}
$('login').onsubmit=async e=>{
  e.preventDefault()
  token=$('token').value.trim()
  $('token').value=''
  if(!token.startsWith('github_pat_')){
    const numeric = /^[0-9٠-٩]{6}$/.test(token)
    token=null
    notify(numeric ? 'لا يمكن الدخول برقم من ست خانات. افتح «كيف أنشئ الرمز؟» ثم الصق رمز الوصول الطويل من GitHub.' : 'أدخل رمز وصول GitHub كاملًا بدءًا من github_pat_')
    return
  }
  $('login').inert=true
  notify('جارٍ التحقق…')
  try{

    const user=await request('/user')
    const info=await request(repo)
    if(user.login.toLowerCase()!=='777burger'||!info.permissions?.push) throw Error('الدخول مخصص لحساب 777Burger المخوّل بالنشر.')
    const file=await request(path+'?ref=main')
    sha=file.sha
    data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(file.content),c=>c.charCodeAt(0))))
    $('seconds').value=data.seconds
    $('fields').replaceChildren()
    for(const [key,name] of Object.entries(names)){
      const label=document.createElement('label')
      label.textContent=name
      const input=document.createElement('input')
      input.name=key
      input.type=key==='phone'?'tel':'url'
      input.pattern=key==='phone'?'05[0-9]{8}':'https://.+'
      input.dir='ltr'
      input.required=!['jahez','toyou'].includes(key)
      input.value=data.links[key]
      label.append(input)
      $('fields').append(label)
    }
    render()
    $('login').hidden=true
    $('editor').hidden=false
    notify('')
  }catch(error){token=null;report(error)}
  finally{$('login').inert=false}
}
$('editor').addEventListener('invalid',e=>{if($('fields').contains(e.target)) $('fields').parentElement.open=true},true)
$('editor').onsubmit=async e=>{
  e.preventDefault()
  data.seconds=Number($('seconds').value)
  data.links=Object.fromEntries(new FormData($('editor')))
  const bytes=new TextEncoder().encode(JSON.stringify(data,null,2))
  if(bytes.length>990000) return notify('الحجم كبير. احذف صورة أو اختصر الروابط.')
  const replacement=$('replacement').value.trim()
  if(replacement && !replacement.startsWith('github_pat_')) return notify('أدخل رمز GitHub كاملًا.')
  if(!confirm('نشر الصور والروابط الآن على موقع Burger777 العام؟')) return
  $('editor').inert=true
  notify('جارٍ حفظ التغييرات…')
  try{
    if(replacement){
      const previous=token
      token=replacement
      $('replacement').value=''
      try {
        const user=await request('/user')
        if(user.login.toLowerCase()!=='777burger') throw Error('استخدم رمز حساب 777Burger.')
      } catch(error) {
        token=previous
        throw error
      }
    }
    const content=btoa(Array.from(bytes,b=>String.fromCharCode(b)).join(''))
    const result=await request(path,{message:'Update Burger777 public content',branch:'main',sha,content})
    $('retry').hidden=true
    sha=result.content.sha
    notify('تم الحفظ في GitHub. قد يستغرق ظهور التحديث على الموقع بضع دقائق.')
  }catch(error){report(error)}
  finally{
    $('editor').inert=false
    $('status').scrollIntoView({block:'nearest'})
  }
}
function logout(){
  token=sha=data=null
  $('retry').hidden=true
  $('login').reset()
  $('editor').reset()
  $('fields').replaceChildren()
  $('slides').replaceChildren()
  $('editor').hidden=true
  $('login').hidden=false
  notify('')
}
$('logout').onclick=logout
window.addEventListener('pagehide',logout)
