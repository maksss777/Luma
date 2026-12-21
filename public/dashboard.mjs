import {t,getLang} from './i18n.mjs'
import {enter} from './motion.mjs'

// Each moving part is its own group, so reduced motion can stop them all.
// Colours come from the slide (--art-a, --art-b, --art-c) to tint one drawing three ways.
export const art=`<svg class="art" viewBox="0 0 300 240" fill="none" aria-hidden="true">
 <g stroke="#282541" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
  <circle class="blob" cx="160" cy="120" r="94" fill="var(--art-a)"/>
  <ellipse class="orbit" cx="160" cy="120" rx="134" ry="44" stroke-width="2.4" stroke-dasharray="3 11" transform="rotate(-16 160 120)"/>
  <path class="squiggle" d="M14 206c20-24 34 20 54-4s34 18 54-6" stroke-width="4"/>
  <g transform="translate(98 38) rotate(-8)"><g class="sheet">
   <rect width="120" height="156" rx="13" fill="#fffdfa"/>
   <path d="M18 26h64" stroke-width="6"/>
   <path d="M18 44h42" stroke="#9d96c4"/>
   <circle cx="27" cy="74" r="9" fill="var(--art-b)"/><path d="m22 74 4 4 6-7" stroke-width="2.6"/>
   <path d="M45 74h56" stroke="#9d96c4"/>
   <circle cx="27" cy="102" r="9" fill="var(--art-b)"/><path d="m22 102 4 4 6-7" stroke-width="2.6"/>
   <path d="M45 102h44" stroke="#9d96c4"/>
   <circle cx="27" cy="130" r="9" fill="#fffdfa"/>
   <path class="typing" d="M45 130h50" stroke="#9d96c4" stroke-dasharray="50" />
  </g></g>
  <g transform="translate(226 78) rotate(30)"><g class="pencil">
   <rect x="-10" y="-14" width="20" height="16" rx="5" fill="#ff9c8a"/>
   <rect x="-10" y="2" width="20" height="78" rx="2" fill="#ffbd58"/>
   <path d="M-10 80h20l-10 20z" fill="#ffe7cf"/>
   <path d="m-3 93 3 7 3-7z" fill="#282541"/>
   <path d="M0 10v62" stroke="#e08a2c" stroke-width="2"/>
  </g></g>
  <g transform="translate(222 166)"><g class="bubble">
   <path d="M10 0h48a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10H30L16 56V44h-6A10 10 0 0 1 0 34V10A10 10 0 0 1 10 0Z" fill="var(--art-c)"/>
   <text x="34" y="30" font-size="21" font-weight="800" fill="#282541" stroke="none" text-anchor="middle" font-family="Onest,sans-serif">Aa</text>
  </g></g>
  <path class="spark" d="M54 34q3 21 23 24-20 3-23 24-3-21-23-24 20-3 23-24Z" fill="#ffbd58"/>
  <path class="spark small" d="M268 18q2 12 13 14-11 2-13 14-2-12-13-14 11-2 13-14Z" fill="#fffdfa"/>
  <circle class="dot" cx="36" cy="128" r="7" fill="var(--art-b)"/>
  <circle class="dot late" cx="282" cy="120" r="5" fill="#282541"/>
 </g>
</svg>`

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
 root.innerHTML=`<div class="row"><h3>${icon('star')}${t('Слово дня')}</h3>
 <div class="arrows"><button class="round" aria-label="${t('Предыдущее слово')}">${icon('back')}</button><button class="round" aria-label="${t('Следующее слово')}">${icon('arrow')}</button></div></div>
 <div class="word" aria-live="polite"></div><button class="link" aria-expanded="false"></button>`
 const panel=root.querySelector('.word'),flip=root.querySelector('.link')
 function reveal(show){
  flip.setAttribute('aria-expanded',String(show))
  flip.textContent=show?t('Скрыть значение'):t('Показать значение')
  const meaning=panel.querySelector('strong')
  meaning.hidden=!show
  panel.querySelector('p').hidden=show
  if(show)enter(meaning,0,7)
 }
 function display(direction){
  const [word,translation,definition,example]=words[current]
  panel.innerHTML=`<b lang="en">${word}</b><p lang="en">${example}</p><strong>${getLang()==='ru'?translation:definition}</strong>`
  reveal(false)
  enter(panel,24*direction,0)
 }
 root.querySelectorAll('.round').forEach((button,i)=>button.onclick=()=>{
  const step=i?1:-1
  current=(current+step+words.length)%words.length
  display(step)
 })
 flip.onclick=()=>reveal(flip.getAttribute('aria-expanded')==='false')
 display(0)
}
