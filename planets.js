const globes=new Map()
function globe(i){
 if(globes.has(i.id))return globes.get(i.id)
 const canvas=document.createElement('canvas'),s=240
 canvas.width=canvas.height=s
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(s,s)
 const c=i.color.slice(1).match(/../g).map(v=>parseInt(v,16))
 let seed=341
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const grid=Array.from({length:65536},rand)
 function noise(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v
  const p=(j,k)=>grid[((v+k)&255)*256+((u+j)&255)]
  return (p(0,0)*(1-a)+p(1,0)*a)*(1-b)+(p(0,1)*(1-a)+p(1,1)*a)*b
 }
 for(let y=0;y<s;y++)for(let x=0;x<s;x++){
  const u=x/120-1,v=y/120-1,z=Math.sqrt(1-u*u-v*v)
  if(!z)continue
  const lon=Math.atan2(u,z),lat=Math.asin(v)
  const n=noise(lon*4,lat*4)*.5+noise(lon*10,lat*10)*.28+noise(lon*25,lat*25)*.15+noise(lon*75,lat*75)*.07
  const line=lat*60+n*4
  let base=c,shade=.66+n*.65
  if(i.id==='earth'){
   base=n>.53?[94,139,92]:[29,106,187]
   const cloud=Math.min(1,Math.max(0,(noise(lon*9,lat*21+n*6)-.58)*2.5))
   base=base.map(m=>m+(245-m)*cloud)
   if(Math.abs(lat)>1.15+n*.16)base=[245,252,255]
  }else if(i.au>4){
   const bands=Math.sin(line*.36)*.17+Math.sin(line)*.06+Math.cos(line*3)*.035
   shade=1+(bands+n*.15)*(i.id==='jupiter'?1:.45)
   if(i.id==='jupiter'&&Math.hypot((u+.3)*5,(v-.33)*11)<1)base=[198,105,73]
  }else shade+=rand()*.1
  const light=.09+1.05*Math.pow(Math.max(0,z*.67-u*.66-v*.35),.65)
  const offset=(y*s+x)*4
  for(let j=0;j<3;j++)img.data[offset+j]=base[j]*shade*light+Math.pow(1-z,3)*c[j]*.55
  img.data[offset+3]=255
 }
 ctx.putImageData(img,0,0)
 const url=canvas.toDataURL()
 globes.set(i.id,url)
 return url
}
function planetStyle(el,i){
 el.style.setProperty('--globe','url('+globe(i)+')')
 el.style.setProperty('--tint',i.color)
 el.classList.add('planet',i.id)
}
function solarLayer(cx,cy,k){
 let svg=`<g transform="translate(${cx} ${cy}) scale(${k} ${k*.71})">`
 for(const i of items.filter(i=>i.orbit))svg+='<circle r="'+i.orbit+'" stroke="'+(i===selected?i.color:'#2b4a63')+'" stroke-width="'+.85/k+'" fill="none"/>'
 for(const i of items.filter(i=>i.localOrbit&&(!i.lost||$("#lost").checked))){
  const parent=find(i.parent)
  const bright=selected===i||selected===parent
  if(k<1.15&&selected!==i)continue
  svg+='<circle cx="'+parent.x+'" cy="'+parent.y/.71+'" r="'+i.localOrbit+'" stroke="'+(bright?'#5595aa':'#39576c')+'" stroke-dasharray="'+3/k+' '+4/k+'" stroke-width="'+1/k+'" fill="none"/>'
 }
 for(let n=0;n<550;n++){
  const a=n*2.39996,r=246+16*Math.sin(n*147)+7*Math.cos(n*16)
  svg+='<circle cx="'+r*Math.cos(a)+'" cy="'+r*Math.sin(a)+'" r="'+(.6+n%3*.38)+'" fill="#b5c2d2" opacity=".38"/>'
 }
 return svg+'</g>'
}

