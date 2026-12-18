import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {t,count,setLang,getLang,locale,weekdays,nameOf,titles,en} from '../public/i18n.mjs'
import {readings} from '../reading.mjs'
import {prompts,review} from '../public/writing.mjs'

const source=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')
const missing=keys=>[...new Set(keys)].filter(k=>!Object.hasOwn(en,k))

test('Русский язык по умолчанию, английский по выбору',t2=>{
 t2.after(()=>setLang('ru'))
 assert.equal(setLang('de'),'ru')
 assert.equal(getLang(),'ru')
 assert.equal(t('Практика'),'Практика')
 assert.equal(t('Вопрос {n} из 5',{n:2}),'Вопрос 2 из 5')
 assert.equal(count(3,'занятие'),'3 занятия')
 assert.equal(weekdays()[0],'Пн')
 assert.equal(locale(),'ru')
 setLang('en')
 assert.equal(t('Практика'),'Practice')
 assert.equal(t('Вопрос {n} из 5',{n:2}),'Question 2 of 5')
 assert.equal(t('Строка без перевода'),'Строка без перевода')
 assert.equal(count(1,'день'),'1 day')
 assert.equal(count(5,'навык'),'5 skills')
 assert.equal(weekdays()[6],'Sun')
 assert.equal(locale(),'en-GB')
})

test('Подстановка не трогает значения с фигурными скобками',()=>{
 assert.equal(t('Привет, {name}!',{name:'{n}'}),'Привет, {n}!')
 assert.equal(t('Осталось {n}'),'Осталось {n}')
})

test('Названия заданий есть на обоих языках',t2=>{
 t2.after(()=>setLang('ru'))
 setLang('en')
 for(const x of [...readings,...prompts]){
  assert.ok(titles[x.id]||x.titleEn||x.heading,x.id)
  assert.doesNotMatch(nameOf(x),/[а-яё]/i,x.id)
 }
 setLang('en')
 assert.equal(nameOf(readings[0]),'Life in mountain lakes')
 setLang('ru')
 assert.equal(nameOf(readings[0]),readings[0].title)
})

test('Для каждой строки интерфейса есть английский перевод',()=>{
 const app=source('public/app.mjs')
 const literals=[...app.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map(m=>m[1])
 assert.ok(literals.length>150)
 assert.deepEqual(missing(literals),[])
 const headings=[...app.matchAll(/\['(?:facts|context|opinion|mail)','(?:Reading|Writing)','([^']+)'/g)].map(m=>m[1])
 assert.equal(headings.length,4)
 assert.deepEqual(missing(headings),[])
 assert.deepEqual(missing(readings.map(r=>r.topic)),[])
 const skills=[...source('repeat.mjs').matchAll(/'([^']*[А-Яа-яЁё][^']*)'/g)].map(m=>m[1]).filter(s=>s!=='Цель действия')
 assert.deepEqual(missing(skills),[])
})

test('Сообщения сервера переводятся в английском интерфейсе',()=>{
 const messages=[...source('server.mjs').matchAll(/(?:fail\(|,)'([^']*[А-Яа-яЁё][^']*)'/g)].map(m=>m[1])
 assert.ok(messages.length>20)
 assert.deepEqual(missing(messages),[])
 const learn=[...source('public/learn.mjs').matchAll(/Error\('([^']+)'\)/g)].map(m=>m[1])
 assert.deepEqual(missing(learn),[])
})

const cyrillic=/[А-Яа-яЁё]/
const literals=(code,quote)=>[...code.matchAll(quote==='`'?/`([^`]*)`/g:/'((?:[^'\\\n]|\\.)*)'/g)].map(m=>m[1]).filter(s=>cyrillic.test(s))

test('Разборы, чек-листы и уроки переведены целиком',()=>{
 const questions=readings.flatMap(r=>r.qs)
 assert.equal(questions.length,1000)
 for(const q of questions){
  assert.match(q.why,cyrillic)
  assert.ok(q.whyEn||en[q.why],q.q)
  assert.doesNotMatch(q.whyEn||en[q.why],cyrillic)
 }
 for(const p of prompts)for(const [index,text] of p.checklist.entries()){
  const translation=p.checklistEn?.[index]||en[text]
  assert.ok(translation,p.id)
  assert.doesNotMatch(translation,cyrillic)
 }
 // Every Russian literal in app.mjs is interface text, a lesson or a quiz.
 // Plural words go through count(), the RU button label is written in Russian on purpose.
 const own=['Русская версия','занятие','день','текст','тема','навык']
 assert.deepEqual(missing(literals(source('public/app.mjs'),"'").filter(s=>!own.includes(s))),[])
 const learn=source('public/learn.mjs')
 const hints=literals(learn,"'").filter(s=>s.length>3)
 assert.ok(hints.length>=6)
 assert.deepEqual(missing(hints),[])
})

test('Рекомендации Writing переводятся вместе с подставленными значениями',t2=>{
 t2.after(()=>setLang('ru'))
 setLang('en')
 const code=source('public/writing.mjs')
 const body=code.slice(code.indexOf('const TOPIC_WORDS'))
 const texts=[...literals(body,'`').map(s=>s.replace(/\$\{[^}]*\}/g,'7')),...literals(body.replace(/`[^`]*`/g,''),"'")]
 assert.ok(texts.length>40)
 assert.deepEqual(texts.filter(s=>cyrillic.test(t(s))),[])
 assert.equal(t('120 слов. Ориентир — от 100: раскройте каждый пункт задания 2–3 предложениями.'),'120 words. Aim for at least 100: cover each point of the task in 2–3 sentences.')
 assert.equal(t('Не хватает: обращение в начале (Dear Ms. Park, / Hi Daniel,); завершение в конце (Best regards, / Thank you, + имя).'),'Missing: a greeting at the start (Dear Ms. Park, / Hi Daniel,); a closing at the end (Best regards, / Thank you, + name).')
 for(const p of prompts)for(const text of ['','Hello.',"I don't think so. ".repeat(30),'Dear Ms. Park,\n\nThe meeting time is a problem because I work.\n\nCould we meet on Thursday?\n\nBest regards,\nAnna'])
  for(const item of review(text,p))assert.ok(!cyrillic.test(t(item.title)+t(item.message)),item.message)
 setLang('ru')
 assert.match(t(review('',prompts[0])[0].message),/Текста пока нет/)
})
