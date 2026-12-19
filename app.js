const $=id=>document.getElementById(id)
const visuals=[...document.querySelectorAll('.visual')],articles=[...document.querySelectorAll('article')],sections=[...document.querySelectorAll('#drawer section')]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let scene=0,travel=0,playing=false,panOpen=false,anim=0,loaded=false,chosen=false
const compact=matchMedia('(max-width:940px), (max-height:520px) and (orientation:landscape)')
function fitPhone(){
 const room=$('room')
 const storyTop=$('story').getBoundingClientRect().top-room.getBoundingClientRect().top
 room.style.setProperty('--fade',storyTop+'px')
 room.style.setProperty('--media',(storyTop+70)+'px')
 const small=compact.matches
 $('tour').lastChild.textContent=tr(playing?'Pause tour':small?'Play tour':'Watch the process')
 for(const [i,el] of [...$('steps').children].entries())el.lastChild.textContent=tr(small?['Craft','Process','Colours','360° room'][i]:names[i])
}
const names=['The craft','Application','Colour studio','360° room']
function load3d(){
 if(loaded)return
 loaded=true
 const scripts=['three.js','space.js']
 if(location.protocol==='file:'&&!window.sources)scripts.splice(1,0,'textures.js')
 for(const src of scripts){
 const s=document.createElement('script');s.async=false;s.src=src;document.body.append(s)
 }
}
function paint(){
 const im=visuals[scene].querySelector('img')
 if(im&&!reduced){im.style.transformOrigin=scene===0?'64% 72%':'68% 62%';im.style.transform='scale('+(1+travel*.12)+')'}
 $('steps').children[scene].style.setProperty('--fill',travel*100+'%')
 window.drawSpace?.()
}
function show(i){
 scene=i;travel=0;document.body.dataset.scene=i
 visuals.forEach((el,j)=>{
 el.classList.toggle('active',j===i)
 articles[j].hidden=j!==i
 $('steps').children[j].setAttribute('aria-pressed',i===j)
 })
 if(i>=2)load3d()
 window.sceneChanged?.()
 paint()
}
function stop(){
 cancelAnimationFrame(anim);playing=false;$('pause').hidden=true
 $('tour').lastChild.textContent=tr(compact.matches?'Play tour':'Watch the process')
}
function move(i){stop();if(compact.matches && scrollY>2)scrollTo(0,0);show(i)}
function play(){
 if(compact.matches&&scrollY>2)scrollTo(0,0)
 if(playing){stop();return}
 stop();playing=true;$('pause').hidden=false;$('tour').lastChild.textContent=tr('Pause tour')
 load3d()
 const start=performance.now()
 function loop(now){
 const sec=Math.max(0,now-start)/1000,intervals=[0,3.5,9.5,17,25]
 const idx=intervals.findIndex(s=>s>sec)-1
 if(idx<0){stop();return}
 if(idx!==scene)show(idx)
 travel=(sec-intervals[idx])/(intervals[idx+1]-intervals[idx])
 paint();anim=requestAnimationFrame(loop)
 }
 anim=requestAnimationFrame(loop)
}
for(const [i,title] of names.entries()){
 const b=document.createElement('button')
 b.innerHTML='<span class="chapterIcon"></span><span class="chapterName">'+title+'</span>'
 b.ariaLabel=title;b.onclick=()=>move(i)
 $('steps').append(b)
}
$('tour').onclick=play;$('pause').onclick=stop
$('next').onclick=()=>move((scene+1)%4)
$('prev').onclick=()=>move((scene+3)%4)
$('scroll').onclick=()=>$('compare').scrollIntoView({behavior:reduced?'auto':'smooth'})
document.querySelector('[data-step]').onclick=()=>move(2)
function explore(v){
 stop();panOpen=v
 if(v)window.scrollTo(0,0)
 document.body.classList.toggle('explore',v);$('exit').hidden=!v;window.drawSpace?.()
}
$('immersive').onclick=()=>explore(true);$('exit').onclick=()=>explore(false)
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&panOpen)explore(false)
 if(document.querySelector('dialog[open]')||panOpen||scrollY>innerHeight*.4||e.target.matches('select,input'))return
 if(e.key==='ArrowRight')$('next').click()
 if(e.key==='ArrowLeft')$('prev').click()
})
let inView=true
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(!inView)stop();else window.drawSpace?.()}).observe($('room'))
window.addEventListener('scroll',()=>{
 if(scrollY>innerHeight*.25){if(playing)stop();if($('nav').classList.contains('open'))closeMenu()}
 if(!playing&&scene<2&&inView){travel=Math.min(.95,scrollY/innerHeight);paint()}
},{passive:true})
let x0,y0
$('scenes').addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true})
$('scenes').addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0
 if(scene!==3&&Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.6)move((scene+(dx>0?3:1))%4)
},{passive:true})
function closeMenu(){$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}
function route(){
 const page=sections.find(s=>s.id===location.hash.slice(1))
 closeMenu()
 if(page){
 stop();sections.forEach(s=>s.hidden=s!==page)
 if(!$('drawer').open)$('drawer').showModal()
 $('drawer').scrollTop=0
 }else if($('drawer').open)$('drawer').close()
 if(location.hash==='#studio'){window.scrollTo(0,0);move(2)}
 if(location.hash==='#room')move(0)
}
$('drawer').onclose=()=>{if(['#request','#brands'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search)}
$('drawer').onclick=e=>{if(e.clientX<$('drawer').getBoundingClientRect().left)$('drawer').close()}
$('close').onclick=()=>$('drawer').close()
for(const a of document.querySelectorAll('a[href="#studio"],a[href="#room"]')){
 a.onclick=e=>{e.preventDefault();closeMenu();move(a.hash==='#studio'?2:0);window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});history.replaceState(null,'',location.pathname+location.search)}
}
$('restore').onclick=()=>{$('job').selectedIndex=2;calculate();location.hash='request'}
$('slider').oninput=()=> $('reveal').style.setProperty('--cut',$('slider').value+'%')
$('calc').addEventListener('focusin',e=>{
 if(e.target.matches('input,select'))setTimeout(()=>{if(document.activeElement===e.target)e.target.scrollIntoView({block:'nearest'})},300)
})
let currentShade='Sandstone'
const shades={Sandstone:'#c69e6d',Ivory:'#fff8e5',Silver:'#aaa9a8',Graphite:'#393c40',Mocha:'#79533c'}
for(const [name,color] of Object.entries(shades)){
 const b=document.createElement('button')
 b.style.background=color;b.ariaLabel=b.title=name;b.setAttribute('aria-pressed',name==='Sandstone')
 b.onclick=()=>{for(const el of $('swatches').children)el.setAttribute('aria-pressed',el===b);currentShade=name;$('shade').textContent=tr(name);chosen=true;calculate();window.drawSpace?.()}
 $('swatches').append(b)
}
show(0)
const fitObserver=new ResizeObserver(fitPhone)
for(const el of [$('story'),$('room'),document.querySelector('footer')])fitObserver.observe(el)
compact.addEventListener('change',()=>{fitPhone();closeMenu()})
fitPhone()
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})
$('menu').onclick=()=>{stop();$('menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))}
$('nav').onclick=()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}
window.onhashchange=route
for(const [brand,product] of brands){
 const title=brand+' · '+product
 $('product').add(new Option(title,title))
 const b=document.createElement('button')
 b.textContent=brand==='MYK LATICRETE'?'MYK '+product:brand
 b.title=title;b.value=title
 b.onclick=()=>{$('product').value=title;calculate()}
 $('brandList').append(b)
}
$('product').add(new Option('Other brand','custom'))
function calculate(){
 $('otherBox').hidden=$('product').value!=='custom'
 $('other').required=!$('otherBox').hidden
 for(const b of $('brandList').children)b.setAttribute('aria-pressed',b.value===$('product').value)
 $('selection').hidden=!chosen;$('clearFinish').hidden=!chosen
 $('selection').textContent=$('tile').selectedOptions[0].text+' · '+tr(currentShade)+(locale==='en'?' joints':'')
 refreshMessage()
}
$('calc').oninput=calculate
$('tile').addEventListener('change',()=>{chosen=true;calculate();stop()})
$('swatches').addEventListener('click',stop)
function message(){
 const pref=$('product').value==='custom'?$('other').value:$('product').value
 const area=$('locality').value.trim(), job=$('job').selectedOptions[0].text
 if(!area||!$('job').value)return ''
 const msg=[locale==='gu'?'નમસ્તે SEAMLINE, '+area+' માટે ભાવ મોકલશો?\nકામ: '+job:locale==='hi'?'नमस्ते SEAMLINE, '+area+' के लिए कोटेशन भेजें।\nकाम: '+job:'Hello SEAMLINE, please quote for '+job.toLowerCase()+' in '+area+'.']
 if(chosen&&$('tile').value==='personal')msg.push(tr('I used a tile photo in the preview.'))
 if($('space').value)msg.push(tr('Space')+': '+$('space').value)
 if(pref)msg.push(tr('Product')+': '+pref)
 if(chosen)msg.push(tr('Finish preview')+': '+$('selection').textContent)
 if($('area').value)msg.push(tr('Area')+': '+$('area').value+' '+$('unit').value)
 for(const [id,label] of [['len','Tile length'],['wid','Tile width'],['gap','Joint width'],['depth','Joint depth']])if($(id).value)msg.push(tr(label)+': '+$(id).value+(locale==='en'?' mm':locale==='gu'?' મિમી':' मिमी'))
 return msg.join('\n')
}
function refreshMessage(){
 const txt=message()
 $('draft').textContent=txt||tr('Choose work and enter your locality to preview the message.')
 $('copy').hidden=!txt
 $('copy').textContent=tr('Copy message')
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(message());$('copy').textContent=tr('Copied')}
 catch{const r=document.createRange();r.selectNodeContents($('draft'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);$('copy').textContent=tr('Select and copy the text above.')}
}
$('calc').onsubmit=e=>{
 e.preventDefault()
 const text=message()
 if(text)window.open('https://wa.me/919512181565?text='+encodeURIComponent(text),'_blank','noopener')
}
$('calc').addEventListener('invalid',e=>{const details=e.target.closest('details');if(details)details.open=true},true)
route();calculate()
$('clearFinish').onclick=()=>{chosen=false;calculate()}
$('story').querySelector('article:nth-child(3) .primary').addEventListener('click',()=>{chosen=true;calculate()})
function quick(){ $('quick').classList.toggle('visible',scrollY>innerHeight*.72 && scrollY+innerHeight<document.body.scrollHeight-175) }
window.addEventListener('scroll',quick,{passive:true});quick()

// Measure the longest answer outside the flow so the CTA and next section stay put.
for(const group of document.querySelectorAll('.answers')){
 const items=[...group.children]
 const photos=group.closest('#services')?[...document.querySelectorAll('.service-photo img')]:[]
 let active=items.findIndex(d=>d.open), runs=[]
 function settle(){
  runs.forEach(a=>a.cancel());runs=[]
  items.forEach((d,i)=>{d.open=i===active;d.style.overflow=''})
 }
 function size(){
  settle()
  const copy=group.cloneNode(true)
  copy.classList.add('measuring');copy.inert=true;copy.style.minHeight='0'
  group.append(copy)
  const rows=[...copy.children]
  for(const row of rows)row.open=false
  const closed=rows.map(d=>d.getBoundingClientRect().height)
  for(const row of rows)row.open=true
  const extra=Math.max(...rows.map((d,i)=>d.getBoundingClientRect().height-closed[i]))
  copy.remove()
  group.style.minHeight=Math.ceil(closed.reduce((a,b)=>a+b,0)+extra)+'px'
 }
 function select(i){
  const before=items.map(d=>d.getBoundingClientRect().height)
  active=active===i?-1:i
  settle()
  if(active>=0)photos.forEach((img,n)=>{
   img.classList.toggle('current',n===active)
   img.setAttribute('aria-hidden',String(n!==active))
  })
  if(reduced||!group.animate)return
  const after=items.map(d=>d.getBoundingClientRect().height)
  items.forEach((d,n)=>{
   if(Math.abs(before[n]-after[n])<.5)return
   d.style.overflow='hidden'
   const anim=d.animate([{height:before[n]+'px'},{height:after[n]+'px'}],{duration:260,easing:'cubic-bezier(.22,.72,.24,1)'})
   runs.push(anim)
   anim.onfinish=()=>{if(runs.includes(anim)){d.open=n===active;d.style.overflow=''}}
  })
 }
 items.forEach((d,i)=>d.querySelector('summary').addEventListener('click',e=>{e.preventDefault();select(i)}))
 let width=-1
 new ResizeObserver(([entry])=>{
  if(width!==entry.contentRect.width){width=entry.contentRect.width;size()}
 }).observe(group)
 new MutationObserver(size).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 document.fonts.addEventListener('loadingdone',size)
 size()
}
