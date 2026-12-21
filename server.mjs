import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,readFileSync} from 'node:fs'
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {readings,exercise,grade,validAnswer} from './reading.mjs'
import {repeats} from './repeat.mjs'
import {placedChunks} from './public/writing-formats.mjs'
import {prompts,review,countWords} from './public/writing.mjs'

const hash=promisify(scrypt)
const token=()=>randomBytes(24).toString('hex')
const day=86400000
const byId=id=>readings.find(r=>r.id===id)
const promptFor=id=>prompts.find(p=>p.id===id)
const fail=(message,status=400)=>{throw Object.assign(new Error(message),{status})}
const valid=(ok,msg)=>{if(!ok) fail(msg)}
const entry=fileURLToPath(new URL('.',import.meta.url))
const assets={'/':'index.html','/theme.css':'theme.css','/learn.mjs':'learn.mjs','/app.mjs':'app.mjs','/scores.mjs':'scores.mjs','/diagrams.mjs':'diagrams.mjs','/writing.mjs':'writing.mjs',
 '/task1.mjs':'task1.mjs','/writing-bank.mjs':'writing-bank.mjs','/writing-formats.mjs':'writing-formats.mjs','/i18n.mjs':'i18n.mjs','/styles.css':'styles.css','/lake.svg':'lake.svg','/book.svg':'book.svg','/pen.svg':'pen.svg','/logo.svg':'logo.svg'}
for (const asset of ['onest-latin.woff2','onest-cyrillic.woff2','Onest-OFL.txt','city.svg','coast.svg','motion.mjs','dashboard.mjs']) {
 assets['/'+asset]=asset
}
const mime={html:'text/html',mjs:'text/javascript',svg:'image/svg+xml',css:'text/css',woff2:'font/woff2',txt:'text/plain'}

