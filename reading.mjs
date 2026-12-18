// Original mini-practice sets. Keys and rationales stay server-side until submission.
import { comparisons } from './ielts-comparisons.mjs'
import { completions } from './ielts-completion.mjs'
import { argumentsReading } from './ielts-arguments.mjs'
import { wordReadings } from './toefl-words.mjs'
import { toeflReading } from './toefl-reading.mjs'

const ielts=['True','False','Not Given']
const set=(id,exam,title,topic,level,heading,body,qs)=>({id,exam,title,topic,level,heading,body,qs:qs.map(([q,key,why,quote,options])=>({q,key,why,quote,options:options||ielts}))})
const originals=[
set('lakes','IELTS','Жизнь горных озёр','Природа','B1','Life in mountain lakes',`For years, a small lake high in the mountains seemed almost empty to visitors. Its water was remarkably clear, and even on warm afternoons few insects could be seen above the surface. A group of students decided to find out what was living beneath it.

The team collected water from three different depths. They returned to the same points every two weeks from June to September. In earlier surveys, researchers had taken samples only at the surface. The students brought a portable microscope so they could examine the samples before the journey down the mountain.

The clearest water was at the surface. Yet the highest concentration of microscopic algae was recorded four metres below it. Here, enough sunlight reached the algae for growth, while the water offered some protection from intense ultraviolet light. The algae provided food for tiny animals that were almost invisible to the naked eye.

In September, the students left a temperature sensor in the lake. It records a reading every hour, even under ice. The team plans to compare those measurements with the results of a second summer survey before drawing conclusions about seasonal change.`,[
['The students collected samples at more than one depth.',0,'Three different depths означает три разные глубины.','The team collected water from three different depths.'],
['Earlier surveys included samples from the bottom of the lake.',1,'В предыдущих исследованиях воду брали только у поверхности.','researchers had taken samples only at the surface'],
['The students travelled to the lake by helicopter.',2,'Способ передвижения не указан. Упоминание пути вниз не доказывает и не исключает полёт.',''],
['The greatest concentration of algae was found at the surface.',1,'Самая прозрачная вода и максимальная концентрация водорослей были на разных глубинах.','the highest concentration of microscopic algae was recorded four metres below it'],
['The sensor continues to collect data when the lake is frozen.',0,'Even under ice означает, что лёд не прерывает измерения.','It records a reading every hour, even under ice.']]),
set('library','IELTS','Библиотека вещей','Общество','B1','Borrowing instead of buying',`When a neighbourhood library was renovated, a storage room became a lending centre for household tools. Residents with a library card could borrow a drill, a ladder or a sewing machine for up to seven days. No extra membership fee was required.

In the first month, the sewing machines attracted more requests than any other item. The librarians had expected the drills to be the most popular. To reduce waiting times, the centre introduced an online booking system in May. Visitors could still reserve tools at the desk.

Every Friday, volunteers checked returned equipment. Tools that needed repairs were kept off the shelves until a second inspection confirmed they were safe. At the end of the year, the centre held a workshop where residents could learn how to repair their own possessions.`,[
['The new lending centre occupied a former storage space.',0,'Бывшую кладовую превратили в пункт выдачи.','a storage room became a lending centre'],
['Borrowing tools required a separate membership payment.',1,'В тексте прямо исключён дополнительный взнос.','No extra membership fee was required.'],
['The library purchased the sewing machines abroad.',2,'Страна покупки не названа.',''],
['Drills received the most requests in the first month.',1,'Ожидания сотрудников отличались от фактического спроса.','the sewing machines attracted more requests than any other item'],
['In-person reservations remained available after May’s change.',0,'Слово still подтверждает, что способ сохранился.','Visitors could still reserve tools at the desk.']]),
set('light','IELTS','Город после заката','Технологии','B2','A different kind of street light',`A coastal town tested a new street lighting scheme on two residential roads. Rather than replacing every lamp, engineers fitted shields to existing fixtures. These directed light towards the pavement and away from bedroom windows. A nearby road kept its original lights for comparison.

Before the trial, residents were asked to rate the brightness of their rooms at night. The same residents completed a second questionnaire six weeks later. Most reported darker bedrooms, although several noticed no change. The survey did not ask about the quality of their sleep.

Measurements showed that the average amount of light reaching the pavement had remained stable. The shields did not reduce electricity consumption. The council postponed a decision about expanding the scheme until the cost of routine maintenance could be estimated.`,[
['Engineers installed shields on lamps already in use.',0,'Existing fixtures — уже установленные светильники.','engineers fitted shields to existing fixtures'],
['The comparison road also received the new shields.',1,'Для сравнения освещение оставили прежним.','A nearby road kept its original lights for comparison.'],
['All of the residents reported darker rooms.',1,'Several noticed no change прямо опровергает all.','several noticed no change'],
['Residents slept longer after the change.',2,'Продолжительность сна не измеряли. Это не доказывает отсутствие изменений.',''],
['The town obtained the shields from a local company.',2,'Происхождение оборудования неизвестно.','']]),
set('seeds','TOEFL','Как путешествуют семена','Природа','B1','The journey of a seed',`Some plants produce seeds with thin wings. When a seed falls, the wing causes it to spin, slowing its descent. This extra time in the air gives the wind a greater opportunity to carry the seed away from the parent tree.

A student group built paper models to investigate the effect of wing length. They dropped each model from the same height inside a hall with the windows closed. The longest wings produced the slowest falls, but none of the models travelled far from the point of release.

The students then repeated the experiment with a fan. This time, the slowest models landed farthest away. The experiment illustrated how two factors, the design of a seed and the movement of air, can work together to influence where a seed lands.`,[
['What is the main topic of the passage?',1,'Оба опыта показывают совместную роль формы и ветра.','the design of a seed and the movement of air',['How trees absorb water','How seed structure and wind affect dispersal','Why seeds grow in groups','How to measure tree height']],
['What does “descent” mean in the first paragraph?',2,'Семя движется вниз, пока падает.','When a seed falls',['Growth','Rotation','Downward movement','Distance']],
['What was kept constant in the first experiment?',0,'Высота запуска была одинаковой.','from the same height',['Release height','Wing length','Fall time','Landing point']],
['Why did the students use a fan?',3,'Во втором опыте появился направленный поток воздуха.','the movement of air',['To warm the hall','To dry the models','To record time','To introduce air movement']],
['Which models landed farthest away in the second experiment?',1,'Найдите результат после включения вентилятора.','the slowest models landed farthest away',['The heaviest','Those that fell most slowly','The fastest','Those without wings']]]),
set('clay','TOEFL','Следы древних ремёсел','История','B2','Reading the marks on clay',`At an excavation near a river, archaeologists found hundreds of small pieces of pottery. Although few pieces could be joined together, many carried parallel lines on their outer surfaces. One explanation was that the lines had been added for decoration.

To explore another possibility, the researchers pressed wet clay against woven baskets and allowed it to dry. The baskets left patterns similar to the lines on the ancient pottery. Different weaving techniques produced different distances between the lines.

The result suggests that baskets may have supported the clay while pots were being shaped. It does not establish that every marked pot was made in this way. A tool drawn across soft clay could sometimes leave a similar impression, so the team is now studying the edges of each mark.`,[
['What was one early explanation for the lines?',0,'Первое предположение касается украшения.','added for decoration',['They were decorative','They indicated price','They identified owners','They measured volume']],
['What did the researchers do with wet clay?',2,'Ищите описание опыта.','pressed wet clay against woven baskets',['Painted it','Washed it','Pressed it against baskets','Placed it in the river']],
['What changed with the weaving technique?',1,'Речь идёт о расстоянии между полосами.','different distances between the lines',['Clay colour','Spacing of marks','Water temperature','Age of pottery']],
['What does “establish” mean here?',3,'Результат предполагает, но не доказывает.','It does not establish',['Build','Decorate','Delay','Prove']],
['Why does the author mention a tool?',0,'Есть и другой способ оставить такой след.','a similar impression',['To offer an alternative explanation','To date the pots','To describe basket prices','To prove all pots were identical']]]),
set('roof','TOEFL','Сады на крышах','Город','B2','A garden above the city',`On a university campus, two adjacent buildings were used to study the effect of rooftop gardens. The buildings had the same design and faced the same direction. One roof was covered with shallow containers of soil and plants, while the other remained bare.

Sensors recorded surface temperatures at noon over a month. On sunny days the planted roof was cooler than the bare one. On cloudy days the difference was smaller. Evaporation from the soil and the shade provided by leaves could both explain this pattern.

The researchers wanted to know how much each process contributed. In a follow-up study they added a third surface covered by an artificial screen that provided shade without any wet soil. This allowed them to investigate the effect of shade separately.`,[
['Why mention that the buildings had the same design?',1,'Сходство зданий делает сравнение надёжнее.','the same design',['To explain costs','To show the buildings were comparable','To describe their age','To identify their owners']],
['When were temperatures measured?',2,'Noon — полдень.','at noon',['At sunrise','At midnight','At midday','At dusk']],
['What happened on cloudy days?',3,'Разрыв между температурами уменьшался.','the difference was smaller',['The soil dried out','Both roofs froze','Sensors stopped','Temperatures were closer']],
['What does “bare” refer to?',0,'Вторую крышу противопоставляют засаженной.','while the other remained bare',['Without the garden','Newly built','Poorly maintained','Painted green']],
['What was the purpose of the screen?',2,'Экран отделяет влияние тени от испарения.','investigate the effect of shade separately',['To block rain','To protect sensors','To isolate the effect of shade','To increase soil moisture']]])
]
const originalTypes = {
  seeds:['Main idea','Vocabulary','Detail','Purpose','Detail'],
  clay:['Detail','Detail','Detail','Vocabulary','Purpose'],
  roof:['Purpose','Detail','Detail','Vocabulary','Purpose']
}

