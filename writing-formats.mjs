export const taskNames = {
  report: 'Task 1',
  essay: 'Task 2',
  email: 'Write an Email',
  sentence: 'Build a Sentence',
  discussion: 'Write for an Academic Discussion'
}
export const durations = {report:20, essay:40, email:7, sentence:1, discussion:10}
export const targets = {report:150, essay:250, email:100, discussion:100}

function normalizeSentence(value) {
  return value.toLowerCase().replace(/[,?.!]/g,'').replace(/\s+/g,' ').trim()
}

export function sentenceAnswer(prompt) {
  return prompt.chunks.join(' ') + prompt.punctuation
}

function matchedSentence(prompt, value) {
  const answers = [sentenceAnswer(prompt), ...(prompt.alternatives || [])]
  const normalized = normalizeSentence(value)
  return answers.find(answer=>normalizeSentence(answer)===normalized)
}

export function correctOrder(prompt, value) {
  return Boolean(matchedSentence(prompt,value))
}

export function assembleSentence(prompt, order) {
  const text = order.map(i=>prompt.chunks[i]).join(' ')
  if (order.length!==prompt.chunks.length) return text
  // The learner chooses word order. Capitalization and commas depend on it.
  return matchedSentence(prompt,text) ?? text + prompt.punctuation
}

// Rebuild the board from a saved draft, including repeated words.
export function placedChunks(prompt, value) {
  const used = []
  const chunks = prompt.chunks.map(normalizeSentence)
  let rest = normalizeSentence(value)
  while (rest) {
    const index = chunks.findIndex((word,i)=>
      !used.includes(i) && (rest===word || rest.startsWith(word+' ')))
    if (index<0) return []
    used.push(index)
    rest=rest.slice(chunks[index].length).trimStart()
  }
  return used
}

export function sentenceBoard(root, field, prompt, translate) {
  const order = placedChunks(prompt,field.value)
  const bank = prompt.chunks.map((_,i)=>i)
  for(let i=bank.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[bank[i],bank[j]]=[bank[j],bank[i]]
  }
  if(bank.every((v,i)=>v===i))bank.reverse()
  const line = root.querySelector('.assembled')
  const tray = root.querySelector('.pieces')
  const reset = root.querySelector('button')
  function refresh() {
    const allUsed = order.length===bank.length
    root.closest('.editor').querySelector('#submit').disabled=!allUsed
    reset.disabled=!order.length
    line.replaceChildren()
    tray.replaceChildren()
    function chip(index,placed) {
      const button=document.createElement('button')
      button.type='button'
      button.textContent=prompt.chunks[index]
      button.disabled=!placed && order.includes(index)
      button.onclick=()=>{
        if (field.readOnly) return
        if (placed) order.splice(order.indexOf(index),1)
        else order.push(index)
        changed()
      }
      return button
    }
    if(!order.length)line.textContent=translate('Выберите фрагменты по порядку')
    for(const i of order)line.append(chip(i,true))
    if(allUsed)line.append(prompt.punctuation)
    for(const i of bank)tray.append(chip(i,false))
  }
  function changed() {
    field.value=assembleSentence(prompt,order)
    field.dispatchEvent(new Event('input'))
    refresh()
  }
  reset.onclick=()=>{
    if(field.readOnly)return
    order.length=0
    changed()
  }
  refresh()
}

function note(title,ok,good,tip) {
  return {title,message:ok?good:tip,status:ok?'ok':'tip'}
}

export function reviewSpecial(source,prompt,words) {
  if(prompt.kind==='sentence'){
    return [note('Порядок слов',correctOrder(prompt,source),
      'Верно. Сравните свой ответ с образцом.',
      'Проверьте место подлежащего, вспомогательного глагола и зависимых частей по образцу.')]
  }
  if(prompt.kind==='discussion'){
    const tokens = new Set(source.toLowerCase().match(/[a-z]+/g))
    const onTopic = prompt.keywords.some(word=>tokens.has(word.toLowerCase()))
    return [
      note('Объём',words>=100,'Ориентир в 100 слов достигнут.','Попробуйте развить ответ до 100 слов, добавив конкретный пример.'),
      note('Связь с дискуссией',onTopic,'В ответе есть лексика темы. Сверьте свою мысль с вопросом преподавателя.','Покажите, как ваша мысль связана с темой обсуждения.'),
      note('Позиция',/\b(I|my|should|would|prefer|agree|believe|better)\b/i.test(source),
        'Есть маркер позиции. Проверьте, что вы добавили собственную мысль.','Сформулируйте свой ответ на вопрос преподавателя.'),
      note('Обоснование',/\b(because|since|for example|for instance|therefore|such as|as a result|so that)\b/i.test(source),
        'Есть маркер объяснения или примера.','Приведите причину или пример в поддержку своей позиции.')
    ]
  }
  const process = Boolean(prompt.visual?.steps)
  const map = Boolean(prompt.visual?.plans)
  const details = process ? /\b(first|then|next|after|before|finally|through|stage|phase|once)\b/i
    : map ? /\b(north|south|east|west|left|right|near|behind|beside|between|replaced|opposite|adjacent|along)\b/i
    : /\d/
  return [
    note('Объём',words>=150,'Минимум в 150 слов достигнут.','Опишите основные особенности и доведите отчёт до 150 слов.'),
    note('Обзор',/\b(overall|in general|on the whole|broadly|notable|main feature|most striking|generally)\b/i.test(source),
      'Есть маркер обзора. Проверьте, отражает ли он главную особенность изображения.','Добавьте общий обзор главных особенностей. Можно начать с Overall.'),
    note('Детали',details.test(source),'Есть ориентиры для описания. Сверьте их с изображением.',
      process?'Опишите этапы или работу частей устройства в логическом порядке.':map?'Уточните расположение объектов и изменения на плане.':'Сравните значения и укажите единицы измерения.'),
    note('Структура',source.trim().split(/\n\s*\n/).length>=3,
      'Текст разделён на абзацы.','Отделите вводную фразу, обзор и группы деталей пустыми строками.'),
    note('Стиль',words>0 && !(/\b(I think|I believe|in my opinion|I feel)\b/i.test(source)),
      'Явных маркеров личного мнения нет.','В отчёте описывайте данные без личной оценки.')
  ]
}
