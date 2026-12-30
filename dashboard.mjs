import {t,getLang} from './i18n.mjs'
import {enter,cascade,turn} from './motion.mjs'

// Two rows of levels: each cell shows how much of the level is done.
export const levelRows=lines=>lines.map(line=>`<div class="levelRow ${line.tab==='read'?'rc':'wc'}"><b>${line.name}</b><div>${line.levels.map((level,i)=>`<button class="cell${level.open?' open':''}" data-tab="${line.tab}" data-level="${level.name}" style="--share:${level.total?level.done/level.total:0};--i:${i}"
 aria-label="${line.name} · ${level.name} · ${t('Пройдено · {n} / {m}',{n:level.done,m:level.total})}"><b>${level.name}</b><small>${level.done} / ${level.total}</small></button>`).join('')}</div></div>`).join('')

export function levelPicker(root,lines,selected,select){
 root.innerHTML=levelRows(lines)
 const buttons=root.querySelectorAll('.cell')
 const mark=(tab,level)=>buttons.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.tab===tab&&el.dataset.level===level)))
 buttons.forEach(el=>el.onclick=()=>{
  mark(el.dataset.tab,el.dataset.level)
  select(el.dataset.tab,el.dataset.level)
 })
 mark(...selected)
}

const words=[
 ['adapt','приспосабливаться','to adjust to new conditions','Cities must adapt to a warmer climate.'],
 ['evidence','свидетельства, данные','facts that support a claim','The study found little evidence of a link.'],
 ['decline','снижение','a fall in quantity or quality','The chart shows a steady decline in sales.'],
 ['emerge','появляться','to appear or become known','A clear pattern emerged in the second year.'],
 ['assess','оценивать','to judge the value or impact of something','Researchers assessed the effect of traffic noise.'],
 ['sustain','поддерживать','to keep something going over time','The region cannot sustain this rate of growth.'],
 ['outcome','результат','the result of an event or process','Class size may affect learning outcomes.'],
 ['gradually','постепенно','slowly over a period of time','Demand gradually rose to its previous level.'],
 ['reliable','надёжный','able to be trusted','A larger sample gives more reliable results.'],
 ['exceed','превышать','to be greater than a given amount','In July, demand exceeded supply.'],
 ['retain','сохранять','to keep or hold on to something','These soils retain water even in summer.'],
 ['distinct','отчётливый, отдельный','clearly different or separate','The process has three distinct stages.'],
 ['allocate','распределять','to set aside for a particular purpose','The council allocated more funds to schools.'],
 ['overall','в целом','considering everything together','Overall, the share of commuters fell.']
]

export function vocabulary(root,icon){
 const today=new Date()
 let current=(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000)%words.length
 root.innerHTML=`<div class="row"><h3>${t('Слово дня')}</h3>
 <div class="arrows"><button class="round" aria-label="${t('Предыдущее слово')}">${icon('back')}</button><button class="round" aria-label="${t('Следующее слово')}">${icon('arrow')}</button></div></div>
 <div class="word" aria-live="polite"></div><button class="link" aria-expanded="false"></button>`
 const panel=root.querySelector('.word'),flip=root.querySelector('.link')
 function reveal(show){
  flip.setAttribute('aria-expanded',String(show))
  flip.textContent=show?t('Скрыть значение'):t('Показать значение')
  const meaning=panel.querySelector('strong')
  meaning.hidden=!show
  panel.querySelector('p').hidden=show
 }
 function display(turned){
  const [word,translation,definition,example]=words[current]
  panel.innerHTML=`<b lang="en">${word}</b><p lang="en">${example}</p><strong>${getLang()==='ru'?translation:definition}</strong>`
  reveal(false)
  if(turned){enter(panel,turned*30,0);cascade([panel.querySelector('b')])}
 }
 root.querySelectorAll('.round').forEach((button,i)=>button.onclick=()=>{
  current=(current+(i?1:-1)+words.length)%words.length
  display(i?1:-1)
 })
 flip.onclick=()=>{reveal(flip.getAttribute('aria-expanded')==='false');turn(root)}
 display(0)
}
