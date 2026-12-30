// Presentation-independent helpers. Dates follow the local calendar, not UTC midnight.
export function week(logs,now=new Date()){
 const monday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7)
 const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((name,i)=>{
  const date=new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+i)
  const lessons=logs.filter(e=>new Date(e.at).toDateString()===date.toDateString())
  return {name,date,today:date.toDateString()===now.toDateString(),lessons}
 })
 return {days,total:days.reduce((n,d)=>n+d.lessons.length,0)}
}
export function streak(logs,today=new Date()){
 const dates=new Set(logs.map(e=>new Date(e.at).toDateString()))
 const date=new Date(today)
 let total=0
 if(!dates.has(date.toDateString()))date.setDate(date.getDate()-1)
 while(dates.has(date.toDateString())){
  total++
  date.setDate(date.getDate()-1)
 }
 return total
}
export function plural(number,one,two,many){
 const b=number%10,h=number%100
 return number+' '+(h>=11&&h<=14?many:b===1?one:b>=2&&b<=4?two:many)
}
export function filterSets(sets,query,mode,favorites,active,finished){
 const normalize=s=>s.toLowerCase().replaceAll('ё','е')
 const words=normalize(query).trim().split(/\s+/)
 return sets.filter(p=>{
  const text=normalize([p.title,p.titleEn,p.topic,p.level,p.heading,p.prompt,p.category,p.format,...(p.types||[])].join(' '))
  return words.every(w=>text.includes(w))&&(
   mode==='all'||mode==='favorites'&&favorites.includes(p.id)||
   mode==='open'&&active.includes(p.id)||mode==='done'&&finished.includes(p.id)||
   mode==='new'&&!active.includes(p.id)&&!finished.includes(p.id))
 })
}
// Suggestions are anchored to the version in which they were detected.
export function rewrite(body,issues){
 let before=0,out=''
 for(const issue of issues){
  if(issue.start<before||issue.end<=issue.start||body.slice(issue.start,issue.end)!==issue.original)
   throw Error('Текст изменился. Проверьте его ещё раз.')
  out+=body.slice(before,issue.start)+issue.replacement
  before=issue.end
 }
 return out+body.slice(before)
}
export function timeLeft(t,now=Date.now()){
 return t.end?Math.max(0,Math.ceil((t.end-now)/1000)):t.remaining
}

// Small deterministic hints for frequent learner mistakes. Never mark a whole essay "correct".
const agreementRules=[
 [/\b((?:the |a )?cost of (?:living|housing|transport|education|rent|food)(?: (?:in|for) (?:[a-z-]+ ){0,3}(?:cities|areas|towns|villages|students|families|residents|employees|workers|countries))? )(are|were|have)\b/gi,
  'Главное слово cost стоит в единственном числе. Слова после of не меняют форму сказуемого.'],
 [/\b(the (?:number|price|quality|availability|use|impact) of (?:[a-z-]+ ){0,2}(?:jobs|houses|cities|cars|workers|services|schools|buses|people|students|technologies) )(are|were|have)\b/gi,
  'Согласуйте сказуемое с главным существительным в единственном числе перед of.'],
 [/\b((?:(?:many|most|some|young|older|these|those|more|fewer|the) )?(?:people|employees|students|workers|children|cities|companies|they|we) )(doesn['’]t|does not|works|lives|wants|prefers|needs|makes|thinks|believes|is|has|was)\b/gi,
  'Подлежащее во множественном числе. Проверьте форму глагола.'],
 [/\b((?:he|she|it|my friend|everyone|everybody|someone|nobody) )(don['’]t|do not|work|live|want|prefer|need|believe|think|have|are)\b/gi,
  'Здесь нужно согласование с третьим лицом единственного числа.'],
 [/\b(there )(is|was)(?= (?:too |so )?(?:many|several|a few|numerous) [a-z]+)/gi,
  'При перечислении нескольких предметов после there используется форма множественного числа.']
]
const forms={is:'are',was:'were',are:'is',were:'was',has:'have',have:'has',"doesn't":'do not','does not':'do not',"don't":'does not','do not':'does not'}
export function findIssues(text){
 if(typeof text!=='string')return []
 const out=[]
 for(const [pattern,reason] of agreementRules){
  for(const m of text.matchAll(pattern)){
   const left=text.slice(Math.max(0,m.index-75),m.index)
   // Only flag a noun as the subject when it is not part of a prepositional phrase.
   if(/\b(?:in|of|for|with|to|by|from|among|between|about|near|against|on|at|into|around|outside)\s+(?:[\w-]+\s+){0,4}$/i.test(left))continue
   if(/\b(?:if|wish|whether|should|would|could|may|might|can|did|do|does|as if|help|let|make|and|or)\s*$/i.test(left)&&!/\b(?:people|we|they|students|workers)\b/i.test(m[1]))continue
   const word=m[2].toLowerCase().replace('’',"'")
   const replacement=forms[word]??(word.endsWith('s')?word.slice(0,-1):word+'s')
   out.push({start:m.index,end:m.index+m[0].length,original:m[0],replacement:m[1]+replacement,reason})
  }
 }
 for(const m of text.matchAll(/\b(the|a|an|to|of|for|in|is|are|can|many|from|at|on|my|this|very|their|our|by|with|and|that|has|not|was|will)\s+\1\b/gi)){
  if(/^(that|very|to|not)$/i.test(m[1]))continue
  out.push({start:m.index,end:m.index+m[0].length,original:m[0],replacement:m[1],reason:'Возможно, слово случайно повторилось при наборе.'})
 }
 let end=0
 return out.sort((a,b)=>a.start-b.start||b.end-a.end).filter(issue=>{
  if(issue.start<end)return false
  end=issue.end
  return true
 }).slice(0,24)
}
