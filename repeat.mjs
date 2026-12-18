// Derive the practice queue from immutable submitted attempts in chronological order.
import {readings,isCorrect} from './reading.mjs'
const day=86400000
const skills={
 seeds:['Смысл и цель текста','Значение слова','Детали опыта','Смысл и цель текста','Детали опыта'],
 clay:['Детали опыта','Детали опыта','Детали опыта','Значение слова','Цель действия'],
 roof:['Цель действия','Детали опыта','Детали опыта','Значение слова','Цель действия']
}
function skill(r,i){
 if(r.qs[i].type)return r.qs[i].type
 if(r.exam==='IELTS')return ['Подтверждение факта','Противоречие','Недостаточно данных'][r.qs[i].key]
 return skills[r.id][i].replace('Цель действия','Смысл и цель текста')
}
export function repeats(history){
 const queue=new Map()
 for(const a of history){
  const r=readings.find(x=>x.id===a.rid)
  if(!r)continue
  const answers=JSON.parse(a.answers)
  const grouped=new Map()
  r.qs.forEach((q,i)=>{
   const k=skill(r,i)
   grouped.set(k,grouped.get(k)!==false&&isCorrect(q,answers[i]))
  })
  for(const [name,ok] of grouped){
   const k=r.exam+name,old=queue.get(k)
   if(!ok){
    queue.set(k,{name,exam:r.exam,due:a.finished+day,used:[r.id],streak:0})
   }else if(old&&old.due!==null&&a.finished>=old.due&&!old.used.includes(r.id)){
    old.used.push(r.id)
    old.streak++
    old.due=old.streak===2?null:a.finished+3*day
   }
  }
 }
 return [...queue.values()].map(x=>{
  const next=readings.find(r=>r.exam===x.exam&&!x.used.includes(r.id)&&r.qs.some((_,i)=>skill(r,i)===x.name))
  return {...x,next:next?.id||null}
 }).sort((a,b)=>(a.due??Infinity)-(b.due??Infinity))
}
