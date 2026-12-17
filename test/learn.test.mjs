import test from 'node:test'
import assert from 'node:assert/strict'
import {week,streak,plural,filterSets,rewrite,timeLeft,findIssues} from '../public/learn.mjs'

test('Локальные ошибки из контрольных эссе и отмена по точным смещениям',()=>{
 const source="Many people works from home. The cost of living in smaller towns are generally lower. People doesn’t like crowds. My friend work from home. He don't travel. There is too many cars."
 const issues=findIssues(source)
 assert.equal(issues.length,6)
 assert.equal(rewrite(source,issues),'Many people work from home. The cost of living in smaller towns is generally lower. People do not like crowds. My friend works from home. He does not travel. There are too many cars.')
 assert.throws(()=>rewrite('Changed. '+source,issues))
})
test('Не исправляем корректное согласование или вопрос',()=>{
 const ok='Many people work. The cost of living in larger cities is high. The number of workers is stable. A number of people are here. Do we need a car? How can he work? She works. This is very very useful.'
 assert.deepEqual(findIssues(ok),[])
 assert.equal(rewrite('A new day in the the city.',findIssues('A new day in the the city.')),'A new day in the city.')
})
test('Серия дней, граница воскресенья и общая недельная цель',()=>{
 const logs=[13,14,14,15,16].map(d=>({at:+new Date(2026,11,d,13)}))
 const {days,total}=week(logs,new Date(2026,11,17))
 assert.equal(total,4)
 assert.equal(days[0].lessons.length,2)
 assert.equal(days[3].today,true)
 assert.equal(streak(logs,new Date(2026,11,17)),4)
 assert.equal(streak(logs,new Date(2026,11,18)),0)
 assert.equal(plural(12,'день','дня','дней'),'12 дней')
 assert.equal(plural(22,'день','дня','дней'),'22 дня')
})
test('Поиск без учёта регистра, е/ё, статус и закладки',()=>{
 const sets=[{id:'a',title:'Горные озёра',level:'B1'},{id:'b',title:'Город'}]
 const find=(q,mode)=>filterSets(sets,q,mode,['a'],['b'],[])
 assert.deepEqual(find('ОЗЕРа b1','favorites'),[sets[0]])
 assert.deepEqual(find('','new'),[sets[0]])
 assert.deepEqual(find('гор','open'),[sets[1]])
 assert.deepEqual(find('Город','done'),[])
})
test('Таймер Writing учитывает реальное время и паузу',()=>{
 assert.equal(timeLeft({end:10000},5001),5)
 assert.equal(timeLeft({end:10000},16000),0)
 assert.equal(timeLeft({remaining:17},99999),17)
})
