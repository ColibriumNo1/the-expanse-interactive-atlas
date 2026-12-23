function networkLayer(cx,cy,k){
 const r=224
 let layer=`<defs>
 <radialGradient id="space"><stop stop-color="#071321"/><stop offset=".78" stop-color="#081b2c"/><stop offset=".97" stop-color="#0b2536"/><stop offset="1" stop-color="#124054"/></radialGradient>
 <marker id="arrival" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#ffc16d"/></marker>
 </defs><g transform="translate(${cx} ${cy}) scale(${k})">
 <circle r="${r}" fill="url(#space)" stroke="#59bacc" stroke-dasharray="5 7"/>
 <circle r="167" stroke="#356479" stroke-opacity=".35" fill="none" stroke-dasharray="2 6"/>
 <circle r="230" stroke="#7ab8c7" stroke-opacity=".45" stroke-width="5" stroke-dasharray="1 19" fill="none"/>
 <circle r="218" fill="none" stroke="#44889f" stroke-width="2" stroke-dasharray="1 8" opacity=".55"/>`
 for(const s of items.filter(i=>i.type==='Система')){
  const a=Math.atan2(s.y,s.x),x=r*Math.cos(a),y=r*Math.sin(a)
  const active=selected===s
  layer+=`<path d="M0 0L${s.x} ${s.y}" stroke="${active?'#9cecff':'#40738a'}" stroke-dasharray="4 8" fill="none"/>
  <g transform="translate(${x} ${y}) rotate(${a*180/Math.PI})">
  <ellipse class="halo" rx="10" ry="23" fill="none" stroke="#2fd1ff" stroke-opacity=".16" stroke-width="7"/>
  <ellipse rx="8" ry="21" fill="#04111d" stroke="#75f5ff" stroke-width="3"/>
  </g>`
 }
 if(find('free')&&$("#fleet").checked){
  const target=find('free')
  if(find("roci").at==="ark")layer+=`<path d="M${target.x} ${target.y} Q270 103 198 104 Q100 85 18 112" fill="none" stroke="#ffc16d" stroke-width="2.5" stroke-dasharray="8 6" class="course" marker-end="url(#arrival)"/>`
  else layer+=`<path d="M198 104 Q245 90 270 103 T${target.x-10} ${target.y-10}" fill="none" stroke="#ffc16d" stroke-width="2.5" stroke-dasharray="8 6" class="course" marker-end="url(#arrival)"/>`
 }
 return layer+'</g>'
}




