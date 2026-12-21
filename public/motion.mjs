// Shared timings keep the direction of navigation legible without delaying input.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const easing='cubic-bezier(.22,.78,.22,1)'

export function enter(el,dx=0,dy=10,delay=0,duration=420){
 if(!el || reduced.matches)return
 el.animate([{opacity:0,translate:dx+'px '+dy+'px'},{opacity:1,translate:'0 0'}],
  {duration,delay,easing,fill:'backwards'})
}

// Move the background independently of the labels, even across a re-render.
export function glide(control,rect){
 if(!control || !rect || reduced.matches)return
 const next=control.getBoundingClientRect()
 if(!next.width || !rect.width || next.x===rect.x)return
 control.animate([
  {transform:'translateX('+(rect.x-next.x)+'px) scaleX('+rect.width/next.width+')'},
  {transform:'none'}
 ],{duration:420,easing,pseudoElement:'::before'})
}

export function carousel(root){
 const cards=Array.from(root.querySelectorAll('.scene'))
 const dots=Array.from(root.querySelectorAll('[data-slide]'))
 const status=root.querySelector('[role="status"]')
 const previous=root.querySelector('#heroPrev')
 const next=root.querySelector('#heroNext')
 let position=0, touch, drag=0
 const wrap=index=>(index+cards.length)%cards.length
 const offset=x=>'translateX('+x+'%)'
 function clear(card){
  card.getAnimations().forEach(effect=>effect.cancel())
  card.style.removeProperty('transform')
  card.style.removeProperty('visibility')
 }
 function show(index,direction){
  const target=wrap(index)
  if(position===target&&!drag)return
  const from=cards[position], to=cards[target]
  const dir=direction??Math.sign(target-position)
  // Sample the current position to reverse without snapping on a fast tap.
  const start=from.getBoundingClientRect(), edge=root.getBoundingClientRect()
  const x=edge.width?100*(start.left-edge.left)/edge.width:0
  const neighbor=cards.find(card=>card!==from&&getComputedStyle(card).visibility==='visible')
  const back=neighbor===to
  const startX=back&&x?x-Math.sign(x)*100:x+dir*100
  const distance=position===target?Math.abs(x):Math.abs(startX)
  const settings={duration:Math.min(610,240+distance*3.7),easing:drag?'ease-out':'cubic-bezier(.32,.04,.18,1)'}
  if(from.contains(document.activeElement)&&from!==to)dots[target].focus({preventScroll:true})
  for(const [i,card] of cards.entries()){
   clear(card)
   card.inert=i!==target
   card.classList.toggle('current',i===target)
   dots[i].setAttribute('aria-pressed',String(i===target))
  }
  drag=0
  position=target
  status.textContent=to.querySelector('h2').textContent
  if(reduced.matches)return
  function move(card,a,b){
   card.animate([{visibility:'visible',transform:offset(a)},{visibility:'visible',transform:offset(b)}],settings)
  }
  if(from===to){
   move(from,x,0)
   if(neighbor)move(neighbor,x+dir*100,dir*100)
   return
  }
  const end=x-startX
  move(from,x,end)
  move(to,startX,0)
  // A third panel may still be leaving when Next is pressed twice.
  if(neighbor&&!back&&x)move(neighbor,x+end,2*end)
 }
 next.onclick=()=>show(position+1,1)
 previous.onclick=()=>show(position-1,-1)
 dots.forEach((dot,i)=>dot.onclick=()=>show(i))
 root.onkeydown=event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return
  const dir=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0
  if(!dir)return
  event.preventDefault()
  show(position+dir,dir)
 }
 function resetDrag(){
  if(drag)show(position,-Math.sign(drag))
  touch=null
 }
 root.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){resetDrag();return}
  touch=e.touches[0]
 },{passive:true})
 root.addEventListener('touchmove',e=>{
  if(!touch||reduced.matches||cards[position].getAnimations().length)return
  const dx=e.touches[0].clientX-touch.clientX
  const dy=e.touches[0].clientY-touch.clientY
  if(!drag && (Math.abs(dx)<8 || Math.abs(dx)<Math.abs(dy)*1.5))return
  const distance=Math.max(-100,Math.min(100,100*dx/root.clientWidth))
  if(Math.sign(drag)!==Math.sign(distance)&&drag)clear(cards[wrap(position-Math.sign(drag))])
  drag=distance
  cards[position].style.transform=offset(drag)
  if(!drag)return
  const neighbor=cards[wrap(position-Math.sign(drag))]
  neighbor.style.visibility='visible'
  neighbor.style.transform=offset(drag-Math.sign(drag)*100)
 },{passive:true})
 root.addEventListener('touchcancel',resetDrag)
 root.addEventListener('touchend',e=>{
  if(!touch)return
  const dx=touch.clientX-e.changedTouches[0].clientX
  const dy=touch.clientY-e.changedTouches[0].clientY
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.6)show(position+Math.sign(dx),Math.sign(dx))
  resetDrag()
 },{passive:true})
}

// Only the prompt slides. The passage, progress and navigation stay put.
export function changeQuestion(old,panel,dir){
 if(!old || !dir || reduced.matches)return
 old.inert=true
 old.classList.add('leaving')
 old.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
 panel.after(old)
 const before=old.offsetHeight,after=panel.offsetHeight
 if(before!==after)panel.parentElement.animate([{height:before+'px'},{height:after+'px'}],{duration:395,easing})
 const animation=old.animate([{opacity:1,translate:'0'},{opacity:0,translate:-dir*18+'%'}],
  {duration:240,easing:'ease-out',fill:'forwards'})
 animation.finished.then(()=>old.remove(),()=>old.remove())
 panel.animate([{opacity:0,translate:dir*25+'%'},{opacity:1,translate:'0'}],
  {duration:390,delay:85,easing,fill:'backwards'})
}

// Count whole numbers up from zero; the suffix (" / 5", "%") stays in place.
export function countUp(elements){
 if(reduced.matches)return
 for(const el of elements){
  const match=/^(\d+)(.*)$/s.exec(el.textContent)
  if(!match||Number(match[1])<2)continue
  const end=Number(match[1]),rest=match[2],duration=Math.min(1100,420+end*14)
  let start
  const step=now=>{
   if(!el.isConnected)return
   start??=now
   const k=Math.min(1,(now-start)/duration)
   el.textContent=Math.round(end*(1-(1-k)**3))+rest
   if(k<1)requestAnimationFrame(step)
  }
  el.textContent='0'+rest
  requestAnimationFrame(step)
 }
}

// The illustration leans toward the pointer. Touch screens and reduced motion keep it still.
export function parallax(root){
 if(!root||reduced.matches||!matchMedia('(pointer: fine)').matches)return
 const set=(x,y)=>{root.style.setProperty('--px',x);root.style.setProperty('--py',y)}
 root.addEventListener('pointermove',e=>{
  const r=root.getBoundingClientRect()
  set(((e.clientX-r.left)/r.width-.5).toFixed(3),((e.clientY-r.top)/r.height-.5).toFixed(3))
 })
 root.addEventListener('pointerleave',()=>set(0,0))
}
