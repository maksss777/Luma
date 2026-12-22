import {levelRows,levelPicker,vocabulary} from './dashboard.mjs'
import {enter,glide,changeQuestion,countUp,cascade,rotate,followFocus,spread,slide,scrollTo} from './motion.mjs'
import {renderVisual} from './task1.mjs'
import {taskNames,durations,targets,sentenceBoard,sentenceAnswer} from './writing-formats.mjs'
import {diagram,formatTile,formatArt} from './diagrams.mjs'
import {readingBand,recentReading,maximum,writingBand} from './scores.mjs'
import {week,streak,filterSets,rewrite,timeLeft,findIssues} from './learn.mjs'
import {prompts,countWords,renderReview} from './writing.mjs'
import {t,count,setLang,getLang,locale,weekdays,nameOf} from './i18n.mjs'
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
 moon:'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z',
 goal:'M22 12a10 10 0 1 1-10-10m6 10a6 6 0 1 1-6-6m0 6L22 2m-5 5V3m0 4h4',
 check:'m4 12 5 5 11-11',close:'M6 6l12 12M6 18 18 6',flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5'
}
const icon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const date=ms=>new Date(ms).toLocaleDateString(locale(),{day:'numeric',month:'short'})
const clock=s=>[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
const examName=e=>e==='IELTS'?'IELTS Academic':'TOEFL iBT'
let exam=localStorage.exam==='TOEFL'?'TOEFL':'IELTS',state,view='',interval,flush=null,serial=0,toastTimer,readingTab='read'
const readers=()=>state.catalog.filter(x=>x.exam===exam)
const writers=()=>prompts.filter(x=>x.exam===exam)
const readInfo=id=>state.catalog.find(x=>x.id===id)
const writeInfo=id=>prompts.find(x=>x.id===id)
setLang(localStorage.lang)
document.documentElement.dataset.exam=exam
function paintTheme(){
 const dark=document.documentElement.dataset.theme==='dark',text=dark?t('Светлая тема'):t('Тёмная тема')
 $('#theme').innerHTML=icon(dark?'sun':'moon')
 for(const k of ['aria-label','title'])$('#theme').setAttribute(k,text)
 $('meta[name=theme-color]').content=dark?'#121317':'#ffffff'
}
function applyLang(){
 document.documentElement.lang=getLang()
 $('nav').setAttribute('aria-label',t('Навигация'))
 $('nav').innerHTML=''
 for(const k of ['aria-label','title'])$('#favs').setAttribute(k,t('Избранное'))
 const other=getLang()==='en'?'ru':'en',lang=$('#lang')
 lang.textContent=other.toUpperCase()
 lang.lang=other
 for(const k of ['aria-label','title'])lang.setAttribute(k,other==='en'?'English version':'Русская версия')
 paintTheme()
 const loading=$('#main .skeleton')
 if(loading)loading.textContent=t('Загружаем занятия…')
}
applyLang()
function notice(msg){$('#toast').textContent=t(msg);clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',4400)}
async function api(route,body={}){
 const res=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).catch(()=>{throw Error(t('Нет связи с локальным сервером. Проверьте запуск Luma.'))})
 const v=await res.json()
 if(!res.ok)throw Error(t(v.error))
 return v
}
function listen(id,fn,ev='click'){const el=$(id);if(el)el.addEventListener(ev,e=>{e.preventDefault();Promise.resolve().then(()=>fn(e)).catch(err=>notice(err.message))})}
const go=hash=>{if(location.hash==='#'+hash)load();else location.hash=hash}
const button=(text,h,c='btn')=>`<a class="${c}" href="#${h}">${text}</a>`
const back=(text=t('К тренировкам'),dest='practice')=>button(icon('back')+text,dest,'back')
function pop(title,html){
 modal.innerHTML=`<div class="row"><h2>${title}</h2><button class="round" id="close" aria-label="${t('Закрыть')}">${icon('close')}</button></div>${html}`
 listen('#close',()=>modal.close())
 modal.showModal()
}
modal.addEventListener('click',e=>{if(e.target===modal&&(e.offsetX<0||e.offsetY<0))modal.close()})
const title=label=>`<div class="row heading"><h1>${label}</h1></div>`
// Tasks replace the site header with their own bar, so nothing competes with the text.
const taskbar=(name,detail,dest,tools)=>`<div class="taskbar"><a class="exit" href="#${dest}" aria-label="${dest==='practice'?t('К тренировкам'):t('К темам')}" title="${dest==='practice'?t('К тренировкам'):t('К темам')}">${icon('back')}</a>
 <div class="taskTitle"><small>${detail}</small><h2>${name}</h2></div><div class="taskTools">${tools}</div></div>`
const pages=['home','practice','progress','library']
function navIndex(v){return pages.includes(v)?pages.indexOf(v):1}
function moveNav(){
 const entry=$('nav .active')
 if(!entry?.offsetWidth)return
 $('nav').style.setProperty('--left',entry.offsetLeft+'px')
 $('nav').style.setProperty('--width',entry.offsetWidth+'px')
}
window.addEventListener('resize',moveNav)
document.fonts.ready.then(moveNav)
function shell(){
 const menu=[['home',t('Обзор')],['book',t('Практика')],['chart',t('Прогресс')],['library',t('Материалы')]]
 if(!$('nav a'))$('nav').innerHTML=menu.map(([k,t],i)=>button(icon(k)+`<span>${t}</span>`,pages[i],'navItem')).join('')
 document.querySelectorAll('nav a').forEach((el,i)=>{
  const active=i===navIndex(view)
  el.classList.toggle('active',active)
  if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')
 })
 moveNav()
 if(!$('#exams button'))$('#exams').innerHTML=['IELTS','TOEFL'].map(e=>`<button data-exam="${e}" title="${examName(e)}">${e}</button>`).join('')
 document.querySelectorAll('button[data-exam]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.exam===exam)))
 const me=state.user
 $('#profile').setAttribute('aria-label',me.login?me.name:t('Войти'))
 $('#profile').title=me.login?me.name:t('Войти')
 $('#profile').innerHTML=`<span class="avatar">${me.login?esc(me.name[0].toUpperCase()):icon('user')}</span><b>${me.login?esc(me.name):t('Войти')}</b>`
 updateBookmarks()
}
function updateBookmarks(){
 $('#favs').innerHTML=`${icon('bookmark')}<b>${state.favorites.length}</b>`
 $('#favs').classList.toggle('has',state.favorites.length>0)
}
function pin(id){
 const yes=state.favorites.includes(id),text=yes?t('Убрать из избранного'):t('В избранное')
 return `<button data-pin="${id}" class="ico pin" aria-pressed="${yes}" title="${text}" aria-label="${text}">${icon('bookmark')}</button>`
}
listen('#favs',favorites)
function favorites(){
 pop(t('Избранное'),state.favorites.length?`<div class="favorites">${state.favorites.map(id=>{
  const r=readInfo(id),p=r||writeInfo(id)
  if(!p)return ''
  return `<div class="row">${button(`<small>${p.exam} · ${r?'Reading':'Writing'}</small><b>${nameOf(p)}</b>`,(r?'start/':'write/')+id,'favorite')}${pin(id)}</div>`
 }).join('')}</div>`:`<p>${t('Сохраняйте задания значком закладки. Здесь соберутся темы обоих экзаменов.')}</p>${button(t('К заданиям')+' '+icon('arrow'),'practice')}`)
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
  updateBookmarks()
  if(modal.open)favorites()
  else notice(on?t('Добавлено в избранное'):t('Убрано из избранного'))
  $('#sets')?.dispatchEvent(new Event('bookmarks'))
 }catch(err){notice(err.message)}finally{el.disabled=false}
})
function activity(){
 const logs=events(),goal=state.user.goal,{days,total}=week(logs),pct=Math.min(Math.round(total*100/goal),100)
 const series=streak(logs)
 return `<section class="week panel">
 <div class="row"><h3>${t('Цель на неделю')}</h3><button class="ico" id="goal" aria-label="${t('Изменить цель')}" title="${t('Изменить цель')}">${icon('edit')}</button></div>
 <div class="goalRow"><div class="ring" role="img" aria-label="${t('Выполнено {pct}%',{pct})}" style="--share:${pct/100}"><b>${pct}%</b></div>
 <div class="goalNumbers"><b>${total}</b><span>/ ${count(goal,'занятие')}</span></div></div>
 <div class="days">${days.map((d,i)=>`<button data-day="${i}" class="${d.lessons.length?'done':''} ${d.today?'today':''}" aria-label="${date(d.date)} · ${count(d.lessons.length,'занятие')}"><span>${weekdays()[i]}</span><b>${d.lessons.length?icon('check'):d.date.getDate()}</b></button>`).join('')}</div>
 <div class="series${series?' lit':''}">${icon('flame')}${series?t('{n} подряд',{n:count(series,'день')}):t('Начните серию')}</div></section>`
}
function bindDays(){
 const {days}=week(events())
 document.querySelectorAll('[data-day]').forEach(el=>el.onclick=()=>{
  const d=days[+el.dataset.day]
  pop(date(d.date),d.lessons.length?history(d.lessons):`<p>${t('На этот день пока нет завершённых занятий.')}</p>${button(t('Выбрать тренировку'),'practice')}`)
  modal.querySelectorAll('a').forEach(a=>a.onclick=()=>modal.close())
 })
 bindGoal()
}
function inProgress(p){
 const current=state.attempts.find(a=>!a.finished&&a.rid===p.id)
 if(current)return 'read/'+current.id
 return state.drafts.some(d=>d.pid===p.id)?'write/'+p.id:null
}
function destination(p){return inProgress(p)||(p.kind?'write/':'start/')+p.id}
// Per-level totals for both skills, shared by the level picker and the progress page.
function skillStats(){
 const completed=new Set(events().map(e=>e.item.id))
 return [['read','Reading',readers()],['write','Writing',writers()]].map(([tab,name,items])=>({
  tab,name,total:items.length,done:items.filter(p=>completed.has(p.id)).length,
  levels:levelsCEFR.map(name=>{
   const group=items.filter(p=>p.level===name)
   return {name,total:group.length,done:group.filter(p=>completed.has(p.id)).length,open:group.some(inProgress)}
  })
 }))
}
function openTasks(tab,filters){
 catalogueFilters.set(exam+tab,filters)
 go('practice/'+tab)
}
const taskMeta=(p,free)=>`<div class="meta"><span>${p.kind?taskNames[p.kind]+' · '+taskHint(p):t('{n} вопросов',{n:5})}</span><span>${icon('time')}${free?t('Без таймера'):t('{n} мин',{n:p.kind?durations[p.kind]:10})}</span></div>`

