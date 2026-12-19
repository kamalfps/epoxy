(()=>{
const tile=$('tile'), surface=$('surface'), names=['A','B']
const choices={A:'Sandstone',B:'Graphite'}
let preferred='A',picId=0
surface.innerHTML=tile.innerHTML
const stone=new Image()
stone.onload=render
if(location.protocol!=='file:')stone.src='stone.webp'
if(location.protocol==='file:'){
 const loader=document.createElement('script')
 loader.src='textures.js';loader.onload=()=>stone.src=window.sources.stone
 document.head.append(loader)
}
function paint(id){
 const canvas=$('board'+id),ctx=canvas.getContext('2d'),color=shades[choices[id]]
 const custom=surface.value==='personal'&&window.tileImage,im=custom||stone
 ctx.fillStyle=color;ctx.fillRect(0,0,800,860)
 for(let row=-1;row<2;row++)for(let col=-1;col<2;col++){
 ctx.save()
 ctx.translate(400+col*475,430+row*475)
 ctx.rotate((row*2+col)*Math.PI/2)
 ctx.fillStyle=custom?'white':surface.value
 ctx.shadowColor='#24160588';ctx.shadowOffsetX=2;ctx.shadowOffsetY=4;ctx.shadowBlur=6
 ctx.beginPath();ctx.roundRect(-230,-230,460,460,4);ctx.fill();ctx.clip();ctx.shadowColor='transparent'
 if(custom||im.naturalWidth){
 ctx.globalCompositeOperation=custom?'source-over':'multiply'
 ctx.drawImage(im,-230,-230,460,460)
 ctx.globalCompositeOperation='source-over'
 }
 ctx.strokeStyle='#ffffff99';ctx.lineWidth=4;ctx.strokeRect(-230,-230,460,460)
 ctx.restore()
 }
 const g=ctx.createLinearGradient(0,0,800,740)
 g.addColorStop(0,'#51391f33');g.addColorStop(.32,'#15120809');g.addColorStop(.34,'#fff4cc10');g.addColorStop(1,'#f6d9b911')
 ctx.fillStyle=g;ctx.fillRect(0,0,800,860)
 $('chip'+id).textContent=id+'  /  '+tr(choices[id])
 canvas.setAttribute('aria-label',tr(choices[id])+' · '+surface.selectedOptions[0].text)
}
let photoText='Use a straight-on photo of one tile. It stays on this device.'
function setPhotoNote(s){photoText=s;$('photoNote').textContent=tr(s)}
window.translateBoard=()=>{
 for(const el of [tile,surface]){const opt=el.querySelector('[value="personal"]');if(opt)opt.text=tr('My tile photo')}
 setPhotoNote(photoText)
 render()
}
function render(){
 for(const id of names){
 paint(id)
 $('use'+id).textContent=id+' · '+tr(choices[id])
 $('use'+id).setAttribute('aria-pressed',id===preferred)
 for(const b of $('list'+id).children)b.setAttribute('aria-pressed',b.value===choices[id])
 }
}
function sync(id){
 preferred=id
 tile.value=surface.value
 $('swatches').querySelector('[title="'+choices[id]+'"]').click()
 render()
}
for(const id of names){
 const line=document.createElement('div'),caption=document.createElement('b')
 caption.textContent=id;line.append(caption)
 const list=document.createElement('div');list.id='list'+id
 for(const [name,value] of Object.entries(shades)){
 const b=document.createElement('button')
 b.style.background=value;b.value=name;b.title=name;b.ariaLabel=id+' · '+name
 b.onclick=()=>{choices[id]=name;sync(id)}
 list.append(b)
 }
 line.append(list);$('options').append(line)
 $('use'+id).onclick=()=>sync(id)
}
$('swatches').addEventListener('click',()=>{
 surface.value=tile.value;choices[preferred]=currentShade;render()
})
surface.onchange=()=>sync(preferred)
tile.addEventListener('change',()=>{surface.value=tile.value;render()})
for(const id of ['ask','see'])$(id).addEventListener('click',()=>sync(preferred))
let source,committed,draft,drag
const frame=$('frame'),zoom=$('zoom')
function drawCrop(canvas,c){
 const size=Math.min(source.width,source.height)/c.z
 c.x=Math.max(size/2,Math.min(source.width-size/2,c.x))
 c.y=Math.max(size/2,Math.min(source.height-size/2,c.y))
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.drawImage(source,c.x-size/2,c.y-size/2,size,size,0,0,canvas.width,canvas.height)
}
function redraw(){
 zoom.value=draft.z;$('factor').textContent=Number(draft.z.toFixed(2))+'×'
 drawCrop(frame,draft)
}
function center(){return {x:source.width/2,y:source.height/2,z:1}}
$('adjust').onclick=()=>{draft={...committed};redraw();$('crop').showModal()}
$('resetCrop').onclick=()=>{draft=center();redraw()}
$('cancelCrop').onclick=()=>$('crop').close()
$('applyCrop').onclick=()=>{
 committed={...draft}
 drawCrop(window.tileImage,committed)
 surface.value='personal';tile.value='personal'
 window.reloadTile?.();sync(preferred);$('crop').close()
 document.querySelector('.bench').scrollIntoView({block:'start',behavior:'instant'})
}
zoom.oninput=()=>{draft.z=+zoom.value;redraw()}
frame.onpointerdown=e=>{
 frame.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
frame.onlostpointercapture=()=>drag=null
frame.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const scale=Math.min(source.width,source.height)/draft.z/frame.clientWidth
 draft.x-=(e.clientX-drag.x)*scale;draft.y-=(e.clientY-drag.y)*scale
 drag.x=e.clientX;drag.y=e.clientY;redraw()
}
frame.onkeydown=e=>{
 const d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
 if(!d)return
 e.preventDefault();e.stopPropagation()
 const step=Math.min(source.width,source.height)/draft.z/30
 draft.x+=d[0]*step;draft.y+=d[1]*step;redraw()
}
for(const input of [$('homeFile'),$('file')]){
 input.addEventListener('click',()=>stop())
 input.onchange=()=>{const f=input.files[0];input.value='';loadPhoto(f)}
}
const studio=$('matches')
studio.ondragover=e=>{e.preventDefault();studio.classList.add('over')}
studio.ondragleave=()=>studio.classList.remove('over')
studio.ondrop=e=>{e.preventDefault();studio.classList.remove('over');loadPhoto(e.dataTransfer.files[0])}
document.addEventListener('paste',e=>{
 if(document.querySelector('dialog[open]')||e.target.matches('input,textarea'))return
 const f=e.clipboardData?.files[0]
 if(f?.type.startsWith('image/')){e.preventDefault();loadPhoto(f)}
})
async function loadPhoto(file){
 if(!file)return
 stop()
 const task=++picId
 const url=URL.createObjectURL(file)
 try{
 const img=new Image();img.src=url;await img.decode()
 if(task!==picId)return
 const scale=Math.min(1,2600/Math.max(img.naturalWidth,img.naturalHeight))
 const next=document.createElement('canvas')
 next.width=Math.max(1,Math.round(img.naturalWidth*scale));next.height=Math.max(1,Math.round(img.naturalHeight*scale))
 next.getContext('2d').drawImage(img,0,0,next.width,next.height)
 source=next;committed=center()
 const canvas=document.createElement('canvas');canvas.width=canvas.height=900
 drawCrop(canvas,committed)
 window.tileImage=canvas
 for(const select of [surface,tile]){
 if(!select.querySelector('[value="personal"]'))select.add(new Option(tr('My tile photo'),'personal'))
 select.value='personal'
 }
 $('manage').hidden=false
 setPhotoNote('Photo stays on your device. Attach it separately in WhatsApp if needed.')
 window.reloadTile?.();sync(preferred)
 }catch{setPhotoNote('Unable to read that photo. Try a JPEG, PNG or WebP.')}
 finally{if(task===picId){$('manage').hidden= !source;$(surface.value==='personal'?'adjust':'file').focus({preventScroll:true});document.querySelector('.bench').scrollIntoView({block:'start',behavior:'instant'})}URL.revokeObjectURL(url)}
}
$('remove').onclick=()=>{
 picId++
 for(const select of [surface,tile])select.querySelector('[value="personal"]')?.remove()
 source=null;frame.width=640;window.tileImage=null;window.reloadTile?.();$('manage').hidden=true
 setPhotoNote('Use a straight-on photo of one tile. It stays on this device.')
 sync(preferred)
}
$('download').onclick=()=>{
 const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1130
 const c=canvas.getContext('2d')
 c.fillStyle='#102f35';c.fillRect(0,0,1600,1130)
 c.fillStyle='#f5f0df';c.font='bold 36px Man, Local, sans-serif';c.fillText('SEAMLINE',46,65)
 c.font='30px Man, Local, sans-serif';c.fillText(surface.selectedOptions[0].text,860,65)
 names.forEach((id,i)=>{
 c.drawImage($('board'+id),800*i,104)
 c.fillText(id+'   /   '+tr(choices[id])+(preferred===id?'   ·   '+tr('Selected'):''),46+i*800,1032)
 })
 c.font='24px Man, Local, sans-serif';c.fillText(tr('Colour preview only. Confirm with a physical sample.')+'         +91 95121 81565',46,1090,1500)
 const a=document.createElement('a');a.download='Seamline-'+choices.A+'-'+choices.B+'.png'
 a.href=canvas.toDataURL();a.click()
}
render()
})()
new IntersectionObserver(([e])=>{ $('quick').classList.toggle('inStudio',e.isIntersecting) },{rootMargin:"0px 0px 0px 0px"}).observe($('matches'))