export function makeApp(file=':memory:'){
 const db=new DatabaseSync(file)
 db.exec(`
 PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT NOT NULL,login TEXT UNIQUE,salt TEXT,pass BLOB,goal INTEGER DEFAULT 5,cacheId TEXT DEFAULT (hex(randomblob(16))));
 CREATE TABLE IF NOT EXISTS sessions(sid TEXT PRIMARY KEY,uid INTEGER,expires INTEGER);
 CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY,uid INTEGER,rid TEXT,started INTEGER,deadline INTEGER,finished INTEGER,answers TEXT,marks TEXT,score INTEGER,rev INTEGER DEFAULT 0);
 CREATE UNIQUE INDEX IF NOT EXISTS active ON attempts(uid,rid) WHERE finished IS NULL;
 CREATE TABLE IF NOT EXISTS drafts(uid INTEGER,pid TEXT,body TEXT,updated INTEGER,PRIMARY KEY(uid,pid));
 CREATE TABLE IF NOT EXISTS works(id INTEGER PRIMARY KEY,uid INTEGER,pid TEXT,body TEXT,created INTEGER,feedback TEXT,words INTEGER);
 CREATE TABLE IF NOT EXISTS bookmarks(uid INTEGER NOT NULL,item TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(uid,item));
 CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY,uid INTEGER,attempt INTEGER,question INTEGER,reason TEXT,UNIQUE(uid,attempt,question));
 CREATE INDEX IF NOT EXISTS past ON attempts(uid,finished);
 CREATE INDEX IF NOT EXISTS saved ON works(uid,created);
 `)
 const get=(q,...args)=>db.prepare(q).get(...args)
 const all=(q,...args)=>db.prepare(q).all(...args)
 const run=(q,...args)=>db.prepare(q).run(...args)
 const tries=new Map()
 const server=createServer(async(req,res)=>{
  const send=(obj,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj))}
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
  try {
   const host=req.headers.host
   if(!['localhost','127.0.0.1'].some(h=>host===h+':'+server.address().port))fail('Недоступный адрес',403)
   const url=req.url
   if(req.method==='GET'&&Object.hasOwn(assets,url)){
    const f=assets[url], buf=readFileSync(resolve(entry,'public',f))
    const type=mime[f.split('.').pop()]
    res.setHeader('Content-Type',type+(type==='font/woff2'?'':'; charset=utf-8'))
    return res.end(buf)
   }
   if(req.method!=='POST'||!url.startsWith('/api/'))fail('Не найдено',404)
   if(req.headers['content-type']!=='application/json'||(req.headers.origin&&req.headers.origin!=='http://'+host))fail('Запрос отклонён',403)
   let raw=''
   req.setEncoding('utf8')
   for await(const chunk of req){raw+=chunk;if(raw.length>50000)fail('Слишком большой запрос',413)}
   let b;try{b=JSON.parse(raw)}catch{fail('Некорректный JSON')}
   valid(b&&typeof b==='object','Некорректный запрос')
   const now=Date.now(),sid=req.headers.cookie?.match(/(?:^|; *)luma=([a-f0-9]{48})(?:;|$)/)?.[1]||''
   const login=uid=>{
    const key=token()
    run('DELETE FROM sessions WHERE sid=? OR expires<=?',sid,Date.now())
    run('INSERT INTO sessions VALUES(?,?,?)',key,uid,Date.now()+30*day)
    res.setHeader('Set-Cookie','luma='+key+'; HttpOnly; Path=/; SameSite=Strict; Max-Age=2592000')
    return uid
   }
   let uid=get('SELECT uid FROM sessions WHERE sid=? AND expires>?',sid,now)?.uid
   const guest=()=>login(run("INSERT INTO users(name) VALUES('Гость')").lastInsertRowid)
   if(!uid){if(url!=='/api/state')fail('Сессия истекла. Обновите страницу.',401);uid=guest()}
   const user=()=>get('SELECT name,login,goal,cacheId FROM users WHERE id=?',uid)
   const attempt=id=>get('SELECT * FROM attempts WHERE uid=? AND id=?',uid,id)
   function finish(a,when){
    const score=grade(byId(a.rid),JSON.parse(a.answers)).filter(x=>x.correct).length
    run('UPDATE attempts SET finished=?, score=? WHERE id=? AND finished IS NULL',when,score,a.id)
   }
   for(const a of all('SELECT * FROM attempts WHERE uid=? AND finished IS NULL AND deadline<=?',uid,now))finish(a,a.deadline)
   const show=a=>{
    const r=byId(a.rid),answers=JSON.parse(a.answers)
    return send({...a,answers,marks:JSON.parse(a.marks),exercise:exercise(r),results:a.finished?grade(r,answers):null,reported:all('SELECT question FROM reports WHERE uid=? AND attempt=?',uid,a.id).map(x=>x.question)})
   }
   switch(url){
    case '/api/state':
     return send({user:user(),favorites:all('SELECT item FROM bookmarks WHERE uid=? ORDER BY created DESC',uid).map(r=>r.item),catalog:readings.map(({id,title,heading,exam,topic,level,format,qs})=>({
       id,title,titleEn:heading,exam,topic,level,format,types:[...new Set(qs.map(q=>q.type||format))]
      })),
      queue:repeats(all('SELECT rid,finished,answers FROM attempts WHERE uid=? AND finished IS NOT NULL ORDER BY finished,id',uid)),
      attempts:all('SELECT id,rid,started,deadline,finished,score FROM attempts WHERE uid=? ORDER BY id DESC',uid),
      drafts:all('SELECT pid,updated FROM drafts WHERE uid=? AND body<>? ORDER BY updated DESC',uid,''),
      works:all('SELECT id,pid,created,words FROM works WHERE uid=? ORDER BY id DESC',uid)})
    case '/api/register':
    case '/api/login':{
     const name=String(b.name||'').trim(),email=String(b.email||'').trim().toLowerCase()
     valid(email.length<=200&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),'Укажите корректный email.')
     valid(typeof b.password==='string'&&b.password.length>=8&&b.password.length<=128,'Пароль должен содержать от 8 до 128 символов.')
     const times=(tries.get(email)||[]).filter(t=>now-t<60000)
     if(times.length>=8)fail('Слишком много попыток. Подождите минуту.',429)
     tries.set(email,[...times,now])
     const row=get('SELECT * FROM users WHERE login=?',email)
     const salt=row?.salt||token(),digest=await hash(b.password,salt,64)
     if(url.endsWith('login')){
      if(!row||!timingSafeEqual(row.pass,digest))fail('Проверьте почту и пароль.',401)
      login(row.id)
     }else{
      valid(!user().login&&name.length>=1&&name.length<=36,'Проверьте имя.')
      if(get('SELECT id FROM users WHERE login=?',email))fail('Этот email уже используется.',409)
      run('UPDATE users SET name=?,login=?,salt=?,pass=? WHERE id=?',name,email,salt,digest,uid)
      login(uid)
     }
     return send({ok:true})
    }
    case '/api/logout':guest();return send({ok:true})
    case '/api/bookmark':{
     valid(typeof b.on==='boolean' && (byId(b.item)||promptFor(b.item)), 'Задание не найдено.')
     if(b.on)run('INSERT OR IGNORE INTO bookmarks VALUES(?,?,?)',uid,b.item,now)
     else run('DELETE FROM bookmarks WHERE uid=? AND item=?',uid,b.item)
     return send({favorites:all('SELECT item FROM bookmarks WHERE uid=? ORDER BY created DESC',uid).map(r=>r.item)})
    }
    case '/api/goal':
     valid(Number.isInteger(b.goal)&&b.goal>=1&&b.goal<=14,'Выберите от 1 до 14 занятий.')
     run('UPDATE users SET goal=? WHERE id=?',b.goal,uid);return send({ok:true})
    case '/api/start':{
     valid(byId(b.rid),'Задание не найдено.')
     const current=get('SELECT * FROM attempts WHERE uid=? AND rid=? AND finished IS NULL',uid,b.rid)
     if(current)return show(current)
     const blank='[null,null,null,null,null]'
     const id=run('INSERT INTO attempts(uid,rid,started,deadline,answers,marks) VALUES(?,?,?,?,?,?)',uid,b.rid,now,b.timed?now+600000:null,blank,blank).lastInsertRowid
     return show(attempt(id))
    }
    case '/api/attempt':
    case '/api/save':
    case '/api/finish':
    case '/api/report':{
     valid(Number.isSafeInteger(b.id),'Неверная попытка.')
     let a=attempt(b.id);if(!a)fail('Попытка не найдена.',404)
     if(url==='/api/report'){
      valid(a.finished&&Number.isInteger(b.index)&&b.index>=0&&b.index<5&&typeof b.reason==='string'&&b.reason.trim()&&b.reason.length<=600,'Опишите проблему.')
      run('INSERT OR IGNORE INTO reports(uid,attempt,question,reason) VALUES(?,?,?,?)',uid,a.id,b.index,b.reason)
     }else if(!a.finished&&url!=='/api/attempt'){
      const questions=byId(a.rid).qs
      valid(Array.isArray(b.answers)&&Array.isArray(b.marks)&&b.answers.length===5&&b.marks.length===5&&b.answers.every((v,i)=>validAnswer(questions[i],v))&&b.marks.every(v=>[null,true,false].includes(v)),'Проверьте формат ответов.')
      if(a.rev!==b.rev)fail('Ответы изменились в другой вкладке. Откройте задание заново.',409)
      run('UPDATE attempts SET answers=?,marks=?,rev=rev+1 WHERE id=?',JSON.stringify(b.answers),JSON.stringify(b.marks),a.id)
      a=attempt(a.id)
      if(url==='/api/finish')finish(a,now)
     }
     return show(attempt(a.id))
    }
    case '/api/writing':
    case '/api/draft':
    case '/api/submit':{
     const p=promptFor(b.pid);valid(p,'Нет такой темы.')
     if(url==='/api/writing')return send({draft:get('SELECT body,updated FROM drafts WHERE uid=? AND pid=?',uid,p.id)||null,
      versions:all('SELECT id,body,created,words,feedback FROM works WHERE uid=? AND pid=? ORDER BY id DESC',uid,p.id).map(v=>({...v,feedback:JSON.parse(v.feedback)}))})
     valid(typeof b.body==='string'&&b.body.length<=12000,'Максимум 12 000 символов.')
     const stored=get('SELECT updated FROM drafts WHERE uid=? AND pid=?',uid,p.id)
     if(b.version!==undefined&&b.version!==(stored?.updated??null))fail('Черновик обновлён в другой вкладке. Скопируйте свой текст, затем откройте тему заново.',409)
     if(url==='/api/draft'){
      const stamp=Math.max(now,(stored?.updated||0)+1)
      run('INSERT OR REPLACE INTO drafts VALUES(?,?,?,?)',uid,p.id,b.body,stamp)
      return send({updated:stamp})
     }
     const words=countWords(b.body)
     valid(words&&/[a-z]/i.test(b.body),'Напишите ответ на английском.')
     if(p.kind==='sentence')valid(placedChunks(p,b.body).length===p.chunks.length,'Соберите предложение из всех фрагментов.')
     const last=get('SELECT body FROM works WHERE uid=? AND pid=? ORDER BY id DESC LIMIT 1',uid,p.id)
     if(last?.body.trim()!==b.body.trim())run('INSERT INTO works(uid,pid,body,created,feedback,words) VALUES(?,?,?,?,?,?)',uid,p.id,b.body,now,JSON.stringify(review(b.body,p)),words)
     run('DELETE FROM drafts WHERE uid=? AND pid=?',uid,p.id)
     return send({ok:true})
    }
    default:fail('Не найдено',404)
   }
  }catch(e){
   if(!e.status)console.error(e.message)
   send({error:e.status?e.message:'Не удалось обработать запрос.'},e.status||500)
  }
 })
 server.once('close',()=>db.close())
 return server
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 mkdirSync(resolve(entry,'data'),{recursive:true})
 const port=Number(process.env.PORT||4317)
 makeApp(resolve(entry,'data/luma.sqlite')).listen(port,'127.0.0.1',()=>console.log('Luma http://127.0.0.1:'+port))
}
