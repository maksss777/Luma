import test from 'node:test'
import assert from 'node:assert/strict'
import {makeApp} from '../server.mjs'
import {readings,exercise,grade} from '../reading.mjs'
import {repeats} from '../repeat.mjs'
import {prompts} from '../public/writing.mjs'
import {once} from 'node:events'
async function open(t){
 const srv=makeApp()
 srv.listen(0,'127.0.0.1')
 await once(srv,'listening')
 t.after(()=>srv.close())
 const url='http://127.0.0.1:'+srv.address().port
 const client=()=>{
  let cookie=''
  return async(path,body={},status=200,headers={})=>{
   const r=await fetch(url+'/api/'+path,{method:'POST',headers:{'content-type':'application/json',cookie,...headers},body:JSON.stringify(body)})
   if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
   const result=await r.json()
   assert.equal(r.status,status,path+JSON.stringify(result.error))
   return result
  }
 }
 const a=client(),b=client()
 await a('state');await b('state')
 return {a,b,url}
}
const sample={answers:[0,1,2,1,0],marks:[true,null,false,true,null],rev:0}
test('Тексты, ключи и дословные цитаты',()=>{
 for(const exam of ['IELTS','TOEFL']){
  const group=readings.filter(r=>r.exam===exam)
  assert.equal(group.length,100,exam)
  assert.equal(new Set(group.map(r=>r.body)).size,100)
  assert.deepEqual([...new Set(group.map(r=>r.level))].sort(),['A1','A2','B1','B2','C1','C2'])
 }
 assert.equal(new Set(readings.map(r=>r.id)).size,200)
 for(const r of readings){
  assert.equal(r.qs.length,5)
  for(const q of r.qs){
   assert.ok(r.body.includes(q.quote),r.id+' '+q.quote)
   assert.ok(q.why)
   if(q.options)assert.equal(new Set(q.options).size,q.options.length,r.id)
  }
  assert.ok(grade(r,r.qs.map(q=>q.key)).every(row=>row.correct),r.id)
  assert.ok(grade(r,Array(5).fill(null)).every(row=>!row.correct))
  assert.ok(exercise(r).qs.every(x=>!('key' in x)&&!('why' in x)&&!('whyEn' in x)&&!('accept' in x)))
 }
})
test('IELTS completion: цитата содержит ответ целиком, а не часть другого слова',()=>{
 for(const r of readings.filter(r=>r.exam==='IELTS')){
  for(const q of r.qs.filter(q=>typeof q.key==='string')){
   assert.ok(q.quote.split(/[^a-z]+/i).includes(q.key),r.id+' '+q.key)
  }
 }
})
test('Reading: ввод, множественный выбор, повторная загрузка и очередь',async t=>{
 const {a}=await open(t)
 for(const rid of ['words-1','ic-profile-1','compare-1']){
  const r=readings.find(row=>row.id===rid)
  const {id}=await a('start',{rid})
  const answers=r.qs.map(({key})=>typeof key==='string'?' '+key.toUpperCase()+' ':Array.isArray(key)?[...key].reverse():key)
  const payload={id,answers,marks:sample.marks,rev:0}
  const invalid=[...answers]
  if(rid==='compare-1')invalid[3]=[0,0]
  else invalid[0]=100
  await a('save',{...payload,answers:invalid},400)
  await a('save',payload)
  assert.deepEqual((await a('attempt',{id})).answers,answers)
  assert.equal((await a('finish',{...payload,rev:1})).score,5)
 }
 assert.deepEqual((await a('state')).queue,[])
})
test('Reading: сохранение, отзыв, повторная сдача и недоступность чужих данных',async t=>{
 const {a,b,url}=await open(t)
 const {id,results}=await a('start',{rid:'lakes'})
 assert.equal(results,null)
 assert.equal((await a('start',{rid:'lakes'})).id,id)
 await b('attempt',{id},404)
 await b('save',{id,...sample},404)
 await a('save',{id,...sample,answers:[4,2,3,1,0]},400)
 await a('save',{id,...sample})
 await a('save',{id,...sample},409)
 assert.deepEqual((await a('attempt',{id})).answers,sample.answers)
 const final=await a('finish',{id,...sample,rev:1})
 assert.equal(final.score,5)
 assert.equal((await a('finish',{id})).score,5)
 await a('report',{id,index:1,reason:'Тест'})
 assert.deepEqual((await a('attempt',{id})).reported,[1])
 assert.equal((await fetch(url+'/reading.mjs')).status,404)
 assert.equal((await fetch(url+'/data/luma.sqlite')).status,404)
 await a('state',{},403,{origin:'https://example.org'})
})
test('Истёкший срок — только сохранённые ответы',async t=>{
 const {a}=await open(t)
 const {id}=await a('start',{rid:'lakes',timed:true})
 await a('save',{id,...sample,answers:[0,null,null,null,null]})
 const old=Date.now;t.mock.method(Date,'now',()=>old()+601000)
 const done=await a('finish',{id,...sample,rev:1})
 assert.equal(done.score,1)
 assert.equal(done.finished,done.deadline)
 assert.equal((await a('state')).queue.length,3)
})
test('Профиль, гостевые данные, пароль и выход',async t=>{
 const {a,b}=await open(t)
 const who={email:'learn@example.test',name:'Demo',password:'test-phrase-123'}
 await a('goal',{goal:9})
 await a('register',who)
 await b('register',who,409)
 await a('logout')
 assert.equal((await a('state')).user.goal,5)
 await a('login',{...who,password:'wrong-test'},401)
 await a('login',who)
 assert.equal((await a('state')).user.goal,9)
})
test('Writing: черновик, изоляция, повторная отправка и версии',async t=>{
 const {a,b}=await open(t)
 for(const {id:pid,chunks,punctuation} of prompts){
  const body=chunks?chunks.join(' ')+punctuation:'Dear Professor, I am writing to ask about your class.'
  await a('submit',{pid,body:' '},400)
  await a('draft',{pid,body})
  assert.equal((await a('writing',{pid})).draft.body,body)
  assert.equal((await b('writing',{pid})).draft,null)
  await a('submit',{pid,body});await a('submit',{pid,body})
  if(chunks)await a('submit',{pid,body:chunks[0]},400)
  await a('submit',{pid,body:chunks?[...chunks].reverse().join(' ')+punctuation:body+' Can I attend?'})
  const x=await a('writing',{pid});assert.equal(x.versions.length,2);assert.equal(x.draft,null)
  assert.equal(x.versions[1].body,body);assert.ok(x.versions[0].feedback.length)
  assert.equal((await b('writing',{pid})).versions.length,0)
 }
})
test('Build a Sentence: все допустимые варианты можно отправить и открыть повторно',async t=>{
 const {a}=await open(t)
 for(const {id:pid,alternatives=[]} of prompts){
  for(const body of alternatives){
   await a('submit',{pid,body})
   const {versions}=await a('writing',{pid})
   assert.equal(versions[0].body,body,pid)
   assert.equal(versions[0].feedback[0].status,'ok',pid)
  }
 }
})
test('Повторы через 1 и 3 дня, другой текст, возврат при ошибке',()=>{
 const one=86400000
 const done=(i,days,miss=false)=>{const r=readings[i],values=r.qs.map(q=>q.key);if(miss)values[0]=null;return {rid:r.id,finished:days*one,answers:JSON.stringify(values)}}
 const rows=[done(0,0,true),done(1,.5),done(0,1)]
 assert.equal(repeats(rows)[0].streak,0)
 rows.push(done(1,1));assert.equal(repeats(rows)[0].due,4*one)
 rows.push(done(2,4));assert.equal(repeats(rows)[0].due,null)
 rows.push(done(2,5,true));assert.equal(repeats(rows)[0].streak,0)
})