// The panel beside the levels shows what to take next at the chosen level.
function upNext(tab,level,featured){
 const isR=tab==='read',seen=new Set(events().map(e=>e.item.id))
 const group=(isR?readers():writers()).filter(p=>p.level===level)
 const open=group.filter(inProgress),rest=group.filter(p=>!open.includes(p))
 const ranked=[...open,...rest.filter(p=>!seen.has(p.id)),...rest.filter(p=>seen.has(p.id))]
 const p=featured||ranked[0],active=inProgress(p)
 const free=isR&&active&&!state.attempts.find(x=>x.rid===p.id&&!x.finished)?.deadline
 const root=$('#upnext')
 root.className='upnext '+(isR?'rc':'wc')
 root.innerHTML=`${formatArt(p)}<div class="nextTask"><div class="row"><small>${active?t('Продолжить занятие'):featured?t('Практика дня'):isR?t('Работа с текстом'):t('Письменная практика')}</small>${pin(p.id)}</div>
  <h2>${esc(nameOf(p))}</h2><div class="nextMeta"><span class="level">${level}</span>${taskMeta(p,free)}</div>
  ${button((active?t('Продолжить'):seen.has(p.id)?t('Повторить'):t('Начать практику'))+icon('arrow'),destination(p),'btn primary')}</div>
 <div class="queued">${ranked.filter(x=>x!==p).slice(0,3).map(x=>button(`${formatTile(x)}<strong>${esc(nameOf(x))}</strong>${icon('arrow')}`,destination(x),'line')).join('')}
 <button class="link" id="wholeLevel">${t('Все задания')} · ${isR?'Reading':'Writing'} ${level} ${icon('arrow')}</button></div>`
 listen('#wholeLevel',()=>openTasks(tab,{level}))
}
let picked=null
function drawLevels(){
 levelPicker($('#levels'),skillStats(),picked,(tab,level)=>{
  picked=[tab,level]
  upNext(tab,level)
  $('#upnext').querySelectorAll(':scope>*').forEach((el,i)=>enter(el,22,0,i*50,360))
  cascade([$('#upnext h2')])
 })
}

