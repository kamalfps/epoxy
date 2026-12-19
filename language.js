(()=>{
const selectors=[...document.querySelectorAll('.language select')]
const updates=[]
const walk=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT)
while(walk.nextNode()){
 const node=walk.currentNode
 if(node.parentElement.closest('script,style,.language,#photoNote,#shade,#draft,#copy,#steps,#tour'))continue
 const original=node.data,key=original.trim()
 if(translations[key])updates.push(()=>node.data=original.replace(key,tr(key)))
}
for(const attr of ['alt','aria-label','placeholder']){
 for(const el of document.querySelectorAll('['+attr+']')){
 const original=el.getAttribute(attr)
 if(translations[original])updates.push(()=>el.setAttribute(attr,tr(original)))
 }
}
function apply(code){
 locale=['gu','hi'].includes(code)?code:'en'
 document.documentElement.lang=locale
 selectors.forEach(el=>{
 el.value=locale
 el.previousElementSibling.textContent={gu:'ગુ',hi:'हि',en:'EN'}[locale]
 })
 updates.forEach(fn=>fn())
 $('shade').textContent=tr(currentShade)
 for(const b of document.querySelectorAll('#swatches button,#options button')){
 b.ariaLabel=(b.closest('#swatches')?'':b.parentElement.id.slice(-1)+' · ')+tr(b.title)
 }
 $('steps').querySelectorAll('button').forEach((b,i)=>b.ariaLabel=tr(names[i]))
 document.querySelector('.chat').href='https://wa.me/919512181565?text='+encodeURIComponent(tr('Hello SEAMLINE, I would like a quote for tile grouting in Surat.'))
 window.translateBoard()
 fitPhone();calculate();window.drawSpace?.()
 try{localStorage.setItem('seamlineLanguage',locale)}catch{}
}
selectors.forEach(el=>el.onchange=()=>apply(el.value))
let initial='en'
try{initial=localStorage.getItem('seamlineLanguage')||initial}catch{}
apply(initial)
})()
