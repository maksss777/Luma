import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {t,count,setLang,getLang,locale,weekdays,nameOf,titles,en} from '../public/i18n.mjs'
import {readings} from '../reading.mjs'
import {prompts} from '../public/writing.mjs'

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
 const ids=[...readings,...prompts].map(x=>x.id)
 assert.deepEqual(ids.filter(id=>!titles[id]),[])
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