function home(){
 const sets=readers(),works=writers(),logs=events(),running=sets.find(inProgress),draft=works.find(inProgress)
 const choose=group=>group.find(p=>!logs.some(x=>x.item.id===p.id))||group[new Date().getDay()%group.length]
 const featured=running||draft||choose(sets)
 const due=state.queue.filter(x=>x.exam===exam&&x.due&&x.due<=Date.now())
 const resume=logs.filter(x=>x.item.exam===exam)
 const practiceTips=exam==='IELTS'?[['facts',t('False или Not Given?')],['opinion',t('Как построить абзац эссе')]]:[['context',t('Значение слова из контекста')],['mail',t('Вежливая просьба в письме')]]
 const today=new Date().toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long'})
 const greeting=state.user.login?t('Привет, {name}!',{name:esc(state.user.name)}):t('Добро пожаловать!')
 const dateline=`<p class="dateline">${examName(exam)} · ${today}</p>`
 const skills=skillStats().map(line=>button(`${icon(line.tab==='read'?'book':'edit')}${line.name}<small>${line.done} / ${line.total}</small>`,'practice/'+line.tab,'skill '+(line.tab==='read'?'rc':'wc')))
 const formats=[...new Set([...sets.map(p=>p.format),...works.map(p=>taskNames[p.kind])])]
 const deck=`<div class="segments">${[t('Все'),'Reading','Writing'].map((tag,i)=>`<button aria-pressed="${i===0}" data-mode="${i}">${tag}</button>`).join('')}</div>`
 const sections={
  welcome:`<section class="hero welcome">${dateline}<h1>${greeting} <span>${t('Потренируем')} ${skills[0]} ${t('или')} ${skills[1]}?</span></h1>${deck}<div id="suggestions" class="fan"></div></section>`,
  intro:`<section class="hero intro">${dateline}<h1>${greeting} <span>${t('Сегодня в практике')}</span><em aria-hidden="true" lang="en">${esc(formats[0])}</em></h1>
   <div class="skills">${skills.join('')}</div><div id="levels"></div></section>`,
  levels:`<section class="panel levels"><h2>${t('Пройдено по уровням')}</h2><div id="levels"></div></section>`,
  next:'<section id="upnext" aria-live="polite"></section>',
  due:due.length?button(icon('time')+`<b>${t('Пора повторить')} · ${count(due.length,'навык')}</b>`+icon('arrow'),'progress','reminder'):'',
  picks:`<section class="picks panel"><div class="row"><h2>${t('Подборка заданий')}</h2>${deck}</div><div id="suggestions" class="rows"></div></section>`,
  week:activity(),
  word:'<section class="vocabulary"></section>',
  tips:`<div class="tips">${practiceTips.map(([key,text],i)=>button(`<small>${i?'Writing':'Reading'} · ${t('Материалы')}</small><b>${text}</b>${icon('arrow')}${formatArt({format:lessonFormat[key]})}`,'library/'+key,'guide '+(i?'wc':'rc'))).join('')}</div>`,
  formats:examFormats(sets,works),
  recent:resume.length?`<section class="recent panel"><div class="row"><h2>${t('Последние занятия')}</h2>${button(t('Вся история')+' '+icon('arrow'),'progress','link')}</div>${history(resume.slice(0,4))}</section>`:''
 }
 // Each exam has its own front page: other sections, another order and another accent.
 const order=exam==='IELTS'?['welcome','due','levels','next','week','formats','word','tips','recent']
  :['intro','next','due','formats','picks','week','word','tips','recent']
 main.innerHTML=`<div class="dash">${order.map(name=>sections[name]).join('')}</div>`
 rotate(main.querySelector('.intro em'),formats)
 followFocus(main.querySelector('.loop>div'))
 picked=[featured.kind?'write':'read',featured.level]
 drawLevels()
 upNext(...picked,featured)
 vocabulary($('.vocabulary'),icon)
 suggestions(sets,works,featured,resume)
 main.querySelectorAll('[data-format]').forEach(el=>el.onclick=()=>openTasks(el.dataset.tab,{category:el.dataset.format}))
 bindDays()
}
function examFormats(sets,works){
 const tile=(tab,name,items,copy)=>`<button class="format" data-tab="${tab}" data-format="${esc(name)}"${copy?' tabindex="-1" aria-hidden="true"':''}>${formatArt(items[0])}<b>${esc(name)}</b><small>${tab==='read'?'Reading':'Writing'} · ${count(items.length,tab==='read'?'текст':'тема')}</small></button>`
 const row=copy=>[...Map.groupBy(sets,p=>p.format)].map(([name,items])=>tile('read',name,items,copy)).join('')+[...Map.groupBy(works,p=>taskNames[p.kind])].map(([name,items])=>tile('write',name,items,copy)).join('')
 // The IELTS row scrolls by itself, so it is drawn twice to close the loop.
 const loop=exam==='IELTS'
 return `<section class="formats${loop?' loop':''}"><h2>${t('Форматы экзамена')}</h2><div>${row()}${loop?row(true):''}</div></section>`
}
function suggestions(sets,works,featured,logs){
 const completed=new Set(logs.map(x=>x.item.id))
 function pick(group){
  const pool=group.filter(p=>p!==featured)
  const fresh=pool.filter(p=>!completed.has(p.id))
  const byType=(fresh.length>=6?fresh:pool).map(p=>({...p,category:p.kind||p.format}))
  return interleave(byType).slice(0,6)
 }
 const reading=pick(sets),writing=pick(works)
 const groups=[reading.slice(0,3).flatMap((p,i)=>[p,writing[i]]).filter(Boolean),reading,writing]
 const tabs=document.querySelectorAll('[data-mode]')
 function show(index){
  const active=$('.segments [aria-pressed=true]'),prev=active.getBoundingClientRect(),from=Number(active.dataset.mode)
  tabs.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
  glide(tabs[index],prev)
  $('#suggestions').innerHTML=groups[index].map(p=>`<div class="pick ${p.kind?'wc':'rc'}">
   ${button(`${formatArt(p)}<span class="pickText"><b>${esc(nameOf(p))}</b><small>${p.kind?'Writing':'Reading'} · ${esc(p.kind?label(p):p.format)}</small></span>
    <span class="pickMeta"><span class="level">${p.level}</span>${t('{n} мин',{n:p.kind?durations[p.kind]:10})}</span>`,destination(p),'taskLink')}${pin(p.id)}</div>`).join('')
  const dx=Math.sign(index-from)*26
  ;[...$('#suggestions').children].forEach((el,i)=>enter(el,dx,dx?0:14,i*45,420))
 }
 tabs.forEach((el,i)=>el.onclick=()=>show(i))
 show(0)
}
const label=p=>taskNames[p.kind] + (p.kind==='discussion'?'':' · '+p.format.replace('Build a sentence: ',''))
const taskHint=p=>({
 report:t('От 150 слов'), essay:t('От 250 слов'), email:t('3 пункта'),
 discussion:t('Ориентир — 100 слов'), sentence:t('1 предложение')
})[p.kind]

// Show a mix of task families before the learner narrows the catalogue.
function interleave(items){
 const groups=[...Map.groupBy(items,p=>p.category).values()]
 const result=[]
 for(let i=0;result.length<items.length;i++){
  for(const group of groups)if(group[i])result.push(group[i])
 }
 return result
}

const levelsCEFR=['A1','A2','B1','B2','C1','C2']
const catalogueFilters=new Map()
const noFilters={query:'',level:'',category:'',type:'',filter:'all'}
function practice(tab){
 readingTab=tab==='write'?'write':'read'
 const isR=readingTab==='read',done=events()
 const filterKey=exam+readingTab
 const group=interleave((isR?readers():writers()).map(p=>({
  ...p,title:nameOf(p),topic:p.topic&&t(p.topic),
  category:isR?p.format:taskNames[p.kind],
  types:isR?p.types:[p.format.replace('Build a sentence: ','')]
 })))
 const chips=(name,items)=>items.map(([value,text])=>`<button data-set="${name}" data-value="${esc(value)}">${esc(text)}</button>`).join('')
 const categories=[...Map.groupBy(group,p=>p.category)].map(([name,items])=>`<button data-set="category" data-value="${esc(name)}">${formatTile(items[0])}<span>${esc(name)}</span><small>${items.length}</small></button>`).join('')
 main.innerHTML=`<div class="row heading catalogTop"><h1>${t('Практика')}</h1><div class="tabs">${button(icon('book')+'Reading','practice/read','rc'+(isR?' active':''))}${button(icon('edit')+'Writing','practice/write','wc'+(isR?'':' active'))}</div>
 <button class="btn soft" id="random">${icon('star')}${t('Случайная тема')}</button></div>
 <div class="catalogue ${isR?'rc':'wc'}">
 <section class="filters" aria-label="${t('Фильтр заданий')}">
  <div class="finder"><label class="search">${icon('search')}<input type="search" placeholder="${t('Поиск по темам')}" aria-label="${t('Поиск по темам')}" id="query"></label>
  <div class="levelPick" role="group" aria-label="${t('Уровень')}">${chips('level',[['',t('Все')],...levelsCEFR.map(l=>[l,l])])}</div>
  <select id="type" aria-label="${t('Формат')}"></select></div>
  <div class="kinds" role="group" aria-label="${t('Тип задания')}"><button data-set="category" data-value=""><span class="artTile">${icon('list')}</span><span>${t('Все типы заданий')}</span><small>${group.length}</small></button>${categories}</div>
 </section>
 <section class="results"><div class="row resultsCount"><b id="found" aria-live="polite"></b><button class="link" id="reset">${t('Сбросить фильтры')}</button>
  <div class="chips" role="group" aria-label="${t('Статус')}">${chips('filter',[['all',t('Все')],['new',t('Новые')],['open',t('В процессе')],['done',t('Пройденные')],['favorites',t('Избранное')]])}</div></div>
 <div class="cards" id="sets"></div>
 <button class="btn soft" id="more">${t('Ещё задания')}${icon('down')}</button></section></div>`
 const activeIds=group.filter(inProgress).map(p=>p.id)
 const doneIds=done.map(e=>e.item.id)
 const f={...noFilters,...catalogueFilters.get(filterKey)}
 let matching=[],limit=16
 const categoryItems=()=>group.filter(p=>!f.category||p.category===f.category)
 function rebuildTypes(){
  const types=[...new Set(categoryItems().flatMap(p=>p.types))].sort()
  if(!types.includes(f.type))f.type=''
  $('#type').innerHTML=`<option value="">${isR?t('Все типы вопросов'):t('Все форматы')}</option>`+types.map(v=>`<option>${esc(v)}</option>`).join('')
  $('#type').value=f.type
  $('#type').hidden=types.length<2
 }
 function render(){
  $('#sets').innerHTML=matching.slice(0,limit).map(p=>{
   const active=inProgress(p),result=done.find(e=>e.item.id===p.id)
   const status=active?isR?t('В процессе'):t('Есть черновик'):result?t('Последний результат · {r}',{r:result.result}):''
   return `<article class="task${active?' open':result?' done':''}">${button(`${formatArt(p)}<span class="subject"><b>${esc(p.title)}</b><small>${esc(p.category)} · ${esc(isR?p.topic:p.types[0])}</small></span>
    <span class="taskFoot"><span class="level">${p.level}</span><span class="status">${status||t('{n} мин',{n:isR?10:durations[p.kind]})}</span><span class="go">${icon('arrow')}</span></span>`,destination(p),'taskLink')}${pin(p.id)}</article>`
  }).join('')||`<div class="empty">${t('Нет подходящих заданий.')}</div>`
  $('#random').disabled=!matching.length
  $('#more').hidden=limit>=matching.length
  $('#found').textContent=t('Найдено заданий · {n}',{n:matching.length})
 }
 function update(typing=false){
  catalogueFilters.set(filterKey,{...f})
  document.querySelectorAll('[data-set]').forEach(el=>el.setAttribute('aria-pressed',String(f[el.dataset.set]===el.dataset.value)))
  $('#reset').hidden=Object.keys(noFilters).every(k=>f[k]===noFilters[k])
  const eligible=categoryItems().filter(p=>(!f.level||p.level===f.level)&&(!f.type||p.types.includes(f.type)))
  matching=filterSets(eligible,f.query,f.filter,state.favorites,activeIds,doneIds)
  limit=16
  render()
  if(!typing)[...$('#sets').children].slice(0,10).forEach((el,i)=>enter(el,0,12,i*28,340))
 }
 listen('#reset',()=>{
  Object.assign(f,noFilters)
  $('#query').value=''
  rebuildTypes()
  update()
  $('#query').focus()
 })
 $('#query').oninput=e=>{f.query=e.target.value;update(true)}
 $('#type').onchange=e=>{f.type=e.target.value;update()}
 document.querySelectorAll('[data-set]').forEach(el=>el.onclick=()=>{
  f[el.dataset.set]=el.dataset.value
  if(el.dataset.set==='category')rebuildTypes()
  update()
 })
 $('#sets').addEventListener('bookmarks',()=>{if(f.filter==='favorites')update(true)})
 listen('#more',()=>{
  const from=limit
  limit+=16;render()
  const added=[...$('#sets').children].slice(from)
  added.forEach((row,i)=>enter(row,0,14,Math.min(i,7)*30))
  added[0]?.querySelector('a')?.focus({preventScroll:true})
 })
 $('#query').value=f.query
 rebuildTypes()
 update()
 listen('#random',()=>{if(matching.length)go(destination(matching[Math.floor(Math.random()*matching.length)]))})
}