export const readings = [
  ...originals.map(r => ({
    ...r, format: r.exam === 'IELTS' ? 'True / False / Not Given' : 'Read an Academic Passage',
    qs:r.qs.map((question,i)=>({...question,type:originalTypes[r.id]?.[i] || 'True / False / Not Given'}))
  })),
  ...completions, ...comparisons, ...argumentsReading, ...wordReadings, ...toeflReading
]

export function exercise(r) {
  const { qs, ...rest } = r
  return {...rest, qs: qs.map(({q,options,type,key,layout,labels,active}) => ({
    q, options, type, layout, labels, active,
    limit: Array.isArray(key) ? key.length : undefined
  }))}
}

export function validAnswer(question, answer) {
  if (answer === null) return true
  if (typeof question.key === 'string') return typeof answer === 'string' && answer.length <= 80
  const inRange = n => Number.isInteger(n) && n >= 0 && n < question.options.length
  if (!Array.isArray(question.key)) return inRange(answer)
  return Array.isArray(answer) && answer.length <= question.key.length &&
    new Set(answer).size === answer.length && answer.every(inRange)
}

export function isCorrect(question, answer) {
  const {key, accept = []} = question
  if (answer == null || !validAnswer(question, answer)) return false
  if (Array.isArray(key)) return key.length === answer.length && key.every(n => answer.includes(n))
  if (typeof key === 'string') {
    const normalized = answer.trim().toLowerCase()
    return [key,...accept].some(value => value.toLowerCase() === normalized)
  }
  return key === answer
}

export function grade(r, answers) {
  return r.qs.map((question,i) => {
    const {key,why,whyEn,quote} = question
    return {key,why,whyEn,quote,correct:isCorrect(question,answers[i])}
  })
}
