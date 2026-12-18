import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readingBand,recentReading,writingBand} from '../public/scores.mjs'

test('Practice scores preserve IELTS anchors and the 2026 TOEFL scale',()=>{
  for(const [raw,band] of [[0,0],[15,5],[23,6],[30,7],[35,8],[40,9]]){
    assert.equal(readingBand('IELTS',raw,40),band)
  }
  assert.equal(readingBand('TOEFL',0,5),1)
  assert.equal(readingBand('TOEFL',5,5),6)
  assert.equal(readingBand('TOEFL',5,10),3.5)
  for(const exam of ['TOEFL','IELTS']){
    let last = 0
    for(let n=0;n<=40;n++){
      const band = readingBand(exam,n,40)
      assert.ok(band>=last && Number.isInteger(band*2))
      last=band
    }
  }
  assert.throws(()=>readingBand('IELTS',0,0),RangeError)
})

test('Rolling estimate uses the latest result per passage at the same level',()=>{
  const catalog=Array.from({length:12},(_,id)=>({id,exam:id===10?'IELTS':'TOEFL',level:id===11?'B1':'B2'}))
  const attempts=catalog.map(({id})=>({rid:id,finished:id+1,score:id<2||id>=10?0:5}))
  attempts.push({rid:9,finished:18,score:2},{rid:8,finished:null,score:0})
  assert.deepEqual(recentReading(catalog,attempts,'TOEFL','B2'),{correct:37,total:40,band:5.5})
  assert.equal(recentReading(catalog,attempts,'IELTS','C1'),null)
})

test('A copied prompt receives no credit and short replies are capped',()=>{
  const prompt={prompt:'A new job on campus.',kind:'essay',exam:'IELTS'}
  const version={body:prompt.prompt.repeat(60),feedback:[{status:'ok'}],words:300}
  assert.equal(writingBand(prompt,version,[]),0)
  assert.equal(writingBand(prompt,{...version,body:'I prefer to work independently.',words:5},[]),1)
})

test('Padding an answer with repeated paragraphs or prompt text does not earn full length credit',()=>{
  const prompt={prompt:'When do you prefer to study and why? Describe your usual routine.',kind:'discussion',exam:'TOEFL'}
  const paragraph='I prefer early mornings because I can think clearly and nobody interrupts my work. '
  const score=body=>writingBand(prompt,{body,words:body.trim().split(/\s+/).length,feedback:[{status:'ok'}]},[])
  assert.ok(score(paragraph.repeat(8))<=2)
  assert.ok(score((prompt.prompt.toUpperCase()+' ').repeat(8)+paragraph)<=2)
  assert.equal(score(prompt.prompt),1)
  const extra='My classes begin at nine, so I have an hour to review the lecture notes before breakfast. For example, last week I used this time to prepare for a difficult chemistry exam. Later in the day the library gets busy and finding a quiet space becomes almost impossible. A friend has the opposite experience as she has to drive her children to school every morning. We sometimes meet after lunch to compare our solutions and ask each other questions about the material.'
  assert.ok(score(paragraph+extra)>=5.5)
})