function account(signup=false){
 const u=state.user
 if(u.login){
  pop(t('Профиль'),`<h3>${esc(u.name)}</h3><p>${esc(u.login)}</p><p>${t('Профиль и занятия хранятся локально на этом компьютере.')}</p><button class="btn primary" id="logout">${t('Выйти')}</button>`)
  listen('#logout',async()=>{await sync();await api('logout');modal.close();go('home')})
  return
 }
 pop(signup?t('Создать профиль'):t('Войти в Luma'),`<p>${signup?t('Сохраним текущие занятия в новом профиле.'):t('Вход в локальный профиль на этом компьютере. Гостевые занятия не переносятся при входе.')}</p>
 <form id="auth">${signup?`<label>${t('Имя')}<input name="name" required maxlength="36" autocomplete="given-name"></label>`:''}
 <label>${t('Электронная почта')}<input name="email" type="email" required autocomplete="username"></label>
 <label>${t('Пароль')}<input name="password" type="password" required minlength="8" maxlength="128" placeholder="${t('Минимум 8 символов')}" autocomplete="${signup?'new':'current'}-password"></label>
 <small>${t('Для локальной версии используйте отдельный пароль. Письма не отправляются.')}</small><p class="err" role="alert"></p>
 <button class="btn primary">${signup?t('Зарегистрироваться'):t('Войти')}</button></form>
 <button id="change" class="link">${signup?t('У меня уже есть профиль'):t('Создать профиль')}</button>`)
 listen('#change',()=>account(!signup))
 listen('#auth',async e=>{
  try{await sync();await api(signup?'register':'login',Object.fromEntries(new FormData(e.target)));modal.close();go('home')}
  catch(err){$('.err').textContent=t(err.message)}
 },'submit')
}
listen('#profile',()=>account())
function events(){
 return [...state.attempts.filter(a=>a.finished).map(a=>({at:a.finished,item:readInfo(a.rid),tag:'Reading',score:a.score,result:a.score+' / 5 · '+readingBand(readInfo(a.rid).exam,a.score,5).toFixed(1)+' / '+maximum(readInfo(a.rid).exam),url:'read/'+a.id})),
 ...state.works.map(w=>({at:w.created,item:writeInfo(w.pid),tag:'Writing',result:t('{n} сл.',{n:w.words}),url:'review/'+w.pid+'/'+w.id}))].sort((a,b)=>b.at-a.at)
}
function bindGoal(){listen('#goal',()=>{
 pop(t('Цель на неделю'),`<p>${t('Один завершённый тест или одна проверенная версия текста считаются занятием.')}</p><form id="target"><label>${t('Количество занятий')}<input type="number" name="goal" min="1" max="14" required value="${state.user.goal}"></label><button class="btn primary">${t('Сохранить')}</button></form>`)
 listen('#target',async e=>{await api('goal',{goal:Number(e.target.goal.value)});modal.close();load()},'submit')
})}
function history(logs){
 return logs.length?`<div class="log">${logs.map(x=>button(`<i class="bullet ${x.tag}">${icon(x.tag==='Reading'?'book':'edit')}</i><span><strong>${nameOf(x.item)}</strong><small>${x.item.exam} · ${x.tag} · ${date(x.at)}</small></span><b>${x.result}</b>${icon('arrow')}`,x.url,'line')).join('')}</div>`:`<div class="empty">${t('Здесь появятся результаты завершённых занятий.')}</div>`
}
function queue(){
 const all=(state.queue||[]).filter(x=>x.exam===exam),pending=all.filter(x=>x.due)
 if(!all.length)return ''
 return `<section class="panel repeats"><h2>${t('Повторение ошибок')}</h2>
 <p class="muted">${t('Первая проверка через сутки, вторая — через три дня после успешной первой. Нужны два разных текста. Закрыто навыков: {n}.',{n:all.length-pending.length})}</p>
 ${pending.map(x=>{
 const due=x.due<=Date.now(),when=new Date(x.due).toLocaleString(locale(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
 return `<div class="row repeat${due?' due':''}"><div><b>${esc(t(x.name))}</b><small>${t('{n} из 2',{n:x.streak})} · ${due?t('Пора повторить'):when}</small></div>${!x.next?`<small>${t('Ждём новый пример')}</small>`:due?button(t('Начать')+' '+icon('arrow'),'start/'+x.next,'link'):button(t('Правило'),'library/'+(exam==='IELTS'?'facts':'context'),'link')}</div>`
 }).join('')}</section>`
}
const levels=lines=>`<section class="panel levels"><h2>${t('Пройдено по уровням')}</h2>${levelRows(lines)}</section>`
function progress(){
 const logs=events().filter(x=>x.item.exam===exam),rs=logs.filter(x=>x.tag==='Reading'),ws=logs.filter(x=>x.tag==='Writing')
 const pct=rs.length?Math.round(rs.reduce((s,x)=>s+x.score,0)/rs.length*20)+'%':'—'
 const unfinished=[...state.attempts.filter(a=>!a.finished&&readInfo(a.rid).exam===exam).map(a=>[readInfo(a.rid),'read/'+a.id]),...state.drafts.filter(d=>writeInfo(d.pid).exam===exam).map(d=>[writeInfo(d.pid),'write/'+d.pid])]
 main.innerHTML=title(t('Прогресс'))+`<div class="dash">
 <section class="figure rc"><h3>${t('Точность Reading')}</h3><strong>${pct}</strong><small>${t('Пройдено тестов · {n}',{n:rs.length})}</small>${button(t('К заданиям')+icon('arrow'),'practice/read','btn soft')}</section>
 <section class="figure wc"><h3>${t('Версии Writing')}</h3><strong>${ws.length}</strong><small>${t('Разных тем · {n}',{n:new Set(ws.map(x=>x.item.id)).size})}</small>${button(t('К темам')+icon('arrow'),'practice/write','btn soft')}</section>
 ${activity()}
 ${levels(skillStats())}
 <div class="aside"><section class="panel unfinished"><h2>${t('Незавершённые задания')}</h2>
 ${unfinished.map(([p,url])=>button(`<i class="bullet ${p.kind?'Writing':'Reading'}">${icon(p.kind?'edit':'book')}</i><span><strong>${nameOf(p)}</strong><small>${p.level} · ${p.kind?'Writing':'Reading'}</small></span>${icon('arrow')}`,url,'line')).join('')||`<p class="muted">${t('Нет незавершённых заданий.')}</p>${button(t('Выбрать тренировку')+icon('arrow'),'practice','link')}`}</section>
 ${queue()}</div>
 <section class="panel past"><h2>${t('История занятий')}</h2>${history(logs)}
 <p class="muted">${t('Цель общая для двух экзаменов. Точность включает повторные попытки. Пропуски считаются ошибками.')}</p></section></div>`
 main.querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>openTasks(el.dataset.tab,{level:el.dataset.level}))
 bindDays()
}
function start(id){
 const r=readInfo(id);setExam(r.exam)
 const active=inProgress(r)
 if(active){location.replace('#'+active);return}
 main.innerHTML=back()+`<section class="startCard rc"><div class="startInfo">${formatArt(r)}<small>${examName(exam)} · Reading</small><h1>${nameOf(r)}</h1>
 <dl><div><dt>${t('Уровень')}</dt><dd>${r.level}</dd></div><div><dt>${t('Вопросы')}</dt><dd>5</dd></div><div><dt>${t('Формат')}</dt><dd>${esc(r.format)}</dd></div></dl>
 <p>${t('Опирайтесь на текст. Следуйте инструкции каждого вопроса и соблюдайте ограничение по числу слов.')}</p>
 ${r.types.length>1?`<div class="introTopics">${r.types.map(type=>'<span>'+esc(type)+'</span>').join('')}</div>`:''}</div>
 <div class="startSide"><label class="check"><input id="timed" type="checkbox" checked> ${t('Таймер на 10 минут')}</label>
 <p>${t('После старта время идёт даже при закрытой вкладке. Когда оно истечёт, проверим сохранённые ответы. Снимите флажок для свободной тренировки.')}</p>
 <button class="btn primary" id="begin">${t('Начать')} ${icon('arrow')}</button></div></section>`
 listen('#begin',async()=>{
  const card=$('.startCard')
  card.classList.add('leaving')
  try{const a=await api('start',{rid:id,timed:$('#timed').checked});go('read/'+a.id)}
  catch(err){card.classList.remove('leaving');throw err}
 })
}
const cacheKey=id=>'luma-'+id
function local(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(cacheKey(k)));if(v===null)localStorage.removeItem(cacheKey(k));else localStorage.setItem(cacheKey(k),JSON.stringify(v))}catch{return null}}
async function sync(){if(flush)await flush()}
const saved=t=>{if($('#saved'))$('#saved').textContent=t}
function responseText(question, value) {
 if (value == null) return t('пропуск')
 if (!question.options) return esc(value)
 const indices = Array.isArray(value) ? value : [value]
 return indices.map(i=>esc(question.options[i])).join(' · ')
}

