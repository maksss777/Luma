// Browser stand-in for server.mjs: the same /api routes, stored in localStorage.
// GitHub Pages serves files only, so every visitor keeps their own data in their own browser.
import {readings,exercise,grade,validAnswer} from './reading.mjs'
import {repeats} from './repeat.mjs'
import {placedChunks} from './writing-formats.mjs'
import {prompts,review,countWords} from './writing.mjs'

const KEY='luma-pages-db'
const byId=id=>readings.find(r=>r.id===id)
const promptFor=id=>prompts.find(p=>p.id===id)
const fail=(message,status=400)=>{throw Object.assign(new Error(message),{status})}
const valid=(ok,msg)=>{if(!ok) fail(msg)}
const hex=bytes=>[...bytes].map(b=>b.toString(16).padStart(2,'0')).join('')
const token=()=>hex(crypto.getRandomValues(new Uint8Array(16)))
const newest=(a,b)=>b.id-a.id
async function digest(password,salt){
 const text=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',text.encode(password),'PBKDF2',false,['deriveBits'])
 return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:text.encode(salt),iterations:600000},key,512)))
}

export function makeBackend(store){
 const read=()=>JSON.parse(store.getItem(KEY))||{seq:0,uid:null,users:[],attempts:[],drafts:[],works:[],bookmarks:[],reports:[]}
 function write(db){
  try{store.setItem(KEY,JSON.stringify(db))}
  catch{fail('В браузере закончилось место для занятий.',507)}
 }
 function guest(db){
  // A guest who signs out can never return to that profile, so an unused one is dropped.
  const used=id=>['attempts','drafts','works','bookmarks'].some(table=>db[table].some(row=>row.uid===id))
  db.users=db.users.filter(u=>u.login||used(u.id))
  db.uid=++db.seq
  db.users.push({id:db.uid,name:'Гость',login:null,goal:5,cacheId:token()})
 }

 async function handle(route,b){
  // Hashing is the only slow step. It runs first, so each read, change and write below is one uninterrupted step.
  let email,secret
  if(route==='register'||route==='login'){
   email=String(b.email||'').trim().toLowerCase()
   valid(email.length<=200&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),'Укажите корректный email.')
   valid(typeof b.password==='string'&&b.password.length>=8&&b.password.length<=128,'Пароль должен содержать от 8 до 128 символов.')
   const salt=read().users.find(u=>u.login===email)?.salt||token()
   secret={salt,pass:await digest(b.password,salt)}
  }
  const db=read(),now=Date.now()
  if(!db.users.some(u=>u.id===db.uid)){
   if(route!=='state')fail('Сессия истекла. Обновите страницу.',401)
   guest(db);write(db)
  }
  const uid=db.uid,user=db.users.find(u=>u.id===uid)
  const mine=table=>db[table].filter(row=>row.uid===uid)
  const attempt=id=>db.attempts.find(a=>a.uid===uid&&a.id===id)
  const favorites=()=>mine('bookmarks').sort((x,y)=>y.created-x.created).map(x=>x.item)
  function finish(a,when){
   a.finished=when
   a.score=grade(byId(a.rid),a.answers).filter(x=>x.correct).length
  }
  const late=mine('attempts').filter(a=>!a.finished&&a.deadline&&a.deadline<=now)
  if(late.length){late.forEach(a=>finish(a,a.deadline));write(db)}
  const show=a=>{
   const r=byId(a.rid)
   return {...a,exercise:exercise(r),results:a.finished?grade(r,a.answers):null,reported:mine('reports').filter(x=>x.attempt===a.id).map(x=>x.question)}
  }
  switch(route){
   case 'state':
    return {user:{name:user.name,login:user.login,goal:user.goal,cacheId:user.cacheId},favorites:favorites(),
     catalog:readings.map(({id,title,heading,exam,topic,level,format,qs})=>({
      id,title,titleEn:heading,exam,topic,level,format,types:[...new Set(qs.map(q=>q.type||format))]
     })),
     queue:repeats(mine('attempts').filter(a=>a.finished).sort((x,y)=>x.finished-y.finished||x.id-y.id).map(a=>({rid:a.rid,finished:a.finished,answers:JSON.stringify(a.answers)}))),
     attempts:mine('attempts').sort(newest).map(({id,rid,started,deadline,finished,score})=>({id,rid,started,deadline,finished,score})),
     drafts:mine('drafts').filter(d=>d.body).sort((x,y)=>y.updated-x.updated).map(({pid,updated})=>({pid,updated})),
     works:mine('works').sort(newest).map(({id,pid,created,words})=>({id,pid,created,words}))}
   case 'login':{
    const row=db.users.find(u=>u.login===email)
    if(!row||row.pass!==secret.pass)fail('Проверьте почту и пароль.',401)
    db.uid=row.id;write(db)
    return {ok:true}
   }
   case 'register':{
    const name=String(b.name||'').trim()
    valid(!user.login&&name.length>=1&&name.length<=36,'Проверьте имя.')
    if(db.users.some(u=>u.login===email))fail('Этот email уже используется.',409)
    Object.assign(user,{name,login:email,...secret});write(db)
    return {ok:true}
   }
   case 'logout':guest(db);write(db);return {ok:true}
   case 'bookmark':{
    valid(typeof b.on==='boolean'&&(byId(b.item)||promptFor(b.item)),'Задание не найдено.')
    const same=x=>x.uid===uid&&x.item===b.item
    if(!b.on)db.bookmarks=db.bookmarks.filter(x=>!same(x))
    else if(!db.bookmarks.some(same))db.bookmarks.push({uid,item:b.item,created:now})
    write(db)
    return {favorites:favorites()}
   }
   case 'goal':
    valid(Number.isInteger(b.goal)&&b.goal>=1&&b.goal<=14,'Выберите от 1 до 14 занятий.')
    user.goal=b.goal;write(db)
    return {ok:true}
   case 'start':{
    valid(byId(b.rid),'Задание не найдено.')
    let a=mine('attempts').find(x=>x.rid===b.rid&&!x.finished)
    if(!a){
     a={id:++db.seq,uid,rid:b.rid,started:now,deadline:b.timed?now+600000:null,finished:null,answers:Array(5).fill(null),marks:Array(5).fill(null),score:null,rev:0}
     db.attempts.push(a);write(db)
    }
    return show(a)
   }
   case 'attempt':
   case 'save':
   case 'finish':
   case 'report':{
    valid(Number.isSafeInteger(b.id),'Неверная попытка.')
    const a=attempt(b.id);if(!a)fail('Попытка не найдена.',404)
    if(route==='report'){
     valid(a.finished&&Number.isInteger(b.index)&&b.index>=0&&b.index<5&&typeof b.reason==='string'&&b.reason.trim()&&b.reason.length<=600,'Опишите проблему.')
     if(!mine('reports').some(x=>x.attempt===a.id&&x.question===b.index))db.reports.push({uid,attempt:a.id,question:b.index,reason:b.reason})
     write(db)
    }else if(!a.finished&&route!=='attempt'){
     const questions=byId(a.rid).qs
     valid(Array.isArray(b.answers)&&Array.isArray(b.marks)&&b.answers.length===5&&b.marks.length===5&&b.answers.every((v,i)=>validAnswer(questions[i],v))&&b.marks.every(v=>[null,true,false].includes(v)),'Проверьте формат ответов.')
     if(a.rev!==b.rev)fail('Ответы изменились в другой вкладке. Откройте задание заново.',409)
     Object.assign(a,{answers:b.answers,marks:b.marks,rev:a.rev+1})
     if(route==='finish')finish(a,now)
     write(db)
    }
    return show(a)
   }
   case 'writing':
   case 'draft':
   case 'submit':{
    const p=promptFor(b.pid);valid(p,'Нет такой темы.')
    const stored=db.drafts.find(d=>d.uid===uid&&d.pid===p.id)
    const versions=mine('works').filter(w=>w.pid===p.id).sort(newest)
    if(route==='writing')return {draft:stored?{body:stored.body,updated:stored.updated}:null,
     versions:versions.map(({id,body,created,words,feedback})=>({id,body,created,words,feedback}))}
    valid(typeof b.body==='string'&&b.body.length<=12000,'Максимум 12 000 символов.')
    if(b.version!==undefined&&b.version!==(stored?.updated??null))fail('Черновик обновлён в другой вкладке. Скопируйте свой текст, затем откройте тему заново.',409)
    const others=db.drafts.filter(d=>d!==stored)
    if(route==='draft'){
     const updated=Math.max(now,(stored?.updated||0)+1)
     db.drafts=[...others,{uid,pid:p.id,body:b.body,updated}];write(db)
     return {updated}
    }
    const words=countWords(b.body)
    valid(words&&/[a-z]/i.test(b.body),'Напишите ответ на английском.')
    if(p.kind==='sentence')valid(placedChunks(p,b.body).length===p.chunks.length,'Соберите предложение из всех фрагментов.')
    if(versions[0]?.body.trim()!==b.body.trim())db.works.push({id:++db.seq,uid,pid:p.id,body:b.body,created:now,feedback:review(b.body,p),words})
    db.drafts=others;write(db)
    return {ok:true}
   }
   default:fail('Не найдено',404)
  }
 }

 // Mirrors the parts of fetch() that app.mjs uses.
 return async(route,body={})=>{
  let status=200,data
  try{data=await handle(route,JSON.parse(JSON.stringify(body)))}
  catch(e){
   if(!e.status)console.error(e)
   status=e.status||500
   data={error:e.status?e.message:'Не удалось обработать запрос.'}
  }
  return {ok:status<400,status,json:async()=>structuredClone(data)}
 }
}
