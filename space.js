(()=>{
const T=window.THREE,room=$('finished'),board=$('sample')
let r
try{r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}catch{}
let yaw=0,pitch=-.13,manual=false,drag=null,last=0,dirty=true,clock=1
const pan=(x,y)=>{
 yaw=x;pitch=Math.min(.86,Math.max(-.95,y));dirty=true
 if(!r){room.style.backgroundPosition=(50+yaw*12)+'% '+(50+pitch*42)+'%'}
}
room.onpointerdown=e=>{stop();manual=true;drag=[e.clientX,e.clientY,yaw,pitch];room.setPointerCapture(e.pointerId)}
room.onpointermove=e=>{if(drag)pan(drag[2]+(e.clientX-drag[0])*.0042,drag[3]+(e.clientY-drag[1])*.0042)}
room.onlostpointercapture=()=>drag=null
window.addEventListener('keydown',e=>{if(!panOpen)return;manual=true;pan(yaw+({ArrowRight:-.2,ArrowLeft:.2}[e.key]||0),pitch+({ArrowUp:.15,ArrowDown:-.15}[e.key]||0))})
if(!r){
 $('dragHint').textContent=tr('Drag sideways to look around.')
 board.style.cssText='background:linear-gradient(100deg,#07181844,#07181800),url(stone.webp) center/cover'
 const seams=document.createElement('div')
 seams.style.cssText='position:absolute;inset:-50%;transform:rotate(31deg)'
 board.append(seams)
 window.drawSpace=()=>{let c=shades[currentShade];seams.style.background='linear-gradient(90deg,'+c+' 10px,transparent 10px),linear-gradient('+c+' 10px,transparent 10px)';seams.style.backgroundSize='42vw 42vw';board.style.backgroundColor=$('tile').value;board.style.backgroundBlendMode='multiply'}
 $('tile').onchange=window.drawSpace;window.drawSpace();return
}
r.setPixelRatio(Math.min(devicePixelRatio,1.6))
r.domElement.style.position='absolute'
const loader=new T.TextureLoader()
const load=name=>{const texture=loader.load(window.sources?.[name]||name+'.webp',()=>dirty=true);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture}
const world=new T.Scene(),lens=new T.PerspectiveCamera(71,1,.02,90)
const sphere=new T.Mesh(new T.SphereGeometry(24,96,54),new T.MeshBasicMaterial({map:load('panorama'),side:T.BackSide}))
sphere.scale.x=-1;sphere.rotation.y=-Math.PI/2;world.add(sphere)
const sample=new T.Scene(),cam=new T.PerspectiveCamera(44,1,.01,90)
const tex=load('stone'),stone=new T.MeshStandardMaterial({map:tex,roughness:.58,bumpMap:tex,bumpScale:.005})
let customTex=null;function reloadTile(){customTex?.dispose();customTex=window.tileImage?new T.CanvasTexture(window.tileImage):null;if(customTex)customTex.colorSpace=T.SRGBColorSpace;dirty=true}window.reloadTile=reloadTile;reloadTile()
const epoxy=new T.MeshStandardMaterial({roughness:.32}),base=new T.MeshStandardMaterial({color:0x1c1914})
const cube=new T.BoxGeometry()
function box(mat,x,y,z,w,h,d){const o=new T.Mesh(cube,mat);o.position.set(x,y,z);o.scale.set(w,h,d);sample.add(o);return o}
box(base,0,-.12,0,32,.16,32)
for(let x=-5;x<5;x++)for(let z=-5;z<5;z++){
 const tile=box(stone,(x+.5)*1.6,-.04,(z+.5)*1.6,1.57,.08,1.57)
 tile.rotation.y=(x+z)*Math.PI/2
}
for(let j=-5;j<=5;j++){
 box(epoxy,0,-.011,j*1.6,16,.015,.03)
 if(j!==0)box(epoxy,j*1.6,-.01,0,.03,.016,16)
}
const joint=box(epoxy,0,-.009,0,.03,.016,1)
sample.add(new T.HemisphereLight(0xfff0d9,0x8f7b6b,1.31))
const sun=new T.DirectionalLight(0xffe4bf,2.11);sun.position.set(3,5,-2);sample.add(sun)
const float=box(new T.MeshStandardMaterial({color:0x211e1b}),0,.043,0,1.39,.072,.31)
const steel=box(new T.MeshStandardMaterial({color:0xaea89c,roughness:.4}),0,.091,0,1.39,.02,.31)
const hand=new T.Mesh(new T.PlaneGeometry(1.48,1.48),new T.MeshBasicMaterial({map:load('glove'),transparent:true,alphaTest:.02}))
sample.add(hand)
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=256
const ctx=shadowCanvas.getContext('2d')
ctx.filter='blur(16px)';ctx.fillStyle='#20160c';ctx.fillRect(26,54,204,148)
const shadow=new T.Mesh(new T.PlaneGeometry(1.88,.69),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,opacity:.58,depthWrite:false}));shadow.rotation.x=-Math.PI/2;sample.add(shadow)
function size(){
 const aspect=room.clientWidth/Math.max(1,room.clientHeight)
 r.setSize(room.clientWidth,room.clientHeight,false)
 for(const c of [cam,lens]){c.aspect=aspect;c.updateProjectionMatrix()}
 dirty=true
}
size();new ResizeObserver(size).observe(room);window.addEventListener('resize',size)
const change=()=>{
 dirty=true
 if(scene===2||scene===3)(scene===2?board:room).append(r.domElement)
 if(scene!==3)manual=false
}
window.sceneChanged=change;change()
$('tile').onchange=()=>dirty=true
window.drawSpace=()=>dirty=true
function frame(now){
 requestAnimationFrame(frame)
 if(!inView||scene<2||document.hidden||$('drawer').open||now-last<31)return
 if(!dirty&&(scene===3||reduced))return
 clock+=Math.min(60,now-last)*.001;last=now;dirty=false
 const narrow=room.clientWidth<=940&&room.clientWidth<=room.clientHeight
 if(scene===3){
 if(!manual){yaw=(narrow?-.61:-.68)+travel*1.67;pitch=-.05-.12*Math.sin(travel*Math.PI)}
 lens.rotation.order='YXZ';lens.rotation.y=yaw;lens.rotation.x=pitch
 lens.fov=(narrow?96:83)-travel*10;lens.updateProjectionMatrix()
 r.render(world,lens)
 }else{
 const usePhoto=$('tile').value==='personal'&&window.tileImage;stone.color.set(usePhoto?'#ffffff':$('tile').value);stone.map=usePhoto?customTex:tex;epoxy.color.set(shades[currentShade])
 const slide=reduced?travel:(1-Math.cos(clock*.71))*.5
 const z=.97-slide*1.85
 joint.scale.z=8-z;joint.position.z=(8+z)/2
 const yaw=.52+travel*.42
 const focus=new T.Vector3(0,0,z*.68+.33)
 const arm=narrow?Math.max(3.85,2.04/cam.aspect):2.35
 cam.position.set(arm*Math.sin(yaw),(narrow?2.12:1.59)+travel*.54,focus.z+arm*Math.cos(yaw))
 cam.lookAt(focus)
 const w=room.clientWidth,h=room.clientHeight
 const aim=Math.max(.22,Math.min(.41,parseFloat($('room').style.getPropertyValue('--fade'))/h-.085))
 cam.setViewOffset(w,h,narrow?0:-w*.195,narrow?h*(.5-aim):-.042*h,w,h)
 for(const tool of [float,steel,shadow]){
 tool.rotation.order='YXZ';tool.rotation.y=yaw-.04;tool.position.z=z
 }
 shadow.position.set(-.022,.005,z+.028)
 hand.quaternion.copy(cam.quaternion)
 hand.position.set(0,.042,z).addScaledVector(new T.Vector3(0,1,0).applyQuaternion(cam.quaternion),.48)
 hand.position.addScaledVector(new T.Vector3(0,0,1).applyQuaternion(cam.quaternion),.235)
 r.render(sample,cam)
 }
}
requestAnimationFrame(frame)
})()