function questionFigure(q,id) {
 if (!q.labels) return ''
 const rows=q.labels.map((text,i)=>{
  const active=i===q.active?' class="focus"':''
  if(q.layout==='table'){
   const [label,clue='___']=text.split(' • ')
   return `<tr${active}><th>${esc(label)}</th><td>${esc(clue)}</td></tr>`
  }
  if(q.layout==='summary')return `<span${active}>${esc(text)}</span>`
  return `<li${active}><b>${i+1}</b> ${esc(text)} <span>___</span></li>`
 }).join(' ')
 if(q.layout==='table')return `<table lang="en" class="clues"><tbody>${rows}</tbody></table>`
 if(q.layout==='summary')return `<p lang="en" class="clues">${rows}</p>`
 if(q.layout==='diagram')return `<div class="diagramLayout">${diagram(id,q.active)}<ol lang="en" class="clues diagram">${rows}</ol></div>`
 return `<ol lang="en" class="clues ${q.layout}">${rows}</ol>`
}

// Keep the saved option indices stable while varying presentation on retakes.
function optionOrder(q,attempt,index) {
 const order=q.options.map((_,i)=>i)
 if(!['True','Yes','Paragraph A'].includes(q.options[0])){
  let seed=(attempt*37+index+1)>>>0
  for(let end=order.length-1;end>0;end--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const j=Math.floor(seed/4294967296*(end+1))
   const swap=order[end]
   order[end]=order[j]
   order[j]=swap
  }
 }
 return order
}

