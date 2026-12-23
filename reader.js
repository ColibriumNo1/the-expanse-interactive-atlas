const reader=document.querySelector("#reader")
const entryLink=i=>'#entry/'+i.id
function route(){
 const i=location.hash==='#entry/index'?{id:'index',name:'Энциклопедия'}:find(location.hash.split('/')[1])
 reader.hidden=!i
 $('main').hidden=!!i
 document.title=i?i.name+' · Атлас':'Пространство · Атлас'
 if(!i){if(location.hash==="#solar")switchView("solar");else home();return}
 reader.replaceChildren()
 const bar=add(reader,'div','')
 bar.className='readerBar'
 add(bar,'a','← На карту').href=mode==='solar'?'#solar':'#map'
 add(bar,'a','Все статьи').href='#entry/index'
 const page=add(reader,'div','')
 page.className='paper'
 if(i.id==='index'){
  add(page,'h2','Энциклопедия')
  const query=add(page,'input','')
  query.placeholder='Найти статью'
  const results=add(page,'div','')
  query.oninput=()=>{
   results.replaceChildren()
   for(const j of [...items].sort((a,b)=>a.name.localeCompare(b.name,'ru'))){
    if(j.name.toLowerCase().includes(query.value.toLowerCase()))add(results,'a',j.name+' · '+j.type).href=entryLink(j)
   }
  }
  query.oninput()
 }else{
  add(page,'em',i.role||i.type)
  add(page,'h2',i.name)
  const side=add(page,'div','')
  side.className='facts'
  if(i.color)planetStyle(add(side,'div',''),i)
  if(i.type==='Корабль'||i.id==='ark')add(side,'img','').src=shipImage(i)
  if(i.id==='gate'||i.type==='Система')add(side,'img','').src='ring.svg'
  add(side,'small',period.selectedOptions[0].textContent)
  add(side,'strong',i.lost?'Уничтожен':i.missing?'Местоположение неизвестно':i.type)
  if(i.at||i.parent)add(side,'p',(i.id==='roci'&&i.at?'Курс · ':i.last?'Последнее известное место · ':i.role?'Место · ':'Связь · ')+find(i.parent||i.at).name)
  if(i.color){
   for(const fact of ['Средний диаметр · '+i.diameter.toLocaleString('ru')+' км','Орбита · '+i.au.toLocaleString('ru')+' а. е.','Год · '+i.days.toLocaleString('ru')+' земных суток'])add(side,'p',fact)
   add(side,'a','NASA · Справка о планете ↗').href='https://science.nasa.gov/'+i.id+'/'
  }
  add(side,'button','Показать на карте').onclick=()=>{
   history.replaceState(null,'','#map');route()
   $('#lost').checked=true
   select(i);expand(false)
  }
  add(page,'p',i.text)
  if(i.more)add(page,'p',i.more)
  add(page,'h3',i.detail.title)
  for(const p of i.detail.paragraphs)add(page,'p',p)
  add(page,'small',i.source||'Восстание Персеполиса · '+(i.chapter?'Глава '+i.chapter:'Пролог'))
  if(i.history?.length){
   add(page,'h3','История и роль в событиях')
   for(const event of i.history){
    const block=add(page,'section','')
    block.className='chronicle'
    add(block,'small',event.source)
    add(block,'p',event.text)
   }
  }
  if(i.screen)screenCard(i,page)
  const refs=items.filter(j=>j!==i&&[i.at,i.parent].includes(j.id)||j!==i&&(j.at===i.id||j.parent===i.id||i.at&&i.at===j.at))
  const related=refs.length?refs:items.filter(j=>j!==i&&(j.type===i.type||i.map&&i.map===j.map)).slice(0,6)
  if(related.length)add(page,'h3',refs.length?'Связанные статьи':'Ещё в атласе')
  for(const j of related)add(page,'a',j.name+' ↗').href=entryLink(j)
 }
 reader.scrollTop=0
}
window.addEventListener('hashchange',route)



