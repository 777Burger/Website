// A local unlock only. GitHub remains the authority for every publish.
const deviceLogin = (() => {
  const field = id => document.getElementById(id)
  const storageKey = 'burger777.website.unlock.v1'
  const encode = text => new TextEncoder().encode(text)
  let mode
  function saved(){
    try { return localStorage.getItem(storageKey) } catch { return null }
  }
  function display(next){
    mode=next
    const exists=!!saved()
    const setup=next==='setup', once=next==='once'
    field('login').reset()
    field('feedback').textContent=''
    field('loginTitle').textContent=setup?'إعداد الدخول على هذا الجهاز':once?'دخول مؤقت برمز GitHub':'تسجيل الدخول'
    field('localHelp').hidden=!setup
    field('credentials').hidden=once
    field('username').disabled=field('password').disabled=once
    field('repeatLabel').hidden=field('repeat').disabled=!setup
    field('password').autocomplete=setup?'new-password':'current-password'
    field('password').placeholder=setup?'٦ خانات على الأقل، ويمكن أن تكون كلها أرقامًا':''
    field('githubFields').hidden=field('token').disabled=next==='unlock'
    field('enter').textContent=setup?'تفعيل الدخول على هذا الجهاز':'دخول'
    field('once').hidden=once
    field('setup').hidden=setup
    field('setup').textContent=exists?'تغيير بيانات الدخول بالرمز':'إعداد الدخول على هذا الجهاز'
    field('unlock').hidden=!exists || next==='unlock'
    field('forget').hidden=!exists
  }
  function start(){display(saved()?'unlock':'setup')}
  for(const id of ['setup','once','unlock']) field(id).onclick=()=>display(id)
  field('forget').onclick=()=>{
    if(!confirm('حذف الرمز المشفر من هذا المتصفح؟ ستحتاج إلى رمز GitHub مجددًا. لن تتغير ملفات الموقع.')) return
    localStorage.removeItem(storageKey)
    start()
  }
  async function key(salt){
    const secret=encode(JSON.stringify([field('username').value.trim(),field('password').value]))
    const base=await crypto.subtle.importKey('raw',secret,'PBKDF2',false,['deriveKey'])
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  }
  async function read(next){
    if(next!=='once' && !field('username').value.trim()) throw Error('أدخل اسم المستخدم.')
    if(next==='unlock'){
      try{
        const {salt,iv,box}=JSON.parse(saved())
        const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(iv)},
          await key(new Uint8Array(salt)),new Uint8Array(box))
        return new TextDecoder().decode(plain)
      }catch{throw Error('تعذّر فتح الدخول المحفوظ. تحقق من الاسم وكلمة المرور أو أعد الإعداد برمز GitHub.')}
    }
    if(next==='setup'){
      if(field('password').value.trim().length<6) throw Error('اختر كلمة مرور من ٦ خانات على الأقل، ويمكن أن تكون كلها أرقامًا.')
      if(field('password').value!==field('repeat').value) throw Error('كلمتا المرور غير متطابقتين.')
    }
    const value=field('token').value.trim()
    if(!value.startsWith('github_pat_')) throw Error('أدخل رمز الوصول الكامل من GitHub الذي يبدأ بـ github_pat_')
    if(next==='setup' && value===field('password').value) throw Error('اختر كلمة مرور مختلفة عن الرمز.')
    return value
  }
  async function save(value){
    const salt=crypto.getRandomValues(new Uint8Array(16))
    const iv=crypto.getRandomValues(new Uint8Array(12))
    const box=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(salt),encode(value))
    try{
      localStorage.setItem(storageKey,JSON.stringify({salt:[...salt],iv:[...iv],box:[...new Uint8Array(box)]}))
    }catch{throw Error('تعذر الحفظ في المتصفح. استخدم الدخول المؤقت أو فعّل تخزين بيانات الموقع.')}
  }
  start()
  return {start,read,save,get mode(){return mode}}
})()