function answerFields(q,value,attempt,index) {
 if(!q.options)return `<div class="opts"><input id="entry" lang="en" aria-label="${t('Впишите ответ')}" placeholder="${t('Впишите ответ')}" maxlength="80" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(value)}"></div>`
 const selected = q.limit ? value||[] : [value]
 return `<div class="opts">${optionOrder(q,attempt,index).map(j=>`<button data-option="${j}" lang="en" aria-pressed="${selected.includes(j)}"><i></i>${esc(q.options[j])}</button>`).join('')}</div>`
}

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
   saved(dirty?t('Сохранение…'):t('Сохранено'))
  })
  return pending
 }
 flush=()=>persist()
 main.innerHTML=taskbar(nameOf(x),examName(x.exam)+' · Reading · '+x.level,'practice',`<span id="saved">${t('Сохранено')}</span><span class="clock">${icon('time')}<b id="clock">${t('Без таймера')}</b></span>`)+`
 <div class="mobileTabs"><button id="textTab">${t('Текст')}</button><button id="qTab" class="active">${t('Вопросы')}</button></div>
 <div class="split rc" id="split"><section class="panel passage" lang="en" tabindex="0" aria-label="${esc(x.heading)}"><h2>${esc(x.heading)}</h2>${x.body.split('\n\n').map(s=>'<p>'+esc(s)+'</p>').join('')}</section><section class="panel questions"></section></div>`
 let shown=current
 const spot=i=>10+20*i
 function paint(dir=0){
  const old=$('.questionPane')
  const focus=$('.questions').contains(document.activeElement)?document.activeElement:null
  local(position,current)
  const q=x.qs[current]
  $('.questions').innerHTML=`<div class="numbers"><i class="marker" style="left:${spot(current)}%"></i>${x.qs.map((_,i)=>`<button aria-label="${t('Вопрос {n}',{n:i+1})}" ${i===current?'aria-current="step"':''} class="${i===current?'current ':''}${a.answers[i]!==null?'answered':''}">${i+1}</button>`).join('')}</div>
  <div class="questionViewport"><div class="questionPane">
  <small>${t('Вопрос {n} из 5',{n:current+1})} · ${esc(q.type || x.format)}</small>
  <h3 lang="en">${esc(q.q)}</h3>${questionFigure(q,x.id)}
  ${answerFields(q,a.answers[current],a.id,current)}
  </div></div>
  <div class="controls"><div class="marks">${[t('Уверен'),t('Сомневаюсь')].map((o,j)=>`<button aria-pressed="${a.marks[current]===!j}">${o}</button>`).join('')}</div>
  <button class="round" id="prev" aria-label="${t('Назад')}" ${current?'':'disabled'}>${icon('back')}</button><button id="next" class="btn primary">${current===4?t('Завершить'):t('Далее')} ${icon('arrow')}</button></div>`
  slide($('.numbers .marker'),spot(shown),spot(current))
  shown=current
  if(focus){
   const target=focus.id==='prev'&&current>0?'#prev':focus.id==='next'?'#next':'.numbers .current'
   $(target).focus({preventScroll:true})
  }
  document.querySelectorAll('.numbers button').forEach((el,i)=>el.onclick=()=>{const dir=Math.sign(i-current);current=i;paint(dir)})
  function record(field,value){
   a[field][current]=value
   dirty=true
   local(key,{rev:a.rev,answers:a.answers,marks:a.marks})
   saved(t('Сохранение…'))
   document.querySelectorAll('.numbers button')[current].classList.toggle('answered',a.answers[current]!==null)
   persist().catch(err=>{saved(t('Не отправлено'));notice(err.message)})
  }
  if($('#entry'))$('#entry').oninput=e=>record('answers',e.target.value.trim()?e.target.value:null)
  document.querySelectorAll('.opts button').forEach(el=>el.onclick=()=>{
   const i=Number(el.dataset.option)
   const old=a.answers[current]
   if(q.limit){
    const selected=new Set(old)
    if(!selected.delete(i))selected.add(i)
    if(selected.size>q.limit)return notice(t('Выберите до {n} вариантов',{n:q.limit}))
    record('answers',selected.size?[...selected]:null)
   }else record('answers',old===i?null:i)
   const value=a.answers[current]
   el.parentElement.querySelectorAll('button').forEach(btn=>{
    const option=Number(btn.dataset.option)
    btn.setAttribute('aria-pressed',String(q.limit?!!value?.includes(option):value===option))
   })
  })
  document.querySelectorAll('.marks button').forEach((el,i)=>el.onclick=()=>{
   record('marks',a.marks[current]===!i?null:!i)
   el.parentElement.querySelectorAll('button').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(a.marks[current]===!j)))
  })
  listen('#prev',()=>{if(current>0)current--;paint(-1)})
  listen('#next',()=>{
   if(current<4){current++;paint(1);return}
   const blanks=a.answers.filter(v=>v===null).length
   pop(t('Завершить тест?'),`<p>${blanks?t('Пропущено вопросов: {n}. Они будут учтены как ошибки.',{n:blanks}):t('Все ответы выбраны. После сдачи изменить их нельзя.')}</p><button class="btn primary" id="confirm">${t('Проверить ответы')}</button>`)
   listen('#confirm',async()=>{if(submitting)return;submitting=true;try{await persist(true)}finally{submitting=false}})
  })
  changeQuestion(old,$('.questionPane'),dir)
 }
 for(const k of ['text','q'])listen('#'+k+'Tab',()=>{$('#split').classList.toggle('text',k==='text');$('#textTab').classList.toggle('active',k==='text');$('#qTab').classList.toggle('active',k==='q');enter(k==='text'?$('.passage'):$('.questions'),k==='text'?-38:38,0,0,410)})
 paint()
 if(dirty)persist().catch(e=>notice(e.message))
 if(a.deadline){
  const tick=async()=>{
   const left=Math.max(0,Math.ceil((a.deadline-Date.now())/1000));$('#clock').textContent=clock(left)
   if(left===0&&!submitting){
    submitting=true;$('.questions').inert=true
    try{const after=await api('attempt',{id:a.id});if(after.finished&&route===serial){clearInterval(interval);modal.close();flush=null;await load()}}
    catch{saved(t('Время вышло. Ожидаем связь…'))}finally{submitting=false}
   }
  }
  interval=setInterval(tick,1000);tick()
 }
}
function bandLabel(exam,score) {
 return exam+' '+score.toFixed(1)+' / '+maximum(exam)
}

function readingEstimate(a) {
 const {level,exam}=a.exercise
 const recent=recentReading(state.catalog,state.attempts,exam,level)
 const scale=exam==='IELTS'
  ?t('Доля верных ответов пересчитана на 40 вопросов по приблизительным порогам IELTS Academic.')
  :t('Доля верных ответов переведена на шкалу 1–6 линейно. Экзамен ETS учитывает адаптивную сложность.')
 return `<section class="estimate">
  <div><small>${t('Тренировочная оценка')} · ${level}</small>
  <b>${bandLabel(exam,readingBand(exam,a.score,a.answers.length))}</b></div>
  ${recent?.total>5?`<div><small>${t('Последние тексты уровня {level}',{level})} · ${recent.correct} / ${recent.total}</small><b>${bandLabel(exam,recent.band)}</b></div>`:''}
  <details><summary>${t('Как рассчитан балл')}</summary>
  <p>${scale} ${t('Это ориентир для тренировки. Сводный балл учитывает последние попытки по 2–8 разным текстам этого уровня.')}</p></details></section>`
}

