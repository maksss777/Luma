// Shared timings keep the direction of navigation legible without delaying input.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const easing='cubic-bezier(.22,.78,.22,1)'
const spring='cubic-bezier(.3,1.4,.5,1)'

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

// Words rise into place one after another. The text itself stays intact for screen readers and copying.
export function cascade(elements){
 if(reduced.matches)return
 let index=0
 for(const el of elements){
  const text=el.textContent
  el.innerHTML=''
  const parts=text.split(/(\s+)/).map(part=>{
   if(!part.trim())return document.createTextNode(part)
   const word=document.createElement('span')
   word.className='word-in'
   word.textContent=part
   return word
  })
  el.append(...parts)
  for(const word of parts)if(word.animate)word.animate([{opacity:0,transform:'translateY(.7em) rotate(4deg)'},{opacity:1,transform:'none'}],
   {duration:420,delay:35*index++,easing:spring,fill:'backwards'})
 }
}

// One phrase replaces another in a headline until the page is left.
export function rotate(el,phrases){
 if(!el||reduced.matches)return
 let i=0
 const timer=setInterval(()=>{
  if(!el.isConnected)return clearInterval(timer)
  if(document.hidden)return
  el.textContent=phrases[i=(i+1)%phrases.length]
  cascade([el])
 },2800)
}

// The page redraws as a circle that grows from the pressed button.
export function spread(button,redraw){
 if(!document.startViewTransition||reduced.matches)return redraw()
 const box=button.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2
 const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))
 document.startViewTransition(redraw).ready.then(()=>document.documentElement.animate(
  {clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${radius}px at ${x}px ${y}px)`]},
  {duration:520,easing,pseudoElement:'::view-transition-new(root)'}),()=>{})
}

// A moving row jumps to the tile that gets keyboard focus, which may be off screen.
export function followFocus(row){
 row?.addEventListener('focusin',e=>{
  const [motion]=row.getAnimations()
  if(!motion||!e.target.matches(':focus-visible'))return
  const left=e.target.getBoundingClientRect().left-row.getBoundingClientRect().left-24
  motion.currentTime=motion.effect.getTiming().duration*Math.max(0,left)/(row.scrollWidth/2)
  requestAnimationFrame(()=>{row.parentElement.scrollLeft=0})
 })
}

// A card turns over in place.
export function turn(el){
 if(reduced.matches)return
 el.animate([{transform:'perspective(900px) rotateY(-70deg)',opacity:.4},{transform:'none',opacity:1}],{duration:480,easing:spring})
}

// The highlight moves between evenly spaced buttons. Positions are percentages.
export function slide(el,from,to){
 if(!el||from===to||reduced.matches)return
 el.animate([{left:from+'%'},{left:to+'%'}],{duration:460,easing})
}

export function scrollTo(el){
 el?.scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'})
}
