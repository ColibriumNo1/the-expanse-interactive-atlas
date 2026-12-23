const $=s=>document.querySelector(s)
const sky=$('#sky'), lines=$('#lines'), input=$('input[type=search]'), article=$('article')
const items=world.items, find=id=>items.find(i=>i.id===id)
let mode=world.book?'solar':'network'
function add(parent,tag,text){
 const node=document.createElement(tag)
 node.textContent=text
 parent.append(node)
 return node
}
let selected, camera, frame, moved=false
const markers=items.filter(i=>i.x!=null).map(i=>{
 const button=add(sky,'button',i.name)
 const system=i.type==='Система', station=i.type==='Станция'
 button.className='node '+(system?'':station?'station':'ship')
 button.style.setProperty('--c',system?'#66e6fa':station?'#ffc379':'#bc9aff')
 if(i.id==='sun'||i.type.includes('планета')||i.type==='Планета'||i.type==='Астероид')button.className='node body '+i.id
 if(i.type==="Спутник")button.className="node body "+i.id
 if(i.type==="Поселение")button.className="node station"
 if(i.type==="Пространство")button.className="node zone"
 if(i.id==="gate")button.className="node gate"
 if(system)button.className="node system "+i.id
 if(i.id==="central"||i.id==="ark"||i.id==="roci")button.classList.add(i.id)
 if(i.missing)button.className="node missing"
 button.setAttribute("aria-label",i.name)
 if(i.id==="roci"&&i.at==="ark")button.classList.add("returning")
 if(i.color)planetStyle(button,i)
 if(i.lost)button.className='node lost'
 button.style.setProperty('--c',({sun:'#ffbc54',mars:'#ff7858',earth:'#3ec3ff',ceres:'#aca8a0'})[i.id]||button.style.getPropertyValue('--c'))
 button.onclick=e=>{if(!e.detail||!moved) select(i)}
 return {i,button}
})
markers.sort((a,b)=>Number(!!b.i.color)-Number(!!a.i.color))
let seed=59
const random=()=> (seed=seed*16807%2147483647)/2147483647
const stars=Array.from({length:370},()=>[random(),random(),random()])
let baseScale=1
const drawer=$('aside')
function expand(open){
 drawer.classList.toggle('open',open)
 $('#handle').textContent=open?'⌄ Вернуться к карте':'⌃ Открыть панель'
 $('#handle').setAttribute('aria-expanded',String(open))
}
$('#handle').onclick=()=>expand(!drawer.classList.contains('open'))
input.onfocus=()=>expand(true)
const tabs=['Все','Герои','Объекты','Корабли'].map((name,index)=>{
 const button=add($('#tabs'),'button',name)
 button.onclick=()=>{
  $('#scope').selectedIndex=index
  $('#scope').onchange()
  expand(true)
  drawer.scrollTop=0
 }
 return button
})
function draw(){
 const {x,y,k}=camera,w=sky.clientWidth,h=sky.clientHeight
 $("#scale").value=Math.round(k/baseScale*100)+"%"
 const cx=w/2-x*k,cy=h/2-y*k
 let svg=stars.map(([a,b,r])=>'<circle fill="#c7eaff" opacity=".45" cx="'+a*w+'" cy="'+b*h+'" r="'+r+'"/>').join('')
 if(mode==="network")svg+=networkLayer(cx,cy,k)
 else svg+=solarLayer(cx,cy,k)
 const labels=[]
 for(const {i,button} of markers){
  const minor=mode==="solar"&&!i.color&&i.id!=="sun"&&i.id!=="gate"&&i!==selected
  button.hidden=(minor&&k<(i.localOrbit ? 1.15 : .42))||(!$("#fleet").checked&&i.type==="Корабль")||(i.map||"network")!==mode||i.lost&&!$("#lost").checked
  if(button.hidden)continue

  button.style.setProperty("--ring",Math.min(124,Math.max(32,k*72))+"px")
  if(i.color)button.style.setProperty("--size",Math.max(14,Math.min(96,(17+Math.sqrt(i.diameter)/10)*Math.pow(k,.55)))+"px")
  const u=cx+i.x*k,v=cy+(i.id==="hub"?-119:i.y)*k
  const radius=i.name.length*3.9+6
  const overlaps=(minor&&k<.8)||labels.some(l=>Math.abs(l.x-u)<l.r+radius&&Math.abs(l.y-v)<(mode==="network"?Math.min(44,65*k):45))
  button.classList.toggle("compact",overlaps||!$("#names").checked)
  if(!overlaps)labels.push({x:u,y:v,r:radius})
  button.style.left=u+'px'
  button.style.top=v+'px'
  button.classList.toggle('active',selected===i)

 }
 lines.innerHTML=svg
}
function home(){
 $("#legend").textContent=mode==="network"?"◯ Врата · ● Система · ◇ Станция":"● Небесное тело · ⊕ Станция"
 $("#legend").textContent+=" · ▲ Корабль"+(items.some(i=>i.lost)?" · × Уничтожен":"")
 sky.classList.toggle("network",mode==="network")
 $("footer").textContent=mode==="network"?"Схема · Положение и размеры условны"+(find("free")?" · ⇢ Курс на "+find(find("roci").at).name.replace("Медина","Медину"):""):"Схема · Положение и размеры условны"
 $("#network").hidden=!find("hub")
 if(find("hub"))$("#network").textContent="Сеть Колец"
 for(const id of ["solar","network"])$("#"+id).classList.toggle("active",mode===id)
 $("#lost").parentElement.hidden=!items.some(i=>i.lost&&i.map===mode)
 cancelAnimationFrame(frame)
 camera={x:0,y:0,k:baseScale=Math.max(.18,Math.min((sky.clientWidth-(mode==="network"?88:96))/(mode==="network"?900:1010),(sky.clientHeight-195)/(mode==="network"?700:730),2))}
 draw()
}
function screenCard(i,host=article){
 const panel=add(host,'details','')
 panel.className='screen'
 add(panel,'summary','В сериале')
 const cast=i.screen
 if(cast.photo){
  const img=add(panel,'img','')
  img.loading='lazy'
  img.alt=i.name+' · '+cast.actor
  img.src=cast.photo
 }
 add(panel,'strong',cast.actor)
 add(panel,'small',i.id==='pa'?'Мичо в сериале. Часть книжной роли передана другим героям.':'Экранная версия · The Expanse')
 const source=add(panel,'a',cast.credit||'TVmaze')
 source.href=cast.url||'https://www.tvmaze.com/shows/1825/the-expanse/cast'
 source.target='_blank'
 source.rel='noopener noreferrer'
 if(!world.book)panel.open=true
}
function select(i,focus=true){
 selected=i.x==null?find(i.at):i
 if(focus){
  expand(true)
  drawer.scrollTop=0
  $("#layers").open=false
  if(selected.type==="Корабль")$("#fleet").checked=true
 }
 const destination=selected.map||"network"
 if(destination!==mode){mode=destination;home()}
 article.replaceChildren()
 add(article,"em",i.lost?"Уничтожен · "+i.type:i.missing?"Пропала · "+i.type:i.role||i.type)
 add(article,'h2',i.name)
 add(article,'a','Читать статью →').href=entryLink(i)
 if(i.color)planetStyle(add(article,'div',''),i)
 if(i.type==="Корабль"||i.id==="ark"){
  const link=add(article,"a","")
  link.href=shipImage(i)
  link.target="_blank";link.rel="noopener"
  const image=add(link,"img","")
  image.src=link.href;image.alt=i.name+" · увеличить иллюстрацию";image.className="shipArt"
  add(article,"small","Художественная реконструкция · Без единого масштаба")
 }
 if(i.id==="gate"||i.type==="Система"){
  const art=add(article,"img","")
  art.id="ringArt";art.src="ring.svg";art.alt="Кольцо · условный вид"
 }
 if(world.book&&i.type==="Корабль"&&!i.lost&&!i.missing)add(article,"small","Метка на схеме условна")
 if(i.type==="Персонаж")add(article,"small",(i.last?"Последнее известное место или корабль · ":"Место · ")+selected.name)
 add(article,"p",i.text)
 if(i.more)add(article,"p",i.more)
 add(article,'small',i.source||'Восстание Персеполиса · '+(i.chapter?'Глава '+i.chapter:'Пролог'))
 if(i.detail){
  add(article,"h3",i.detail.title)
  for(const paragraph of i.detail.paragraphs)add(article,"p",paragraph)
 }
 if(i.screen)screenCard(i)
 if(i.id==="sol")add(article,"button","Открыть систему →").onclick=()=>$("#solar").click()
 if(i.id==="gate")add(article,"button","Перейти в сеть →").onclick=()=>$("#network").click()
 for(const j of items.filter(j=>j.id===i.at||j.at===i.id||j.parent===i.id||j.id===i.parent)){
  const link=add(article,'button','↗ '+j.name)
  link.style.marginTop='10px'
  link.onclick=()=>select(j)
 }
 if(!focus){draw();return}
 if(i.id==="hub"){input.value="";catalog();home();return}
 input.value=''
 catalog()
 $('aside').scrollTop=0
 cancelAnimationFrame(frame)
 const start=performance.now(), from=camera, to={x:selected.x,y:selected.y,k:Math.max(camera.k,selected.localOrbit||selected.orbit ? 2.4 : 1.15)}
 if(selected.localOrbit||selected.orbit){camera=to;draw();return}
 function step(t){
  const p=1-Math.pow(1-Math.min(1,Math.max(0,t-start)/380),3)
  camera={}
  for(const key of ['x','y','k'])camera[key]=from[key]+(to[key]-from[key])*p
  draw()
  if(p<1)frame=requestAnimationFrame(step)
 }
 frame=requestAnimationFrame(step)
}
function shipImage(i){return "ships/"+(i.id==="ark"?i.name:i.id)+".svg"}
function catalog(){
 const list=$('#list'),q=input.value.trim().toLowerCase()
 list.replaceChildren()
 article.hidden=!!q
 const section=$("#scope").selectedIndex
 tabs.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===section)))
 const matches=items.filter(i=>(!i.lost||$("#lost").checked)&&(section===3?i.type==="Корабль"||i.id==="ark":!section||(section===1)===(i.type==="Персонаж"))&&[i.name,i.type,i.role,i.text,i.more,i.detail?.title,...(i.detail?.paragraphs||[]),i.screen?.actor,find(i.at)?.name].join(' ').toLowerCase().includes(q)).sort((a,b)=>Number(b.name.toLowerCase().includes(q))-Number(a.name.toLowerCase().includes(q)))
 for(const i of matches){
  const b=add(list,'button',i.name)
  if(section===3){
   const img=document.createElement("img")
   img.src=shipImage(i);img.alt="";img.className="shipArt";b.prepend(img)
  }
  if(i.role){
   b.className='profile'
   const badge=document.createElement('span')
   badge.textContent=i.name.split(' ').map(s=>s[0]).join('')
   b.prepend(badge)
   add(b,'small',i.role+' · '+find(i.at).name)
  }else add(b,'small',i.lost?'Уничтожен':i.type)
  b.onclick=()=>select(i)
 }
 if(!list.childElementCount)add(list,'p','Ничего не найдено')
}
input.oninput=catalog
input.onkeydown=e=>{if(e.key==='Enter')$('#list button')?.click()}
function zoom(f,x=0,y=0,dx=0,dy=0){
 cancelAnimationFrame(frame)
 const old=camera.k,k=Math.min(6,Math.max(.25,old*f))
 camera.x+=x/old-(x+dx)/k
 camera.y+=y/old-(y+dy)/k
 camera.k=k
 draw()
}
sky.addEventListener('wheel',e=>{
 e.preventDefault()
 const rect=sky.getBoundingClientRect()
 zoom(Math.exp(-e.deltaY*.0015),e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2)
},{passive:false})
const touches=new Map()
function gesture(){
 const [a,b=a]=touches.values(),r=sky.getBoundingClientRect()
 return {x:(a.clientX+b.clientX-r.left-r.right)/2,y:(a.clientY+b.clientY-r.top-r.bottom)/2,d:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
}
sky.onpointerdown=e=>{
 touches.set(e.pointerId,e)
 moved=touches.size>1
 e.target.setPointerCapture(e.pointerId)
}
sky.onpointermove=e=>{
 if(!touches.has(e.pointerId))return
 const a=gesture()
 if(!moved){
  const prev=touches.get(e.pointerId)
  if(Math.hypot(prev.clientX-e.clientX,prev.clientY-e.clientY)<4)return
 }
 moved=true
 touches.set(e.pointerId,e)
 const b=gesture()
 zoom(b.d/a.d,a.x,a.y,b.x-a.x,b.y-a.y)
}
sky.onpointerup=sky.onpointercancel=e=>touches.delete(e.pointerId)
$('#plus').onclick=()=>zoom(1.35)
$('#minus').onclick=()=>zoom(1/1.35)
$('#reset').onclick=home
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('#full').hidden=true
window.onresize=home
function switchView(id){
 expand(false)
 drawer.scrollTop=0
 $("#scope").selectedIndex=0
 mode=id
 input.value=""
 home()
 select(find(mode==="solar"?"sun":"hub"),false)
 catalog()
}
$("#solar").onclick=()=>switchView("solar")
$("#network").onclick=()=>switchView("network")
$("#scope").onchange=()=>{
 input.value=""
 catalog()
 article.hidden=true
}
$("#fleet").onchange=$("#names").onchange=draw
$("#lost").onchange=()=>{
 if(selected.lost)switchView(mode)
 draw()
 catalog()
}
$("#note").textContent=world.book?(world.book===1?"Исходная обстановка. Без событий первой книги.":"До пролога · Данные по конец книги "+(world.book-1)+". Места персонажей могут измениться."):"Книга 7 · Прочитаны пролог и главы 1–"+world.progress.chapter
switchView(mode)
if(location.hash==="#solar")switchView("solar")
else if(location.hash)route()