function result(a){
 const x=a.exercise
 const next=readers().filter(r=>r.id!==a.rid&&r.level===x.level).sort((p,q)=>state.attempts.filter(v=>v.rid===p.id).length-state.attempts.filter(v=>v.rid===q.id).length)[0]
 const priority=a.results.map((r,i)=>({i,...r,rank:r.correct?(a.marks[i]===false?2:3):a.marks[i]===true?0:1})).sort((l,r)=>l.rank-r.rank)
 const offline=local('r'+state.user.cacheId+'-'+a.id)
 main.innerHTML=back(t('К прогрессу'),'progress')+`<div class="review rc"><aside class="verdict panel"><small>${examName(x.exam)} · Reading · ${x.level}</small><h1>${nameOf(x)}</h1><strong>${a.score} / 5</strong>
 <div class="outcome">${a.results.map((r,i)=>`<button data-jump="${i}" class="${r.correct?'right':'wrong'}" style="--i:${i}" aria-label="${t('Вопрос {n}',{n:i+1})} · ${r.correct?t('Верно'):t('Ошибка')}">${icon(r.correct?'check':'close')}<span>${i+1}</span></button>`).join('')}</div>
 ${readingEstimate(a)}
 <div class="actions">${button(t('Другой текст')+' '+icon('arrow'),'start/'+next.id,'btn primary')}${button(t('Повторить'),'start/'+x.id,'btn soft')}</div></aside>
 <div class="answers"><div class="row"><h2>${t('Разбор ответов')}</h2>${button(t('Разобрать правило'),'library/'+(exam==='IELTS'?'facts':'context'),'link')}</div>
 <p class="muted">${t('В первую очередь показаны ошибки с отметкой «Уверен».')}</p>
 ${offline&&JSON.stringify(offline.answers)!==JSON.stringify(a.answers)?'<p>'+t('Неотправленный черновик не учтён: {a}',{a:offline.answers.map((v,i)=>responseText(x.qs[i],v)).join(' · ')})+'</p>':''}
 ${priority.map(({i,key,why,whyEn,correct,quote})=>`<section class="panel answer ${correct?'right':'wrong'}" id="answer${i}"><div class="row"><b class="verdictLine">${icon(correct?'check':'close')}${t('Вопрос {n}',{n:i+1})} · ${correct?t('Верно'):t('Ошибка')}${a.marks[i]===true?' · '+t('Уверен'):a.marks[i]===false?' · '+t('Сомневаюсь'):''}</b>
 <button class="ico report" data-q="${i}" aria-label="${t('Сообщить об ошибке')}" title="${t('Сообщить об ошибке')}" ${a.reported.includes(i)?'disabled':''}>${icon('flag')}</button></div>
 <h3 lang="en">${esc(x.qs[i].q)}</h3>${questionFigure(x.qs[i],x.id)}<p>${t('Ваш ответ — {a}',{a:responseText(x.qs[i],a.answers[i])})}${correct?'':' · '+t('Правильный ответ — {a}',{a:'<b>'+responseText(x.qs[i],key)+'</b>'})}</p>
 ${quote?'<blockquote lang="en">'+esc(quote)+'</blockquote>':''}<p>${esc(getLang()==='en'&&whyEn?whyEn:t(why))}</p>
 <details><summary>${t('Показать текст')}</summary><p class="pre" lang="en">${quote?esc(x.body).replace(esc(quote),()=>'<mark>'+esc(quote)+'</mark>'):esc(x.body)}</p></details></section>`).join('')}</div></div>`
 document.querySelectorAll('[data-jump]').forEach(el=>el.onclick=()=>scrollTo($('#answer'+el.dataset.jump)))
 document.querySelectorAll('.report').forEach(el=>el.onclick=()=>{
  pop(t('Сообщить об ошибке'),`<form id="report"><label>${t('В чём проблема?')}<textarea name="reason" maxlength="600" required></textarea></label><small>${t('Запись останется в локальной базе для редактора.')}</small><button class="btn primary">${t('Сохранить')}</button></form>`)
  listen('#report',async e=>{await api('report',{id:a.id,index:Number(el.dataset.q),reason:e.target.reason.value});el.disabled=true;modal.close();notice(t('Замечание сохранено'))},'submit')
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
   <p>${esc(t(issue.reason))}</p>${editable?`<button class="link" data-fix="${i}">${t('Исправить')} ${icon('check')}</button>`:''}</div>`).join('')}</div>`
}
function writingClock(key,minutes){
 const control=$('#timer'),reset=$('#resetTimer')
 let timer=local(key)||{remaining:minutes*60}
 function tick(){
  const seconds=timeLeft(timer)
  if(!seconds&&timer.end){
   timer={remaining:0};local(key,timer)
   clearInterval(interval);interval=null
   notice(t('Время вышло. Текст сохранится как черновик.'))
  }
  const label=timer.end?clock(seconds)+' · '+t('Пауза'):!seconds?t('Время вышло'):seconds===minutes*60?t('Запустить таймер · {n} мин',{n:minutes}):clock(seconds)+' · '+t('Продолжить')
  control.innerHTML=icon('time')+`<span>${label}</span><span class="brief">${clock(seconds)}</span>`
  control.setAttribute('aria-label',label)
  control.classList.toggle('running',!!timer.end)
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
  if(!v)throw Error(t('Версия не найдена.'))
  const issues=p.kind==='sentence'?[]:findIssues(v.body)
  const band=writingBand(p,v,issues)
  const panel=(version,h)=>`<section class="panel"><small>${h} · ${t('{n} сл.',{n:version.words})} · ${date(version.created)}</small><p class="pre" lang="en">${version===v?highlight(version.body,issues):esc(version.body)}</p></section>`
  main.innerHTML=back(t('К прогрессу'),'progress')+`<div class="review wc"><aside class="verdict panel"><small>${examName(p.exam)} · ${label(p)} · ${p.level}</small><h1>${nameOf(p)}</h1>
  <section class="estimate">
  <div><small>${t('Версия {n}',{n:versions.length-idx})} · ${t('Тренировочная оценка')}</small>
  <b>${bandLabel(p.exam,band)}</b></div>
  <details><summary>${t('Как рассчитан балл')}</summary>
  <p>${p.kind==='sentence'?t('Балл за одно предложение отражает только совпадение с допустимым порядком слов.'):t('Локальная оценка учитывает объём, разнообразие слов, структуру, замечания и результаты проверок по правилам. Смысл и точность фактов проверяйте самостоятельно.')+' '+t('При расчёте объёма для балла исключаются дословные повторы и фразы из задания длиной от восьми слов. Счётчик показывает все слова.')}</p></details></section>
  ${p.kind==='sentence'?`<div class="sample"><small>${t('Образец ответа')}</small><p lang="en">${esc(sentenceAnswer(p))}</p></div>`:''}
  <div class="actions">${button(t('Доработать')+' '+icon('edit'),'write/'+pid+'/'+v.id,'btn primary')}${button(t('Другие темы'),'practice/write','btn soft')}</div></aside>
  <div class="answers"><details class="panel sample"><summary>${t('Задание')} · ${label(p)}</summary><p class="pre" lang="en">${esc(p.prompt)}</p>${p.kind==='report'?renderVisual(p):''}</details>
  <div class="versions${before?' pair':''}">${before?panel(before,t('Предыдущая версия')):''}${panel(v,t('Выбранная версия'))}</div>
  ${issues.length?`<h2>${t('Проверьте эти места')}</h2>`+corrections(issues,false):''}
  <h2>${t('Рекомендации')}</h2><div class="notes">${renderReview(v.feedback,t)}</div>
  ${before?`<h2>${t('Изменения в проверке')}</h2><div class="panel">`+v.feedback.map(f=>{const old=before.feedback.find(g=>g.title===f.title);return '<p>'+esc(t(f.title))+' — '+(!old?t('новая проверка'):old.status===f.status?t('без смены статуса'):f.status==='ok'?t('замечание устранено'):t('стоит проверить'))+'</p>'}).join('')+'</div>':''}</div></div>`
  return
 }
 const prev=versions.find(v=>v.id===Number(id))
 const fresh=cache&&cache.at>(draft?.updated||last?.created||0)&&(!draft||cache.version===draft.updated)
 const content=fresh?cache.body:draft?.body??prev?.body??''
 main.innerHTML=taskbar(nameOf(p),examName(exam)+' · '+label(p)+' · '+p.level,'practice/write',`<small id="saved"></small><button class="clock" id="timer"></button><button id="resetTimer">${t('Сбросить')}</button>`)+`
 <div class="split wc"><section class="panel instruction"><p class="pre" lang="en">${esc(p.prompt)}</p>${p.kind==='report'?renderVisual(p):''}<details><summary>${t('Как проверить себя')}</summary><ul>${p.checklist.map((c,i)=>'<li>'+esc(getLang()==='en'&&p.checklistEn?p.checklistEn[i]:t(c))+'</li>').join('')}</ul></details>
 ${last?'<p>'+button(t('Последний разбор')+icon('arrow'),'review/'+pid,'link')+'</p>':''}</section>
 <section class="panel editor">
 ${p.kind==='sentence'?`<div id="board"><div class="assembled" aria-live="polite"></div>
 <div class="row"><small>${t('Фрагменты')}</small><button class="link" type="button">${t('Очистить')}</button></div>
 <div class="pieces" lang="en"></div></div><input type="hidden" id="body" value="${esc(content)}">`:
 `<textarea lang="en" aria-label="${t('Ваш ответ')}" maxlength="12000" id="body" placeholder="Start writing here…">${esc(content)}</textarea>`}
 <div class="controls"><div class="distance"><b id="words"></b><div class="targetBar"></div></div><button class="btn primary" id="submit">${t('Проверить')} ${icon('arrow')}</button></div>
 <small>${p.kind==='sentence'?t('Нажмите на фрагмент в ответе, чтобы вернуть его в список.'):t('Локальная оценка учитывает объём, разнообразие слов, структуру, замечания и результаты проверок по правилам. Смысл и точность фактов проверяйте самостоятельно.')}</small>
 <div id="issues"></div></section></div>`
 const field=$('#body')
 let dirty=!!fresh||(!draft&&!!prev),wait,pending=Promise.resolve(),draftVersion=draft?.updated??null
 const timerKey='timer-'+key,changes=$('#issues')
 const travel=share=>{
  const line=$('.targetBar')
  line.style.setProperty('--share',Math.min(1,share))
  line.classList.toggle('arrived',share>=1)
 }
 const recount=()=>{
  const words=countWords(field.value)
  if(p.kind==='sentence'){
   $('#words').textContent=t('{n} сл.',{n:words})
   travel(words/countWords(sentenceAnswer(p)))
   return
  }
  const target=targets[p.kind]
  $('#words').textContent=p.exam==='IELTS'?t('Слов в ответе · {n} из {target}',{n:words,target}):t('{n} сл.',{n:words})
  travel(words/target)
  const body=field.value,issues=findIssues(body)
  changes.innerHTML=issues.length?`<h3>${t('Можно исправить · {n}',{n:issues.length})}</h3>${corrections(issues,true)}`:''
  changes.querySelectorAll('[data-fix]').forEach(el=>el.onclick=()=>{
   const it=issues[Number(el.dataset.fix)]
   const fixed=rewrite(body,[it])
   if(fixed.length>field.maxLength){notice(t('Сначала сократите текст.'));return}
   const selection=it.start+it.replacement.length
   field.value=fixed
   field.focus()
   field.setSelectionRange(selection,selection)
   field.dispatchEvent(new Event('input'))
   const undo=document.createElement('button')
   undo.className='link undo'
   undo.textContent=t('Отменить исправление')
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
   if(field.value===body){dirty=false;local(key,null);saved(t('Сохранено'))}
  })
  return pending
 }
 flush=save
 recount();saved(fresh?t('Восстановлено'):draft?t('Сохранено'):t('Черновик'))
 if(prev&&draft&&prev.body!==draft.body)notice(t('Сохранённый черновик открыт вместо старой версии, чтобы не потерять правки.'))
 field.oninput=()=>{
  recount();dirty=true;local(key,{body:field.value,at:Date.now(),version:draftVersion});saved(t('Сохранение…'))
  clearTimeout(wait);wait=setTimeout(()=>save().catch(err=>{saved(t('Не отправлено'));notice(err.message)}),450)
 }
 listen('#submit',async()=>{
  const el=$('#submit');el.disabled=true;field.readOnly=true
  try{await save();await api('submit',{pid,body:field.value,version:draftVersion});local(key,null);local(timerKey,null);if(route===serial){flush=null;go('review/'+pid)}}
  finally{el.disabled=false;field.readOnly=false}
 })
 if(p.kind==='sentence')sentenceBoard($('#board'),field,p,t)
 writingClock(timerKey,durations[p.kind])
}
const lessonFormat={facts:'True / False / Not Given',context:'Read an Academic Passage',opinion:'essay',mail:'email'}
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
 const open=notes.find(note=>note[0]===id)||notes[0]
 const [key,skill,heading,a,q,z,dest]=open,[question,options,correct,explanation]=quizzes[key]
 main.innerHTML=`<div class="row heading"><div><h1>${t('Материалы')}</h1><small>${t('Откройте правило, разберите пример и проверьте себя.')}</small></div><b id="learned"></b></div>
 <div class="lessons"><div class="lessonList">${notes.map(([k,kind,name])=>`<a href="#library/${k}" class="${kind==='Reading'?'rc':'wc'}" ${k===key?'aria-current="true"':''}>${formatArt({format:lessonFormat[k]})}<span><small>${kind}</small><b>${t(name)}</b></span><span class="studied" data-key="${k}"></span></a>`).join('')}</div>
 <article class="lesson panel ${skill==='Reading'?'rc':'wc'}"><div class="rule"><small>${skill}</small><h2>${t(heading)}</h2><p>${t(a)}</p><blockquote lang="en">${q}</blockquote><p>${t(z)}</p>
  ${button(t('Перейти к заданию')+icon('arrow'),dest,'btn soft')}</div>
  <section class="quiz"><h3>${t('Проверьте себя')}</h3><p>${t(question)}</p>
   <div class="opts">${options.map((option,i)=>`<button aria-pressed="false" data-opt="${i}"><i></i>${t(option)}</button>`).join('')}</div>
   <p role="status"></p></section></article></div>`
 function badges(){
  $('#learned').textContent=t('Пройдено · {n} / {m}',{n:passed.size,m:notes.length})
  document.querySelectorAll('.studied').forEach(el=>el.innerHTML=passed.has(el.dataset.key)?icon('check'):'')
 }
 badges()
 const quiz=$('.quiz'),buttons=quiz.querySelectorAll('[data-opt]')
 buttons.forEach(b=>b.onclick=()=>{
  const ok=Number(b.dataset.opt)===correct
  const msg=quiz.querySelector('[role=status]')
  buttons.forEach(o=>o.setAttribute('aria-pressed',String(b===o)))
  quiz.classList.toggle('miss',!ok)
  msg.className=ok?'good':'bad'
  msg.textContent=ok?t('Верно!')+' '+t(explanation):t('Попробуйте ещё раз. Сверьтесь с правилом выше.')
  enter(msg,0,4,0,180)
  if(ok){passed.add(key);local(memory,[...passed]);badges()}
 })
}
function setExam(e){
 if(exam===e)return
 exam=localStorage.exam=e
 document.documentElement.dataset.exam=e
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-exam]')
 if(btn&&btn.dataset.exam!==exam){setExam(btn.dataset.exam);load('exam')}
})
listen('#lang',()=>{
 $('#toast').textContent=''
 localStorage.lang=setLang(getLang()==='en'?'ru':'en')
 applyLang()
 return load('lang')
})
listen('#theme',()=>spread($('#theme'),()=>{
 localStorage.theme=document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark'
 paintTheme()
}))
let previous='',firstLoad=true
async function load(reason){
 const version=++serial,old=view
 const [page,id,rev]=location.hash.slice(1).split('/'),next=page||'home'
 const different=location.hash!==previous
 const lastY=scrollY
 const oldSwitch=$('.switch [aria-pressed="true"]')?.getBoundingClientRect()
 const oldTab=$('.tabs .active')?.getBoundingClientRect()
 clearInterval(interval);interval=null;modal.close()
 main.setAttribute('aria-busy','true')
 try{
  if(flush){const save=flush;flush=null;try{await save()}catch(e){notice(e.message)}}
  const data=await api('state')
  if(version!==serial)return
  state=data
  view=next
  main.dataset.page=view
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
  const tabChange=old==='practice'&&view==='practice'&&different
  const examChange=reason==='exam',lessonChange=old==='library'&&view==='library'&&different
  if(examChange){
   const active=$('.switch [aria-pressed="true"]')
   glide(active,oldSwitch)
   active?.focus({preventScroll:true})
  }
  if(tabChange)glide($('.tabs .active'),oldTab)
  const direction=examChange?(exam==='IELTS'?-1:1):dir
  const panels=lessonChange?main.querySelectorAll('.lesson'):main.querySelectorAll('.dash>*,.catalogue>*,.review>*,.lessons>*,#main>:not(.dash,.catalogue,.review,.lessons)')
  const children=[...panels].filter(el=>{
   if(el.matches('.taskbar'))return false
   if((examChange||tabChange)&&el.matches('.heading'))return false
   return el.getClientRects().length>0
  })
  children.slice(0,8).forEach((el,i)=>{
   enter(el,direction*44,direction?0:12,Math.min(i,5)*(firstLoad?55:30),firstLoad?560:440)
  })
  if(!tabChange)countUp(main.querySelectorAll('.goalNumbers b,.figure strong,.verdict>strong'))
  if(different&&!firstLoad)(tabChange?$('.tabs .active'):lessonChange?$('.lessonList [aria-current]'):main)?.focus({preventScroll:true})
  const h=main.querySelector('h1,h2')
  document.title=(h?.firstChild?.textContent.trim()||t('Подготовка к экзаменам'))+' · Luma'
  moveNav()
  previous=location.hash
  firstLoad=false
 }catch(e){
  if(version!==serial)return
  main.innerHTML=`<div class="panel trouble"><h2>${t('Не удалось открыть занятие')}</h2><p>${esc(t(e.message))}</p><button class="btn primary" id="retry">${t('Повторить')}</button></div>`
  listen('#retry',()=>load())
 }finally{if(version===serial)main.removeAttribute('aria-busy')}
}
window.addEventListener('hashchange',load)
window.addEventListener('online',()=>sync().catch(err=>notice(err.message)))
load()