test('Закладки принадлежат владельцу и не дублируются',async t=>{
 const {a,b}=await open(t)
 for(const item of ['lakes',prompts.at(-1).id]) {
  await a('bookmark',{item,on:true})
  await a('bookmark',{item,on:true})
 }
 assert.equal((await a('state')).favorites.length,2)
 assert.deepEqual((await b('state')).favorites,[])
 await a('bookmark',{item:'missing',on:true},400)
 assert.deepEqual((await a('bookmark',{item:'lakes',on:false})).favorites,[prompts.at(-1).id])
})
test('Конфликт черновиков не затирает свежую версию',async t=>{
 const {a}=await open(t)
 const pid=prompts[0].id
 const {updated}=await a('draft',{pid,version:null,body:'A draft'})
 const fresh=await a('draft',{pid,version:updated,body:'A second draft'})
 await a('draft',{pid,version:updated,body:'Old'},409)
 await a('submit',{pid,version:updated,body:'Old'},409)
 assert.equal((await a('writing',{pid})).draft.body,'A second draft')
 await a('submit',{pid,version:fresh.updated,body:'A second draft'})
 await a('draft',{pid,version:fresh.updated,body:'Stale tab'},409)
})
test('Веб-сервер отдаёт локальные стили и исполняемые модули',async t=>{
 const {url}=await open(t)
 for(const name of ['','logo.svg','lake.svg','coast.svg','city.svg','book.svg','pen.svg','theme.css','styles.css','learn.mjs','writing.mjs','i18n.mjs','app.mjs','motion.mjs','dashboard.mjs','scores.mjs','diagrams.mjs','writing-formats.mjs','task1.mjs','writing-bank.mjs']){
  const res=await fetch(url+'/'+name)
  assert.equal(res.status,200,name)
  assert.ok((await res.text()).length>50)
 }
})
test('Обе части Onest доступны локально с лицензией и типом WOFF2',async t=>{
 const {url}=await open(t)
 for(const script of ['cyrillic','latin']){
  const res=await fetch(url+'/onest-'+script+'.woff2')
  assert.equal(res.status,200)
  assert.equal(res.headers.get('content-type'),'font/woff2')
  assert.equal(Buffer.from(await res.arrayBuffer()).toString('ascii',0,4),'wOF2')
 }
 assert.match(await (await fetch(url+'/Onest-OFL.txt')).text(),/SIL Open Font License/i)
})
