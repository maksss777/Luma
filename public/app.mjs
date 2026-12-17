import {week,streak,plural,filterSets,rewrite,timeLeft,findIssues} from './learn.mjs'
import {prompts,countWords,renderReview} from './writing.mjs'
const $=s=>document.querySelector(s),main=$('#main'),modal=$('#modal')
const icons={
 bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',
 search:'M18 10A8 8 0 1 1 2 10a8 8 0 1 1 16 0m-2 6 6 6',
 flame:'M12 22C4 22 2 14 6 9c1 3 2 3 3 3-2-4 1-6 4-10 1 6 7 7 7 13 0 4-4 7-8 7Zm0-1c-5-2-1-5 0-7 0 2 5 5 0 7Z',
 home:'M3 10 12 3l9 7v10H15v-7H9v7H3z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 chart:'M4 20v-7m8 7V4m8 16V9',
 library:'M3 4h4v16H3zM10 4h3v16h-3zM16 5l3-1 4 15-3 1z',
 user:'M20 21a8 8 0 0 0-16 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 time:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 6v6l4 2',
 arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6 6-6-6 6-6',down:'m6 9 6 6 6-6',
 edit:'M16 4 5 15l-1 5 5-1L20 8a2.8 2.8 0 0 0-4-4ZM14 6l4 4',
 star:'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 goal:'M22 12a10 10 0 1 1-10-10m6 10a6 6 0 1 1-6-6m0 6L22 2m-5 5V3m0 4h4',
 check:'m4 12 5 5 11-11',close:'M6 6l12 12M6 18 18 6',flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5'
}
const icon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const date=t=>new Date(t).toLocaleDateString('ru',{day:'numeric',month:'short'})
const clock=t=>[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':')
const examName=e=>e==='IELTS'?'IELTS Academic':'TOEFL iBT'
let exam=localStorage.exam==='TOEFL'?'TOEFL':'IELTS',state,view='',interval,flush=null,serial=0,toastTimer,readingTab='read'
const readers=()=>state.catalog.filter(x=>x.exam===exam)
const writers=()=>prompts.filter(x=>x.exam===exam)
const readInfo=id=>state.catalog.find(x=>x.id===id)
const writeInfo=id=>prompts.find(x=>x.id===id)
function notice(msg){$('#toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',4400)}
async function api(route,body={}){
 const res=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).catch(()=>{throw Error('Нет связи с локальным сервером. Проверьте запуск Luma.')})
 const v=await res.json()
 if(!res.ok)throw Error(v.error)
 return v
}
function listen(id,fn,ev='click'){const el=$(id);if(el)el.addEventListener(ev,e=>{e.preventDefault();Promise.resolve().then(()=>fn(e)).catch(err=>notice(err.message))})}
const go=hash=>{if(location.hash==='#'+hash)load();else location.hash=hash}
const button=(text,h,c='btn')=>`<a class="${c}" href="#${h}">${text}</a>`
const back=(text='К тренировкам',dest='practice')=>button(icon('back')+text,dest,'back')
function pop(title,html){
 modal.innerHTML=`<div class="row"><h2>${title}</h2><button class="round" id="close" aria-label="Закрыть">${icon('close')}</button></div>${html}`
 listen('#close',()=>modal.close())
 modal.showModal()
}
modal.addEventListener('click',e=>{if(e.target===modal&&e.offsetX<0)modal.close()})
const toggle=()=>`<div class="switch">${['IELTS','TOEFL'].map(e=>`<button data-exam="${e}" aria-pressed="${exam===e}">${examName(e)}</button>`).join('')}</div>`
function title(label,sw=true){return `<div class="row heading"><h1>${label}</h1>${sw?toggle():''}</div>`}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function enter(el,dx=0,dy=10,delay=0,duration=330){
 if(!el||reduce.matches)return
 el.animate([{opacity:0,transform:`translate(${dx}px,${dy}px)`},{opacity:1,transform:'translate(0,0)'}],
 {duration,delay,easing:'cubic-bezier(.2,.75,.2,1)',fill:'backwards'})
}
const pages=['home','practice','progress','library']
function navIndex(v){return pages.includes(v)?pages.indexOf(v):1}
function moveNav(){
 const entry=$('nav .active')
 if(!entry)return
 $('nav').style.setProperty('--nav-left',entry.offsetLeft+'px')
 $('nav').style.setProperty('--nav-width',entry.offsetWidth+'px')
}
window.addEventListener('resize',moveNav)
function shell(){
 const menu=[['home','Обзор'],['book','Практика'],['chart','Прогресс'],['library','Материалы']]
 if(!$('nav a'))$('nav').innerHTML=menu.map(([k,t],i)=>button(icon(k)+t,pages[i],'navItem')).join('')
 document.querySelectorAll('nav a').forEach((el,i)=>{
  const active=i===navIndex(view)
  el.classList.toggle('active',active)
  if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')
 })
 moveNav()
 const me=state.user
 $('#profile').innerHTML=`<span class="avatar">${me.login?esc(me.name[0].toUpperCase()):icon('user')}</span><b>${me.login?esc(me.name):'Войти'}</b>${me.login?icon('down'):''}`
 $('#favs').innerHTML=icon('bookmark')
 $('#favs').classList.toggle('has',state.favorites.length>0)
}
function pin(id){
 const yes=state.favorites.includes(id)
 return `<button data-pin="${id}" class="ico pin" aria-pressed="${yes}" title="${yes?'Убрать из избранного':'В избранное'}" aria-label="${yes?'Убрать из избранного':'В избранное'}">${icon('bookmark')}</button>`
}
listen('#favs',favorites)
function favorites(){
 pop('Избранное',state.favorites.length?`<div class="stack favorites">${state.favorites.map(id=>{
  const r=readInfo(id),p=r||writeInfo(id)
  if(!p)return ''
  return `<div class="row">${button(`<small>${p.exam} · ${r?'Reading':'Writing'}</small><b>${p.title}</b>`,(r?'start/':'write/')+id,'favorite')}${pin(id)}</div>`
 }).join('')}</div>`:`<p>Сохраняйте задания значком закладки. Здесь соберутся темы обоих экзаменов.</p>${button('К заданиям '+icon('arrow'),'practice')}`)
 modal.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>modal.close()))
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-pin]')
 if(!el||el.disabled)return
 el.disabled=true
 const item=el.dataset.pin,on=!state.favorites.includes(item)
 try{
  state.favorites=(await api('bookmark',{item,on})).favorites
  document.querySelectorAll('[data-pin]').forEach(p=>{if(p.dataset.pin===item)p.outerHTML=pin(item)})
  $('#favs').classList.toggle('has',state.favorites.length>0)
  if(modal.open)favorites()
  else notice(on?'Добавлено в избранное':'Убрано из избранного')
  if($('#filter')?.value==='favorites')$('#filter').dispatchEvent(new Event('change'))
 }catch(err){notice(err.message)}finally{el.disabled=false}
})
function activity(){
 const goal=state.user.goal,{days,total}=week(events()),pct=Math.min(Math.round(total*100/goal),100)
 const series=streak(events())
 return `<section class="activity card">
 <div class="row"><h3>Цель на неделю</h3><button class="ico" id="goal" aria-label="Изменить цель" title="Изменить цель">${icon('edit')}</button></div>
 <div class="activityBody">
 <div class="ring" role="img" aria-label="Выполнено ${pct}%">
 <svg viewBox="0 0 120 120"><defs><linearGradient id="arc" x1="0" x2="1" y1="1" y2="0"><stop stop-color="#387ded"/><stop offset="1" stop-color="#13c9a0"/></linearGradient></defs>
 <circle cx="60" cy="60" r="51" stroke="#e2f0f5" stroke-width="10" fill="none"/>
 <circle class="value" cx="60" cy="60" r="51" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100-pct}" stroke-linecap="round" stroke="url(#arc)" stroke-width="10" fill="none"/></svg>
 <div><b>${total}<span> / ${goal}</span></b><small>занятий</small></div></div>
 <div class="weekText"><strong>${pct===100?'Цель достигнута!':total?'Так держать!':'Всё впереди!'}</strong>
 <span>${pct===100?goal<14?'Можно увеличить цель':'Отличная неделя!':goal-total===1?'Осталось одно занятие':`Осталось ${plural(goal-total,'занятие','занятия','занятий')}`}</span>
 <span class="series">${icon('flame')}${series?plural(series,'день','дня','дней')+' подряд':'Начните серию'}</span></div></div>
 <div class="days">${days.map((d,i)=>`<button data-day="${i}" class="${d.lessons.length?'done':''} ${d.today?'today':''}" aria-label="${date(d.date)} · ${plural(d.lessons.length,'занятие','занятия','занятий')}"><span>${d.name}</span><b>${d.lessons.length?icon('check'):d.date.getDate()}</b></button>`).join('')}</div></section>`
}
function bindDays(){
 const {days}=week(events())
 document.querySelectorAll('[data-day]').forEach(el=>el.onclick=()=>{
  const d=days[+el.dataset.day]
  pop(date(d.date),d.lessons.length?history(d.lessons):`<p>На этот день пока нет завершённых занятий.</p>${button('Выбрать тренировку','practice')}`)
  modal.querySelectorAll('a').forEach(a=>a.onclick=()=>modal.close())
 })
 bindGoal()
}
function inProgress(p){
 const current=state.attempts.find(a=>!a.finished&&a.rid===p.id)
 if(current)return 'read/'+current.id
 return state.drafts.some(d=>d.pid===p.id)?'write/'+p.id:null
}
function destination(p){return inProgress(p)||(p.level?'start/':'write/')+p.id}
function home(){
 const sets=readers(),works=writers(),logs=events(),running=sets.find(inProgress),draft=works.find(inProgress)
 const choose=group=>group.find(p=>!logs.some(x=>x.item.id===p.id))||group[new Date().getDay()%group.length]
 const first=running||choose(sets),second=draft||choose(works)
 const slides=[first,second,sets.find(x=>x!==first)]
 if(!running&&draft)slides.splice(0,2,second,first)
 const due=state.queue.filter(x=>x.exam===exam&&x.due&&x.due<=Date.now())
 const resume=logs.filter(x=>x.item.exam===exam)
 const counts=group=>group.filter(x=>resume.some(log=>log.item.id===x.id)).length
 function skill(isRead){
  const group=isRead?sets:works,completed=counts(group),kind=isRead?'Reading':'Writing'
  return button(`<div class="skillTitle"><span class="tile">${icon(isRead?'book':'edit')}</span><h3>${kind}</h3></div>
   <p>${isRead?`${plural(group.length,'текст','текста','текстов')} · ${group.length*5} вопросов`:`${plural(group.length,'тема','темы','тем')} · ${exam==='IELTS'?'Эссе':'Письма'}`}</p>
   <img src="/${isRead?'book':'pen'}.svg" alt="">
   <span class="goSkill">${completed===group.length?'Повторить':group.some(inProgress)?'Продолжить':'Выбрать тему'} ${icon('arrow')}</span>`,'practice/'+(isRead?'read':'write'),'skill '+kind)
 }
 const lesson=exam==='IELTS'?['facts','False или Not Given?','Как отличить противоречие от отсутствия данных.']:['mail','Вежливая просьба','Как сформулировать просьбу в письме.']
 main.innerHTML=title(state.user.login?'Привет, '+esc(state.user.name)+'!':'Моя подготовка')+`
 <div class="overview">
  <section class="hero" aria-label="Рекомендованные задания">
   <div class="feature" aria-live="polite"></div>
   <div class="row heroNav">
    <div class="dots">${slides.map((s,i)=>`<button aria-label="Показать задание ${i+1}" data-slide="${i}"></button>`).join('')}</div>
    <div class="arrows"><button class="round" id="heroPrev" aria-label="Предыдущее задание">${icon('back')}</button><button class="round" id="heroNext" aria-label="Следующее задание">${icon('arrow')}</button></div>
   </div>
  </section>${activity()}
 </div>
 ${due.length?button(icon('time')+'Пора повторить · '+plural(due.length,'навык','навыка','навыков')+icon('arrow'),'progress','card row reminder'):''}
 <div class="row sub"><h2>Тренировки</h2>${button('Все задания '+icon('arrow'),'practice','link')}</div>
 <div class="skills">${skill(true)}${skill(false)}</div>
 <div class="below"><div><div class="row sub"><h2>${resume.length?'Последние занятия':'С чего начать'}</h2>${resume.length?button('Вся история '+icon('arrow'),'progress','link'):''}</div>
 ${resume.length?history(resume.slice(0,3)):button(`<span class="tile">${icon('goal')}</span><div><strong>Первая тренировка</strong><small>Ответьте на пять вопросов и посмотрите разбор.</small></div>${icon('arrow')}`,destination(first),'card line tutorial')}</div>
 <div><h2 class="sub">Из материалов</h2>${button(`<span class="tile">${icon('library')}</span><div><strong>${lesson[1]}</strong><small>${lesson[2]}</small></div>${icon('arrow')}`,'library/'+lesson[0],'card line tutorial')}</div></div>`
 let pos=0
 function slide(next,dir=0){
  pos=(next+slides.length)%slides.length
  const p=slides[pos],active=inProgress(p),isR=!!p.level
  const duration=isR?10:exam==='IELTS'?40:7
  const free=isR&&active&&!state.attempts.find(x=>x.rid===p.id&&!x.finished)?.deadline
  const hero=$('.hero')
  hero.dataset.palette=pos
  $('.feature').innerHTML=`<div class="kicker">${icon(active?'time':'sun')}${active?'Продолжить занятие':pos===0?'Практика дня':isR?'Работа с текстом':'Письменная практика'}</div>
   <h2>${p.title}</h2><div class="meta">${icon(isR?'book':'edit')} ${isR?'Reading':'Writing'} <i></i> ${isR?'5 вопросов':exam==='IELTS'?'Task 2':'Письмо'} <i></i> ${icon('time')} ${free?'Без таймера':duration+' мин'}</div>
   ${button((active?'Продолжить':'Начать практику')+icon('arrow'),destination(p),'btn primary')}`
  document.querySelectorAll('[data-slide]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pos)))
  if(dir)enter($('.feature'),dir*18,0)
 }
 slide(0)
 listen('#heroNext',()=>slide(pos+1,1))
 listen('#heroPrev',()=>slide(pos-1,-1))
 document.querySelectorAll('[data-slide]').forEach((el,i)=>el.onclick=()=>slide(i,Math.sign(i-pos)))
 let startTouch
 $('.hero').addEventListener('touchstart',e=>startTouch=e.changedTouches[0],{passive:true})
 $('.hero').addEventListener('touchend',e=>{
  if(!startTouch)return
  const dx=startTouch.clientX-e.changedTouches[0].clientX,dy=startTouch.clientY-e.changedTouches[0].clientY
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)slide(pos+Math.sign(dx),Math.sign(dx))
 },{passive:true})
 bindDays()
}
const label=p=>p.exam==='IELTS'?'Task 2 · Эссе':'Write an Email · Письмо'
function practice(tab){
 readingTab=tab==='write'?'write':'read'
 const isR=readingTab==='read',group=isR?readers():writers(),done=events()
 main.innerHTML=title('Практика')+`
 <div class="row catalogTop"><div class="tabs">${button(icon('book')+'Reading','practice/read',isR?'active':'')}${button(icon('edit')+'Writing','practice/write',isR?'':'active')}</div>
 <button class="link" id="random">${icon('star')} Случайная тема</button></div>
 <div class="filters"><label class="search">${icon('search')}<input type="search" placeholder="Поиск по темам" aria-label="Поиск по темам" id="query"></label>
 <select id="filter" aria-label="Фильтр заданий"><option value="all">Все задания</option><option value="favorites">Избранное</option><option value="new">Новые</option><option value="open">В процессе</option><option value="done">Пройденные</option></select></div>
 <div class="three list" id="sets"></div>
 <p class="muted">Короткие тренировки · ${isR?exam==='IELTS'?'True / False / Not Given':'Read an Academic Passage':label(group[0])}</p>`
 let matching=[]
 function update(){
  matching=filterSets(group,$('#query').value,$('#filter').value,state.favorites,group.filter(inProgress).map(p=>p.id),done.map(e=>e.item.id))
  $('#sets').innerHTML=matching.map(p=>{
   const active=inProgress(p),result=done.find(e=>e.item.id===p.id)
   return `<article class="card catalogue ${isR?'rc':'wc'}"><div class="row"><span class="tag ${isR?'Reading':'Writing'}">${isR?p.topic+' · '+p.level:label(p)}</span>${pin(p.id)}</div>
    <h3>${p.title}</h3><p class="meta">${icon('time')}${isR?'10 мин · 5 вопросов':exam==='IELTS'?'40 мин · от 250 слов':'7 мин · 3 пункта'}</p>
    <small>${active?isR?'В процессе':'Есть черновик':result?'Последний результат · '+result.result:'Ещё не пройдено'}</small>
    ${button((active?'Продолжить':result?'Повторить':'Начать')+icon('arrow'),destination(p),'btn soft')}</article>`
  }).join('')||'<div class="card empty">Нет подходящих заданий. <button id="reset" class="link">Сбросить фильтры</button></div>'
  $('#random').disabled=!matching.length
  listen('#reset',()=>{$('#query').value='';$('#filter').value='all';update()})
 }
 $('#query').oninput=update
 $('#filter').onchange=update
 update()
 listen('#random',()=>{if(matching.length)go(destination(matching[Math.floor(Math.random()*matching.length)]))})
}
function account(signup=false){
 const u=state.user
 if(u.login){
  pop('Профиль',`<h3>${esc(u.name)}</h3><p>${esc(u.login)}</p><p>Профиль и занятия хранятся локально на этом компьютере.</p><button class="btn" id="logout">Выйти</button>`)
  listen('#logout',async()=>{await sync();await api('logout');modal.close();go('home')})
  return
 }
 pop(signup?'Создать профиль':'Войти в Luma',`<p>${signup?'Сохраним текущие занятия в новом профиле.':'Вход в локальный профиль на этом компьютере. Гостевые занятия не переносятся при входе.'}</p>
 <form id="auth">${signup?'<label>Имя<input name="name" required maxlength="36" autocomplete="given-name"></label>':''}
 <label>Электронная почта<input name="email" type="email" required autocomplete="username"></label>
 <label>Пароль<input name="password" type="password" required minlength="8" maxlength="128" placeholder="Минимум 8 символов" autocomplete="${signup?'new':'current'}-password"></label>
 <small>Для локальной версии используйте отдельный пароль. Письма не отправляются.</small><p class="err" role="alert"></p>
 <button class="btn">${signup?'Зарегистрироваться':'Войти'}</button></form>
 <button id="change" class="link">${signup?'У меня уже есть профиль':'Создать профиль'}</button>`)
 listen('#change',()=>account(!signup))
 listen('#auth',async e=>{
  try{await sync();await api(signup?'register':'login',Object.fromEntries(new FormData(e.target)));modal.close();go('home')}
  catch(err){$('.err').textContent=err.message}
 },'submit')
}
listen('#profile',()=>account())
function events(){
 return [...state.attempts.filter(a=>a.finished).map(a=>({at:a.finished,item:readInfo(a.rid),tag:'Reading',result:a.score+' / 5',url:'read/'+a.id})),
 ...state.works.map(w=>({at:w.created,item:writeInfo(w.pid),tag:'Writing',result:w.words+' сл.',url:'review/'+w.pid+'/'+w.id}))].sort((a,b)=>b.at-a.at)
}
function bindGoal(){listen('#goal',()=>{
 pop('Цель на неделю',`<p>Один завершённый тест или одна проверенная версия текста считаются занятием.</p><form id="target"><label>Количество занятий<input type="number" name="goal" min="1" max="14" required value="${state.user.goal}"></label><button class="btn">Сохранить</button></form>`)
 listen('#target',async e=>{await api('goal',{goal:Number(e.target.goal.value)});modal.close();load()},'submit')
})}
function history(logs){
 return logs.length?`<div class="card log">${logs.map(x=>button(`<span class="avatar ${x.tag}">${icon(x.tag==='Reading'?'book':'edit')}</span><div><strong>${x.item.title}</strong><small>${x.item.exam} · ${x.tag} · ${date(x.at)}</small></div><b>${x.result}</b>${icon('arrow')}`,x.url,'line')).join('')}</div>`:'<div class="card empty">Здесь появятся результаты завершённых занятий.</div>'
}
function queue(){
 const all=(state.queue||[]).filter(x=>x.exam===exam),pending=all.filter(x=>x.due)
 if(!all.length)return ''
 return `<h2 class="sub">Повторение ошибок</h2>
 <p>Первая проверка через сутки, вторая — через три дня после успешной первой. Нужны два разных текста. Закрыто навыков: ${all.length-pending.length}.</p>
 <div class="stack">${pending.map(x=>{
 const due=x.due<=Date.now(),when=new Date(x.due).toLocaleString('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
 return `<div class="row card resume"><div><b>${esc(x.name)}</b><small>${x.streak} из 2 · ${due?'Пора повторить':when}</small></div>${!x.next?'<small>Ждём новый пример</small>':due?button('Начать '+icon('arrow'),'start/'+x.next,'link'):button('Правило','library/'+(exam==='IELTS'?'facts':'context'),'link')}</div>`
 }).join('')}</div>`
}
function progress(){
 const logs=events().filter(x=>x.item.exam===exam),rs=logs.filter(x=>x.tag==='Reading'),ws=logs.filter(x=>x.tag==='Writing')
 const pct=rs.length?Math.round(rs.reduce((s,x)=>s+parseInt(x.result),0)/rs.length*20)+'%':'—'
 main.innerHTML=title('Прогресс')+`<div class="three stats"><section class="card Reading"><h3>Точность Reading</h3><strong>${pct}</strong><small>Пройдено тестов · ${rs.length}</small></section><section class="card Writing"><h3>Версии Writing</h3><strong>${ws.length}</strong><small>Разных тем · ${new Set(ws.map(x=>x.item.id)).size}</small></section>${activity()}</div>
 <p class="muted">Цель общая для двух экзаменов. Точность включает повторные попытки. Пропуски считаются ошибками.</p>
 <h2 class="sub">Незавершённые задания</h2><div class="stack">${[...state.attempts.filter(a=>!a.finished&&readInfo(a.rid).exam===exam).map(a=>button(readInfo(a.rid).title+icon('arrow'),'read/'+a.id,'card row resume')),...state.drafts.filter(d=>writeInfo(d.pid).exam===exam).map(d=>button(writeInfo(d.pid).title+icon('arrow'),'write/'+d.pid,'card row resume'))].join('')||'<p>Нет незавершённых заданий.</p>'}</div>
 ${queue()}<h2 class="sub">История занятий</h2>${history(logs)}`
 bindDays()
}
function start(id){
 const r=readInfo(id);setExam(r.exam)
 const active=inProgress(r)
 if(active){location.replace('#'+active);return}
 main.innerHTML=back()+`<section class="card intro"><span class="tag Reading">${examName(exam)} · Reading</span><h1>${r.title}</h1>
 <p>${exam==='IELTS'?'True — утверждение соответствует тексту. False — текст ему противоречит. Not Given — данных недостаточно.':'В каждом вопросе выберите один из четырёх вариантов. Опирайтесь только на текст.'}</p>
 <h3>5 вопросов · ${r.level}</h3>
 <label class="check"><input id="timed" type="checkbox" checked> Таймер на 10 минут</label>
 <p>После старта время идёт даже при закрытой вкладке. Когда оно истечёт, проверим сохранённые ответы. Снимите флажок для свободной тренировки.</p>
 <button class="btn" id="begin">Начать ${icon('arrow')}</button></section>`
 listen('#begin',async()=>{const a=await api('start',{rid:id,timed:$('#timed').checked});go('read/'+a.id)})
}
const cacheKey=id=>'luma-'+id
function local(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(cacheKey(k)));if(v===null)localStorage.removeItem(cacheKey(k));else localStorage.setItem(cacheKey(k),JSON.stringify(v))}catch{return null}}
async function sync(){if(flush)await flush()}
const saved=t=>{if($('#saved'))$('#saved').textContent=t}
function reading(a){
 const x=a.exercise;setExam(x.exam)
 const key='r'+state.user.cacheId+'-'+a.id,cache=local(key)
 if(a.finished)return result(a)
 if(cache&&cache.rev===a.rev){a.answers=cache.answers;a.marks=cache.marks}
 const route=serial,position=key+'-position',initial=local(position)
 let current=Number.isInteger(initial)&&x.qs[initial]?initial:0,pending=Promise.resolve(),dirty=cache?.rev===a.rev,submitting=false
 function persist(finish=false){
  pending=pending.catch(()=>{}).then(async()=>{
   if(!dirty&&!finish)return
   const payload={id:a.id,answers:[...a.answers],marks:[...a.marks],rev:a.rev}
   const data=await api(finish?'finish':'save',payload)
   a.rev=data.rev
   if(data.finished){if(JSON.stringify(data.answers)===JSON.stringify(a.answers))local(key,null);local(position,null);if(route!==serial)return;flush=null;modal.close();return load()}
   dirty=JSON.stringify(payload.answers)!==JSON.stringify(a.answers)||JSON.stringify(payload.marks)!==JSON.stringify(a.marks)
   local(key,dirty?{answers:a.answers,marks:a.marks,rev:a.rev}:null)
   saved(dirty?'Сохранение…':'Сохранено')
  })
  return pending
 }
 flush=()=>persist()
 main.innerHTML=back()+`<div class="row top"><h2>${x.title}</h2><div class="meta"><span id="saved">Сохранено</span> ${icon('time')}<b id="clock">Без таймера</b></div></div>
 <div class="mobileTabs"><button id="textTab">Текст</button><button id="qTab" class="active">Вопросы</button></div>
 <div class="split" id="split"><section class="card passage" lang="en"><h2>${x.heading}</h2>${x.body.split('\n\n').map(s=>'<p>'+s+'</p>').join('')}</section><section class="card questions"></section></div>`
 function paint(dir=0){
  local(position,current)
  const q=x.qs[current]
  $('.questions').innerHTML=`<div class="numbers">${x.qs.map((_,i)=>`<button aria-label="Вопрос ${i+1}" class="${i===current?'current':a.answers[i]!==null?'answered':''}">${i+1}</button>`).join('')}</div>
  <div class="meter readProgress"><i style="width:${a.answers.filter(v=>v!==null).length*20}%"></i></div>
  <small>Вопрос ${current+1} из 5 · ${exam==='IELTS'?'True / False / Not Given':'Выберите один ответ'}</small><h3 lang="en">${q.q}</h3>
  <div class="stack opts">${q.options.map((o,j)=>`<button lang="en" aria-pressed="${a.answers[current]===j}"><i></i>${o}</button>`).join('')}</div>
  <div class="marks">${['Уверен','Сомневаюсь'].map((o,j)=>`<button aria-pressed="${a.marks[current]===!j}">${o}</button>`).join('')}</div>
  <div class="row"><button class="round" id="prev" aria-label="Назад" ${current?'':'disabled'}>${icon('back')}</button><button id="next" class="btn">${current===4?'Завершить':'Далее'} ${icon('arrow')}</button></div>`
  if(dir){
   enter($('.questions h3'),dir*14,0,0,220)
   enter($('.opts'),dir*18,0,25,240)
  }
  document.querySelectorAll('.numbers button').forEach((el,i)=>el.onclick=()=>{const dir=Math.sign(i-current);current=i;paint(dir)})
  for(const [selector,field] of [['.opts','answers'],['.marks','marks']])document.querySelectorAll(selector+' button').forEach((el,i)=>el.onclick=()=>{
   const v=field==='marks'?!i:i
   a[field][current]=a[field][current]===v?null:v;dirty=true
   local(key,{rev:a.rev,answers:a.answers,marks:a.marks});saved('Сохранение…')
   el.parentElement.querySelectorAll('button').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(a[field][current]===(field==='marks'?!j:j))))
   $('.readProgress i').style.width=a.answers.filter(value=>value!==null).length*20+'%'
   persist().catch(err=>{saved('Не отправлено');notice(err.message)})
  })
  listen('#prev',()=>{if(current>0)current--;paint(-1)})
  listen('#next',()=>{
   if(current<4){current++;paint(1);return}
   const blanks=a.answers.filter(v=>v===null).length
   pop('Завершить тест?',`<p>${blanks?'Пропущено вопросов: '+blanks+'. Они будут учтены как ошибки.':'Все ответы выбраны. После сдачи изменить их нельзя.'}</p><button class="btn" id="confirm">Проверить ответы</button>`)
   listen('#confirm',async()=>{if(submitting)return;submitting=true;try{await persist(true)}finally{submitting=false}})
  })
 }
 for(const k of ['text','q'])listen('#'+k+'Tab',()=>{$('#split').classList.toggle('text',k==='text');$('#textTab').classList.toggle('active',k==='text');$('#qTab').classList.toggle('active',k==='q');enter(k==='text'?$('.passage'):$('.questions'),k==='text'?-10:10,0,0,200)})
 paint()
 if(dirty)persist().catch(e=>notice(e.message))
 if(a.deadline){
  const tick=async()=>{
   const left=Math.max(0,Math.ceil((a.deadline-Date.now())/1000));$('#clock').textContent=clock(left)
   if(left===0&&!submitting){
    submitting=true;$('.questions').inert=true
    try{const after=await api('attempt',{id:a.id});if(after.finished&&route===serial){clearInterval(interval);modal.close();flush=null;await load()}}
    catch{saved('Время вышло. Ожидаем связь…')}finally{submitting=false}
   }
  }
  interval=setInterval(tick,1000);tick()
 }
}
function result(a){
 const x=a.exercise
 const next=readers().filter(r=>r.id!==a.rid).sort((p,q)=>state.attempts.filter(v=>v.rid===p.id).length-state.attempts.filter(v=>v.rid===q.id).length)[0]
 const priority=a.results.map((r,i)=>({i,...r,rank:r.correct?(a.marks[i]===false?2:3):a.marks[i]===true?0:1})).sort((l,r)=>l.rank-r.rank)
 const offline=local('r'+state.user.cacheId+'-'+a.id)
 main.innerHTML=back('К прогрессу','progress')+`<div class="card summary"><div><small>${examName(x.exam)} · Reading</small><h1>${x.title}</h1><p>В первую очередь показаны ошибки с отметкой «Уверен».</p></div><strong>${a.score} / 5</strong></div>
 ${offline&&JSON.stringify(offline.answers)!==JSON.stringify(a.answers)?'<p>Неотправленный черновик не учтён: '+offline.answers.map((v,i)=>esc(x.qs[i].options[v]||'—')).join(' · ')+'</p>':''}
 <div class="row sub"><h2>Разбор ответов</h2>${button('Разобрать правило','library/'+(exam==='IELTS'?'facts':'context'),'link')}</div><div class="stack">
 ${priority.map(({i,key,why,correct,quote})=>`<section class="card answer"><div class="row"><b class="${correct?'good':'bad'}">Вопрос ${i+1} · ${correct?'Верно':'Ошибка'}${a.marks[i]===true?' · Уверен':a.marks[i]===false?' · Сомневаюсь':''}</b>
 <button class="ico report" data-q="${i}" aria-label="Сообщить об ошибке" ${a.reported.includes(i)?'disabled':''}>${icon('flag')}</button></div>
 <h3>${x.qs[i].q}</h3><p>Ваш ответ — ${x.qs[i].options[a.answers[i]]||'пропуск'}${correct?'':' · Правильный ответ — <b>'+x.qs[i].options[key]+'</b>'}</p>
 ${quote?'<blockquote>'+quote+'</blockquote>':''}<p>${why}</p>
 <details><summary>Показать текст</summary><p class="pre">${quote?x.body.replace(quote,'<mark>'+quote+'</mark>'):x.body}</p></details></section>`).join('')}</div>
 <div class="row sub">${button('Повторить','start/'+x.id,'btn soft')}${button('Другой текст '+icon('arrow'),'start/'+next.id)}</div>`
 document.querySelectorAll('.report').forEach(el=>el.onclick=()=>{
  pop('Сообщить об ошибке','<form id="report"><label>В чём проблема?<textarea name="reason" maxlength="600" required></textarea></label><small>Запись останется в локальной базе для редактора.</small><button class="btn">Сохранить</button></form>')
  listen('#report',async e=>{await api('report',{id:a.id,index:Number(el.dataset.q),reason:e.target.reason.value});el.disabled=true;modal.close();notice('Замечание сохранено')},'submit')
 })
}
function highlight(source,issues){
 let n=0,out=''
 for(const is of issues){
  out+=esc(source.slice(n,is.start))+'<mark>'+esc(source.slice(is.start,is.end))+'</mark>'
  n=is.end
 }
 return out+esc(source.slice(n))
}
function corrections(issues,editable){
 if(!issues.length)return ''
 return `<div class="edits">${issues.map((issue,i)=>`<div class="correction">
   <div><del>${esc(issue.original)}</del>${icon('arrow')}<ins>${esc(issue.replacement)}</ins></div>
   <p>${esc(issue.reason)}</p>${editable?`<button class="link" data-fix="${i}">Исправить ${icon('check')}</button>`:''}</div>`).join('')}</div>`
}
function writingClock(key,minutes){
 const control=$('#timer'),reset=$('#resetTimer')
 let timer=local(key)||{remaining:minutes*60}
 function tick(){
  const seconds=timeLeft(timer)
  if(!seconds&&timer.end){
   timer={remaining:0};local(key,timer)
   clearInterval(interval);interval=null
   notice('Время вышло. Текст сохранится как черновик.')
  }
  const label=timer.end?clock(seconds)+' · Пауза':!seconds?'Время вышло':seconds===minutes*60?'Запустить таймер · '+minutes+' мин':clock(seconds)+' · Продолжить'
  control.innerHTML=icon('time')+label
  control.disabled=!seconds
  reset.hidden=!timer.end&&seconds===minutes*60
 }
 function update(){
  clearInterval(interval);interval=null
  if(timer.end)interval=setInterval(tick,1000)
  tick()
 }
 listen('#timer',()=>{
  const remaining=timeLeft(timer)
  timer=timer.end?{remaining}:{end:Date.now()+remaining*1000}
  local(key,timer)
  update()
 })
 listen('#resetTimer',()=>{timer={remaining:minutes*60};local(key,null);update()})
 update()
}
async function writing(pid,id){
 const p=writeInfo(pid);setExam(p.exam)
 const route=serial
 const {versions,draft}=await api('writing',{pid})
 if(route!==serial)return
 const last=versions[0],key='w-'+state.user.cacheId+'-'+pid,cache=local(key)
 if(view==='review'){
  const idx=id?versions.findIndex(v=>v.id===Number(id)):0,v=versions[idx],before=versions[idx+1]
  if(!v)throw Error('Версия не найдена.')
  const issues=findIssues(v.body)
  const panel=(version,h)=>`<section class="card"><small>${h} · ${version.words} сл. · ${date(version.created)}</small><p class="pre" lang="en">${version===v?highlight(version.body,issues):esc(version.body)}</p></section>`
  main.innerHTML=back('К прогрессу','progress')+`<div class="row top"><h2>${p.title}</h2>${button('Доработать '+icon('edit'),'write/'+pid+'/'+v.id)}</div>
  <p>Версия ${versions.length-idx} · Локальная проверка по правилам. Она не оценивает смысл текста и не прогнозирует балл экзамена.</p>
  <div class="${before?'split':''}">${before?panel(before,'Предыдущая версия'):''}${panel(v,'Выбранная версия')}</div>
  ${issues.length?'<h2 class="sub">Проверьте эти места</h2>'+corrections(issues,false):''}
  <h2 class="sub">Рекомендации</h2><div class="stack">${renderReview(v.feedback)}</div>
  ${before?'<h2 class="sub">Изменения в проверке</h2><div class="card">'+v.feedback.map(f=>{const old=before.feedback.find(g=>g.title===f.title);return '<p>'+esc(f.title)+' — '+(!old?'новая проверка':old.status===f.status?'без смены статуса':f.status==='ok'?'замечание устранено':'стоит проверить')+'</p>'}).join('')+'</div>':''}
  <div class="sub">${button('Другие темы','practice/write','link')}</div>`
  return
 }
 const prev=versions.find(v=>v.id===Number(id))
 const fresh=cache&&cache.at>(draft?.updated||last?.created||0)&&(!draft||cache.version===draft.updated)
 const content=fresh?cache.body:draft?.body??prev?.body??''
 main.innerHTML=back('К темам','practice/write')+`<div class="row top"><h2>${p.title}</h2><div class="timerBox"><button class="link" id="timer"></button><button id="resetTimer">Сбросить</button></div></div>
 <div class="split"><section class="card instruction"><span class="tag Writing">${examName(exam)} · ${label(p)}</span>
 <p class="pre" lang="en">${esc(p.prompt)}</p><details><summary>Как проверить себя</summary><ul>${p.checklist.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul></details>
 ${last?'<p>'+button('Последний разбор','review/'+pid,'link')+'</p>':''}</section>
 <section class="card editor"><div class="row"><h3>Ваш ответ</h3><small id="saved"></small></div>
 <textarea lang="en" aria-label="Ваш ответ" maxlength="12000" id="body" placeholder="Start writing here…">${esc(content)}</textarea>
 <div class="meter targetBar"><i></i></div>
 <div class="row"><b id="words"></b><button class="btn" id="submit">Проверить ${icon('arrow')}</button></div>
 <small>Подсказки по отдельным правилам английского. Смысл ответа и балл не оцениваются.</small>
 <div id="issues"></div></section></div>`
 const field=$('#body')
 let dirty=!!fresh||(!draft&&!!prev),wait,pending=Promise.resolve(),draftVersion=draft?.updated??null
 const timerKey='timer-'+key,changes=$('#issues')
 const count=()=>{
  const words=countWords(field.value)
  $('#words').textContent=words+(p.exam==='IELTS'?' / 250 слов':' сл.')
  $('.targetBar i').style.width=Math.min(100,words/(p.exam==='IELTS'?250:100)*100)+'%'
  const body=field.value,issues=findIssues(body)
  changes.innerHTML=issues.length?`<h3>Можно исправить · ${issues.length}</h3>${corrections(issues,true)}`:''
  changes.querySelectorAll('[data-fix]').forEach(el=>el.onclick=()=>{
   const it=issues[Number(el.dataset.fix)]
   const fixed=rewrite(body,[it])
   if(fixed.length>field.maxLength){notice('Сначала сократите текст.');return}
   const selection=it.start+it.replacement.length
   field.value=fixed
   field.focus()
   field.setSelectionRange(selection,selection)
   field.dispatchEvent(new Event('input'))
   const undo=document.createElement('button')
   undo.className='link undo'
   undo.textContent='Отменить исправление'
   undo.onclick=()=>{field.value=body;field.focus();field.dispatchEvent(new Event('input'))}
   changes.prepend(undo)
  })
 }
 function save(){
  clearTimeout(wait)
  pending=pending.catch(()=>{}).then(async()=>{
   if(!dirty)return
   const body=field.value
   const response=await api('draft',{pid,body,version:draftVersion})
   draftVersion=response.updated
   if(field.value!==body)local(key,{body:field.value,at:Date.now(),version:draftVersion})
   if(field.value===body){dirty=false;local(key,null);saved('Сохранено')}
  })
  return pending
 }
 flush=save
 count();saved(fresh?'Восстановлено':draft?'Сохранено':'Черновик')
 if(prev&&draft&&prev.body!==draft.body)notice('Сохранённый черновик открыт вместо старой версии, чтобы не потерять правки.')
 field.oninput=()=>{
  count();dirty=true;local(key,{body:field.value,at:Date.now(),version:draftVersion});saved('Сохранение…')
  clearTimeout(wait);wait=setTimeout(()=>save().catch(err=>{saved('Не отправлено');notice(err.message)}),450)
 }
 listen('#submit',async()=>{
  const el=$('#submit');el.disabled=true;field.readOnly=true
  try{await save();await api('submit',{pid,body:field.value,version:draftVersion});local(key,null);local(timerKey,null);if(route===serial){flush=null;go('review/'+pid)}}
  finally{el.disabled=false;field.readOnly=false}
 })
 writingClock(timerKey,exam==='IELTS'?40:7)
}
function library(id){
 const notes=[
 ['facts','Reading','False или Not Given?','Ищите прямое противоречие. Если автор говорит, что магазин открывается в девять, утверждение «открывается в восемь» ложно. Если указано только время закрытия, время открытия неизвестно.','The station opened in July.','«It opened in May» — False. «It cost more than expected» — Not Given. Подчеркните слово, которое делает ответ проверяемым.','start/lakes'],
 ['context','Reading','Значение слова из контекста','Прочитайте предложение до и после незнакомого слова. Сначала попробуйте заменить его простым английским синонимом. Затем проверьте, сохраняется ли смысл.','When the wind stopped, the boat remained stationary.','Если ветер прекратился, лодка могла остановиться. Подставьте still и перечитайте предложение.','start/seeds'],
 ['opinion','Writing','Как построить абзац эссе','Сформулируйте одну мысль, объясните причину и приведите конкретный пример. Последняя фраза должна связывать пример с позицией автора.','Remote work can expand access to jobs. A designer in a small town can now apply to firms hundreds of miles away.','Уточните, как это влияет на роль крупных городов. Удалите общие фразы, которые подошли бы к любой теме.','write/ielts-remote-work'],
 ['mail','Writing','Вежливая просьба в письме','Назовите причину обращения, объясните последствия и предложите адресату следующий шаг. Проверьте каждый пункт инструкции отдельно.','Could we move one meeting a month to a weekday evening?','Вместо общего «Please help me» предложен конкретный вариант. Проверьте обращение и подпись.','write/toefl-club-schedule']]
 const quizzes={
  facts:['The museum reopened on Friday. Проверяем «The museum reopened in June.»',['True','False','Not Given'],2,'Известен только день недели. Месяц открытия не указан.'],
  context:['The fabric was fragile and tore at the slightest touch. Что значит fragile?',['Легко повредить','Трудно согнуть','Ярко окрашенный'],0,'Tore at the slightest touch показывает, что ткань рвалась от малейшего прикосновения.'],
  opinion:['Online classes reduce travel costs. Какой пример напрямую поддерживает мысль?',['My laptop has a large screen.','Last term I saved $90 on bus fares by studying online.','Our classes start early.'],1,'Во втором варианте показана конкретная экономия на поездках.'],
  mail:['Как вежливо предложить изменить время встречи?',['You must change the time.','Could we meet at 3 pm instead?','I dislike mornings.'],1,'Вопрос с could звучит вежливо и предлагает конкретное время.']
 }
 const memory='lessons-'+state.user.cacheId
 const passed=new Set(local(memory)||[])
 main.innerHTML=title('Материалы',false)+`<div class="row sub"><p>Откройте правило, разберите пример и проверьте себя.</p><b id="learned"></b></div>
 <div class="stack">${notes.map(([key,skill,t,a,q,z,dest])=>{
  const [question,options]=quizzes[key]
  return `<details class="card lesson" ${id===key?'open':''}>
   <summary><span class="tag ${skill}">${skill}</span> ${t} <span class="studied" data-key="${key}"></span></summary>
   <p>${a}</p><blockquote>${q}</blockquote><p>${z}</p>
   <section class="quiz" data-quiz="${key}"><h3>Проверьте себя</h3><p>${question}</p>
    <div class="opts stack">${options.map((option,i)=>`<button aria-pressed="false" data-opt="${i}"><i></i>${option}</button>`).join('')}</div>
    <p role="status"></p>
   </section>${button('Перейти к заданию '+icon('arrow'),dest,'link')}</details>`
 }).join('')}</div>`
 function badges(){
  $('#learned').textContent='Пройдено · '+passed.size+' / '+notes.length
  document.querySelectorAll('.studied').forEach(el=>el.innerHTML=passed.has(el.dataset.key)?icon('check'):'')
 }
 badges()
 document.querySelectorAll('.quiz').forEach(el=>{
  const name=el.dataset.quiz
  const [,,correct,explanation]=quizzes[name]
  const buttons=el.querySelectorAll('[data-opt]')
  buttons.forEach(b=>b.onclick=()=>{
   const ok=Number(b.dataset.opt)===correct
   const msg=el.querySelector('[role=status]')
   buttons.forEach(o=>o.setAttribute('aria-pressed',String(b===o)))
   el.classList.toggle('miss',!ok)
   msg.className=ok?'good':'bad'
   msg.textContent=ok?'Верно! '+explanation:'Попробуйте ещё раз. Сверьтесь с правилом выше.'
   enter(msg,0,4,0,180)
   if(ok){passed.add(name);local(memory,[...passed]);badges()}
  })
 })
 if(id)requestAnimationFrame(()=>$('.lesson[open]')?.scrollIntoView({block:'start'}))
}
function setExam(e){exam=localStorage.exam=e}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-exam]')
 if(btn&&btn.dataset.exam!==exam){setExam(btn.dataset.exam);load('exam')}
})
let previous='',firstLoad=true
async function load(reason){
 const version=++serial,old=view
 const [page,id,rev]=location.hash.slice(1).split('/'),next=page||'home'
 const different=location.hash!==previous
 const lastY=scrollY
 const oldSwitch=$('.switch [aria-pressed="true"]')?.getBoundingClientRect()
 clearInterval(interval);interval=null;modal.close()
 main.setAttribute('aria-busy','true')
 try{
  if(flush){const save=flush;flush=null;try{await save()}catch(e){notice(e.message)}}
  const data=await api('state')
  if(version!==serial)return
  state=data
  view=next
  shell()
  if(view==='practice')practice(id)
  else if(view==='progress')progress()
  else if(view==='library')library(id)
  else if(view==='start')start(id)
  else if(view==='read'){const a=await api('attempt',{id:Number(id)});if(version===serial)reading(a)}
  else if(view==='write'||view==='review')await writing(id,rev)
  else home()
  if(version!==serial)return
  const dir=Math.sign(navIndex(view)-navIndex(old))||((old==='practice'&&view==='practice')?(id==='write'?1:-1):0)
  if(different||firstLoad)window.scrollTo(0,0)
  else window.scrollTo(0,lastY)
  if(firstLoad)enter($('header'),0,-10,0,420)
  if(oldSwitch&&reason==='exam'&&!reduce.matches){
   const to=$('.switch [aria-pressed="true"]')
   if(to)to.animate([{transform:`translateX(${oldSwitch.x-to.getBoundingClientRect().x}px)`},{transform:'translateX(0)'}],{duration:250,easing:'ease-out'})
  }
  const children=[...main.children].filter(el=>reason!=='exam'||!el.classList.contains('heading'))
  children.slice(0,9).forEach((el,i)=>{
   if(getComputedStyle(el).display==='none')return
   enter(el,dir*16,dir?2:12,Math.min(i,5)*(firstLoad?60:28),firstLoad?490:300)
  })
  if(view==='practice')document.querySelectorAll('.catalogue').forEach((card,i)=>enter(card,0,8,i*34,260))
  if(different&&!firstLoad)main.focus({preventScroll:true})
  const h=main.querySelector('h1,h2')
  document.title=(h?.textContent||'Подготовка к экзаменам')+' · Luma'
  previous=location.hash
  firstLoad=false
 }catch(e){
  if(version!==serial)return
  main.innerHTML='<div class="card intro"><h2>Не удалось открыть занятие</h2><p>'+esc(e.message)+'</p><button class="btn" id="retry">Повторить</button></div>'
  listen('#retry',()=>load())
 }finally{if(version===serial)main.removeAttribute('aria-busy')}
}
window.addEventListener('hashchange',load)
window.addEventListener('online',()=>sync().catch(err=>notice(err.message)))
load()