for(const btn of document.querySelectorAll('.prints button')){
 btn.onclick=()=>{
  $('fullPhoto').src=btn.querySelector('img').src
  $('fullPhoto').alt=$('caption').textContent=btn.querySelector('span').textContent
  $('light').showModal();setMagnification(false)
 }
}
$('exitLight').onclick=$('tryColours').onclick=()=>$('light').close()

function setMagnification(on,event){
 const view=$('photoView'),photo=$('fullPhoto'),control=$('inspectPhoto')
 const r=photo.getBoundingClientRect()
 const px=event&&r.width?(event.clientX-r.left)/r.width:.5
 const py=event&&r.height?(event.clientY-r.top)/r.height:.5
 view.classList.toggle('magnified',on)
 control.textContent=tr(on?'Zoom out':'Zoom in')
 control.setAttribute('aria-pressed',on)
 view.scrollLeft=on?px*view.scrollWidth-view.clientWidth/2:0
 view.scrollTop=on?py*view.scrollHeight-view.clientHeight/2:0
}
$('inspectPhoto').onclick=()=>setMagnification(!$('photoView').classList.contains('magnified'))
$('fullPhoto').onclick=e=>setMagnification(!$('photoView').classList.contains('magnified'),e)
$('photoView').onkeydown=e=>{if(e.key.startsWith('Arrow'))e.stopPropagation()}
new IntersectionObserver(([entry])=>{
 $('quick').classList.toggle('overGallery',entry.isIntersecting)
}).observe($('gallery'))
