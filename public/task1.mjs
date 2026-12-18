// Original practice data. The chart and its accessible table use the same rows.
const charts = [
  // level, type, Russian title, subject, unit, categories, series
  ['A1','Pie charts','Дорога до школы','how pupils travelled to school in two towns','%','On foot|Bus|Car|Bike',
    {'Town A':[35,30,25,10],'Town B':[18,42,15,25]}],
  ['A2','Pie charts','Семейные расходы','the distribution of monthly spending in two households','%','Rent|Food|Travel|Leisure|Other',
    {'Family A':[40,25,10,15,10],'Family B':[32,20,25,8,15]}],
  ['B1','Pie charts','Книги в библиотеке','the shares of books lent by a library in two years','%','Fiction|Science|History|Art|Other',
    {2005:[40,12,23,10,15],2025:[32,27,16,14,11]}],
  ['B2','Pie charts','Отходы в городе','the composition of municipal waste before and after a recycling campaign','%','Food|Plastic|Paper|Glass|Metal|Other',
    {Before:[33,20,22,12,8,5],After:[45,14,15,6,5,15]}],
  ['C1','Pie charts','Распределение грантов','the allocation of grant funding by three research foundations','%','Health|Climate|Education|Industry|Arts',
    {Elm:[38,20,17,15,10],Birch:[27,32,18,9,14],Oak:[25,17,16,36,6]}],
  ['C2','Pie charts','Структура экспорта','the composition of export revenue in an island economy at three points in time','%','Textiles|Minerals|Software|Food|Services|Other',
    {1990:[36,28,2,17,10,7],2005:[24,31,8,14,15,8],2025:[12,13,27,11,29,8]}],
  ['A1','Bar chart','Спорт после школы','the number of pupils who joined four sports clubs','Pupils','Football|Tennis|Swimming|Cycling',
    {'School A':[30,10,25,15],'School B':[18,15,20,28]}],
  ['A2','Bar chart','Посещения зоопарка','monthly visits to a zoo in two different years','Visits (thousands)','May|June|July|Aug|Sept',
    {2015:[15,25,52,48,21],2025:[23,30,42,56,34]}],
  ['B1','Bar chart','Потребление воды','daily household water use in three cities','Litres per person','Bathing|Laundry|Cooking|Garden',
    {Adale:[45,26,12,34],Barton:[60,24,9,18],Cove:[37,31,14,45]}],
  ['B2','Bar chart','Гибкий график','the percentage of employees with flexible hours in five sectors','% of employees','Retail|Finance|IT|Education|Health',
    {2010:[12,25,33,15,8],2018:[19,39,58,24,17],2025:[24,56,82,41,21]}],
  ['C1','Bar chart','Стоимость поездок','the average cost per passenger journey by mode and region','Cost in dollars','Rail|Coach|Taxi|Ferry|Tram',
    {Central:[12,6,21,9,4],Coastal:[16,8,19,5,6],Upland:[22,7,27,16,3]}],
  ['C2','Bar chart','Охват переподготовкой','participation in employer-funded retraining by age and contract type','Participation (%)','18–24|25–34|35–44|45–54|55–64|65+',
    {Permanent:[39,57,52,46,35,18],Temporary:[22,26,28,25,19,9],Freelance:[15,32,36,33,22,21]}],
  ['A1','Line graph','Продажи фруктов','the daily sales of two kinds of fruit at a market','Kilograms','Mon|Tue|Wed|Thu|Fri',
    {Apples:[20,25,22,30,40],Pears:[35,30,29,25,20]}],
  ['A2','Line graph','Температура в двух городах','average daytime temperatures in two cities over six months','Degrees Celsius','Jan|Feb|Mar|Apr|May|Jun',
    {Westport:[8,9,12,14,18,21],Easton:[2,5,9,15,21,27]}],
  ['B1','Line graph','Развитие велосети','the length of cycle routes in three towns','Kilometres','2000|2005|2010|2015|2020|2025',
    {Cliff:[14,18,25,30,47,62],Lake:[30,32,33,38,42,46],Bridge:[5,10,24,41,55,60]}],
  ['B2','Line graph','Покупки в интернете','the proportion of retail purchases made online by product category','Online purchases (%)','2014|2016|2018|2020|2022|2024',
    {Clothes:[12,15,23,45,41,44],Books:[36,42,47,55,58,61],Food:[3,5,9,25,17,19]}],
  ['C1','Line graph','Выработка электроэнергии','electricity generation by source in a coastal region','Output (GWh)','2000|2005|2010|2015|2020|2025',
    {Gas:[89,110,103,94,71,54],Wind:[8,12,25,58,79,109],Hydro:[52,48,59,43,65,61],Solar:[1,3,8,24,48,76]}],
  ['C2','Line graph','Продуктивность труда','changes in hourly labour productivity relative to the base year across four industries','Index (2000 = 100)','2000|2005|2010|2015|2020|2025',
    {Logistics:[100,112,103,125,131,142],Manufacturing:[100,128,113,143,156,173],Retail:[100,105,101,110,96,119],Construction:[100,97,88,99,107,102]}],
  ['A1','Table','Домашние животные','the numbers of pets kept by children in three classes','Animals','Dogs|Cats|Fish|Birds',
    {'Class 1':[8,6,4,2],'Class 2':[4,9,5,0],'Class 3':[5,5,12,1]}],
  ['A2','Table','Время в пути','the time taken to travel from four villages to the nearest town','Minutes','Hill|Bay|Lake|Park',
    {Bus:[35,20,45,15],Car:[22,16,30,12],Bicycle:[50,30,65,18]}],
  ['B1','Table','Аренда жилья','average monthly rents for different homes in four districts','Rent in euros','North|South|East|West',
    {Studio:[580,720,510,620],'One bedroom':[660,875,650,760],'Two bedrooms':[840,1190,810,1010]}],
  ['B2','Table','Выпускники университетов','the percentage of graduates employed within six months of completing their studies','Employed (%)','Law|Science|Media|Design|Medicine',
    {2010:[75,69,72,56,96],2015:[73,80,66,64,94],2020:[68,86,52,50,98],2025:[79,88,65,74,97]}],
  ['C1','Table','Расходы на исследования','research spending as a share of national income in five economies','Share of GDP (%)','A|B|C|D|E',
    {2000:[1.4,2.8,0.6,1.9,3.1],2010:[2.1,2.6,1.3,2.0,3.4],2020:[3.2,2.1,2.4,2.3,3.2],2025:[3.5,2.2,2.9,2.3,3.7]}],
  ['C2','Table','Утечки в водопроводе','the estimated proportion of treated water lost in distribution in six regions','Water loss (%)','NE|NW|SE|SW|Central|Islands',
    {1995:[17,26,23,15,12,33],2005:[16,21,24,18,10,31],2015:[12,19,15,17,11,24],2025:[9,14,16,12,7,21]}],
  ['A1','Mixed charts','Кинотеатр','cinema admissions and the share of tickets bought by children','Admissions','Mon|Tue|Wed|Thu|Fri',
    {Visitors:[100,120,140,180,260]},'Child tickets (%)',[25,30,35,20,40]],
  ['A2','Mixed charts','Отель у моря','the number of rooms booked and the average room rate at a hotel','Rooms booked','Mar|Apr|May|Jun|Jul|Aug',
    {Rooms:[20,30,55,72,84,80]},'Average price ($)',[60,65,75,88,110,115]],
  ['B1','Mixed charts','Музейная программа','museum attendance and the percentage of visitors joining guided tours','Visitors (thousands)','2010|2013|2016|2019|2022|2025',
    {Adults:[36,40,48,55,42,61],Children:[18,22,26,24,29,34]},'Guided tours (%)',[23,24,32,36,45,39]],
  ['B2','Mixed charts','Школьное питание','the number of school lunches served and food waste per meal','Meals (thousands)','2019|2020|2021|2022|2023|2024',
    {Paid:[45,32,35,42,47,48],Free:[12,20,22,25,27,35]},'Waste per meal (g)',[95,101,92,72,69,58]],
  ['C1','Mixed charts','Городские перевозки','changes in passenger journeys by mode and the average time spent commuting','Journeys (millions)','2005|2010|2015|2020|2025',
    {Bus:[110,106,108,71,96],Metro:[40,58,79,59,114],Rail:[33,34,42,29,48]},'One-way commute (min)',[46,42,39,36,41]],
  ['C2','Mixed charts','Научные публикации','publication output by funding source and the proportion of internationally co-authored articles','Articles published','2000|2005|2010|2015|2020|2025',
    {Public:[450,480,620,660,730,780],Private:[220,330,350,510,680,830]},'International collaboration (%)',[12,19,25,36,34,49]]
]

const maps = [
  ['A1','Школьный двор','changes to a school playground','2000','Today',
    'Trees|Grass|Grass|Sand|Path|Swings|Grass|Gate|Grass','Trees|Court|Court|Garden|Path|Swings|Seats|Gate|Bike shed'],
  ['A2','План библиотеки','the layout of a library before and after renovation','Before','After',
    'Fiction|Desks|History|Children|Desks|Office|Desk|Entry|Storage','Fiction|Fiction|History|Children|Laptops|Study room|Self-service|Entry|Cafe'],
  ['B1','Речной порт','changes in land use along a river','1980','2025',
    'Mill|Factory|Houses|Yard|Road|Market|Wharf|River|Dock','Gallery|Flats|Flats|Square|Tram stop|Market|Marina|River|Ferry'],
  ['B2','Проект кампуса','the current university campus and a proposed redevelopment','Present','Proposed',
    'Field|Lab|Parking|Track|Quad|Library|Dorms|Gate|Parking','Sports hall|Lab|Lab annex|Track|Garden|Library|Dorms|Gate|Bus hub'],
  ['C1','Береговой заповедник','two alternative plans for a coastal nature reserve','Proposal A','Proposal B',
    'Marsh|Marsh|Hide|Trail|Pond|Trail|Visitor hub|Road|Car park','Marsh|Marsh|Marsh|Hide|Pond|Boardwalk|Bike hire|Path|Visitor hub'],
  ['C2','Преобразование вокзала','how a railway terminus was reconfigured to accommodate multiple modes of transport','1995','2025',
    'Rail|Rail|Freight|Platforms|Hall|Offices|Taxi rank|Entry|Car park','Rail|Rail|Light rail|Platforms|Hall|Interchange|Cycle store|Entry|Bus bays']
]

const processes = [
  ['A1','Process','Яблочный сок','how apple juice is made','Pick apples|Wash fruit|Cut fruit|Press pieces|Filter juice|Fill bottles|Label and pack'],
  ['A2','Process','От бумаги к коробке','the manufacture of cardboard boxes from waste paper','Sort paper|Remove plastic|Add water|Mix into pulp|Press sheets|Dry|Cut and fold|Glue edges'],
  ['B1','Process','Переработка стекла','how discarded glass becomes new containers','Collect bottles|Sort by colour|Wash|Crush|Mix with sand|Melt in furnace|Shape in moulds|Cool gradually|Check quality'],
  ['B2','Process','Производство ткани','the stages of producing fabric from flax','Harvest stems|Soak for 7 days|Dry in fields|Crush stems|Separate fibres|Comb|Spin into yarn|Weave|Dye and finish'],
  ['C1','Process','Опреснение воды','how a coastal plant converts seawater to drinking water','Seawater intake|Screen debris|Filter sand|Pressurise feed|Membrane separation|Collect fresh water|Restore minerals|Disinfect|Pump to reservoir'],
  ['C2','Process','Переработка алюминия','the industrial recovery of aluminium from used packaging','Collect mixed waste|Separate metals|Sort alloys|Shred aluminium|Strip coatings|Melt at 750°C|Remove impurities|Cast slabs|Roll into sheets|Supply manufacturers'],
  ['A1','Life cycle','Жизнь бабочки','the life cycle of a butterfly','Egg on leaf|Caterpillar hatches|Feeds on leaves|Grows|Forms chrysalis|Adult emerges|Lays eggs'],
  ['A2','Life cycle','Развитие лягушки','how a frog develops from an egg to an adult','Eggs in pond|Tadpole with tail|Hind legs grow|Front legs appear|Tail shrinks|Adult frog|Eggs laid'],
  ['B2','Natural cycle','Круговорот воды','the movement of water between ocean and land','Ocean surface|Evaporation|Water vapour rises|Cloud formation|Wind carries clouds|Rain over hills|Runoff into rivers|Return to sea'],
  ['C1','Natural cycle','Круговорот углерода','a simplified carbon cycle in a forest ecosystem','Atmospheric CO₂|Photosynthesis|Carbon in leaves|Consumption by insects|Organic waste|Decomposition|Microbial respiration|CO₂ released'],
  ['B1','Device diagram','Сбор дождевой воды','how a rainwater harvesting system supplies a garden','Sloping roof|Gutter|Leaf screen|Storage tank|Pump|Irrigation hose'],
  ['B2','Device diagram','Солнечный нагреватель','how a solar water heater delivers hot water to a home','Cold inlet|Glass cover admits sunlight|Absorber plate heats pipes|Hot water rises|Insulated tank|Tap'],
  ['C1','Device diagram','Устройство турбины','how a wind turbine generates and transmits electricity','Wind turns blades|Rotor|Low-speed shaft|Gearbox|Generator|Transformer|Power grid'],
  ['C2','Device diagram','Рекуперация тепла','the operation of a ventilation unit that recovers heat from exhaust air','Warm indoor air|Extract filter|Heat exchanger|Cooled exhaust outdoors|Cold outdoor air|Intake filter|Same heat exchanger|Warm supply indoors']
]
const palette = ['#1665b5','#118373','#dd8536','#8c59b0','#b84566','#54778f']

function report(index,level,format,title,subject,visual) {
  const isChart = visual.rows
  const isMap = visual.plans
  const noun = isChart ? 'figure' : isMap ? 'pair of plans' : 'diagram'
  const checklist = [
    'Перефразируйте задание во вступлении.',
    'Выделите главные особенности в отдельном обзоре.',
    isChart ? 'Сравните ключевые значения и проверьте единицы измерения.'
      : isMap ? 'Укажите расположение объектов и сравните обе схемы по сторонам света.'
      : 'Объясните связи между этапами или частями устройства в логическом порядке.',
    'Используйте не менее 150 слов и избегайте личного мнения.'
  ]
  const checklistEn = [
    'Paraphrase the task in your introduction.',
    'Give a separate overview of the main features.',
    isChart ? 'Compare key figures and check the units.'
      : isMap ? 'Locate the features and compare both plans using compass directions.'
      : 'Explain how the stages or components are connected in a logical order.',
    'Use at least 150 words and avoid personal opinions.'
  ]
  return {id:'ielts-report-'+index,exam:'IELTS',kind:'report',level,title,
    titleEn:subject[0].toUpperCase()+subject.slice(1),format,visual,checklist,checklistEn,
    prompt:`The ${noun} below shows ${subject}.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.`}
}

export const task1 = [
  ...charts.map(([level,type,title,subject,unit,axis,rows,second,values],i)=>
    report(i+1,level,type,title,subject,{unit,axis:axis.split('|'),rows,second,values})),
  ...maps.map(([level,title,subject,before,after,a,b],i)=>
    report(i+31,level,i%2?'Plans':'Maps',title,subject,{plans:[[before,a.split('|')],[after,b.split('|')]]})),
  ...processes.map(([level,type,title,subject,sequence],i)=>
    report(i+37,level,type,title,subject,{steps:sequence.split('|')}))
]

function table({axis,unit,rows,second,values}) {
  const data = Object.entries(rows)
  if(second)data.push([second,values])
  return `<div class="dataScroll"><table><caption>${unit}</caption>
    <thead><tr><th scope="col">Group</th>${axis.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead>
    <tbody>${data.map(([name,row])=>`<tr><th scope="row">${name}</th>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`
}

const legend = labels => '<div class="plotLegend">'+labels.map((label,i)=>
  `<span><i style="background:${palette[i]}"></i>${label}</span>`).join('')+'</div>'

function pies({axis,rows}){
  const circles=Object.entries(rows).map(([title,values])=>{
    let total=0
    const arcs=values.map((value,i)=>{
      const start=total
      total+=value
      return `<circle cx="80" cy="80" r="36" fill="none" stroke="${palette[i]}" stroke-width="72" pathLength="100" stroke-dasharray="${value} ${100-value}" stroke-dashoffset="-${start}" transform="rotate(-90 80 80)"/>`
    })
    total=0
    const labels=values.map(value=>{
      const angle=(total+value/2)*Math.PI/50
      total+=value
      return value<6?'':`<text x="${80+50*Math.sin(angle)}" y="${84-50*Math.cos(angle)}">${value}%</text>`
    })
    return `<div><b>${title}</b><svg aria-hidden="true" viewBox="0 0 160 160">${arcs}${labels}</svg></div>`
  })
  return legend(axis)+'<div class="pies">'+circles.join('')+'</div>'
}

function plot(axis,rows,unit,line) {
  const series = Object.entries(rows)
  const peak = Math.max(...Object.values(rows).flat())
  const step = [1,2,5,10,15,20,25,30,40,50,100,200,250,500].find(n=>n*4>=peak)
  const max = step*4
  const dx=440/axis.length
  const x=i=>45+dx*(i+0.5)
  const y=n=>191-n*172/max
  const grid=Array.from({length:5},(_,i)=>{
    const n=max*i/4
    return `<path d="M45 ${y(n)}H485" stroke="#d6e5ec"/><text x="24" y="${y(n)+5}">${n}</text>`
  }).join('')
  const width=dx*0.72/series.length
  const marks=series.map(([,row],i)=>{
    if(line)return `<polyline points="${row.map((n,j)=>x(j)+','+y(n)).join(' ')}" stroke="${palette[i]}" stroke-width="3" fill="none"/>`+
      row.map((n,j)=>`<circle cx="${x(j)}" cy="${y(n)}" r="4" fill="${palette[i]}"/>`).join('')
    return row.map((n,j)=>`<rect x="${x(j)-dx*0.36+i*width}" y="${y(n)}" width="${width-2}" height="${191-y(n)}" rx="2" fill="${palette[i]}"/>`).join('')
  }).join('')
  return `<b>${unit}</b>${series.length>1?legend(Object.keys(rows)):''}
    <div class="dataScroll"><svg viewBox="0 0 500 228" aria-hidden="true">${grid}${marks}
    ${axis.map((label,i)=>`<text x="${x(i)}" y="215">${label}</text>`).join('')}</svg></div>`
}

function plans(pairs) {
  return '<div class="plans">'+pairs.map(([name,places])=>
    `<section><b>${name} · ↑ N</b><div class="plan">${places.map(place=>{
      const colour = /grass|tree|garden|marsh|field|yard/i.test(place)?'#cce8cf'
        : /river|pond|dock|marina/i.test(place)?'#afdcf6'
        : /path|road|rail|track|trail|entry|gate/i.test(place)?'#e4e8ed':'#fae7c9'
      return `<span style="background:${colour}">${place}</span>`
    }).join('')}</div></section>`).join('')+'</div>'
}

function processFigure({format,visual,id}){
  const cycle = format.includes('cycle')
  const device = format==='Device diagram'
  const stages = visual.steps
  function flow(items){
    return `<div class="stageList">${items.map((step,i)=>
      `<span>${step}</span>${i<items.length-1?'<b>↓</b>':''}`).join('')}</div>`
  }
  if(id==='ielts-report-50')return `<div class="airflow">${flow(stages.slice(0,4))}${flow(stages.slice(4))}</div>`
  if(cycle)return `<svg class="cycle" viewBox="0 0 460 348" aria-label="${format}">
    <circle cx="230" cy="174" r="128" stroke="#80b5ce" stroke-width="3" fill="none"/>
    ${stages.map((step,i)=>{
      const a=i*2*Math.PI/stages.length
      const b=a+Math.PI/stages.length
      const x=230+141*Math.sin(a), y=174-136*Math.cos(a)
      const width=Math.max(74,Math.min(168,step.length*6.4+16))
      return `<g transform="translate(${x} ${y})"><rect x="${-width/2}" y="-16" rx="8" width="${width}" height="32" fill="#dfefef"/>
      <text y="4">${step}</text></g><path d="M-6 -5L4 0L-6 5Z" fill="#186785" transform="translate(${230+128*Math.sin(b)} ${174-128*Math.cos(b)}) rotate(${b*180/Math.PI})"/>`
    }).join('')}</svg>`
  return device ? `<div class="device">${deviceSketch(id)}${flow(stages)}</div>` : flow(stages)
}

function deviceSketch(id) {
  const paths = {
    'ielts-report-47':'M10 65L74 20L139 65H10M21 65V160H101V65M124 65V100H143V115H122V174H162V116H151V100H143M142 174V203H49V197M28 197H70M40 213L34 226M50 213V228M60 213L68 226',
    'ielts-report-48':'M12 161L91 69L107 83L28 175ZM22 155L94 76M22 175V203H8M101 77V40H117M117 17H165V102H117ZM117 93H106V129H80M165 26H180V172H146V192M136 192H156M145 203V217M9 20L43 54M8 47L32 71M38 16L68 46',
    'ielts-report-49':'M72 65L55 10L65 9L76 64L124 102L113 109L72 72L21 101L18 89L68 64M69 73L60 205H87L77 73M77 63H141V83H82M105 63V83M142 76H165V166H143V196H177V166H165M143 182H110V222M22 222H177'
  }
  return `<svg viewBox="0 0 190 240" aria-hidden="true"><path d="${paths[id]}" fill="none" stroke="#23778b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`
}

export function renderVisual(p) {
  const {visual:v,format}=p
  let content
  if(v.plans)content=plans(v.plans)
  else if(v.steps)content=processFigure(p)
  else if(format==='Table')content=table(v)
  else {
    content=format==='Pie charts'?pies(v):plot(v.axis,v.rows,v.unit,format==='Line graph')
    if(v.second)content+=plot(v.axis,{[v.second]:v.values},v.second,true)
    content+='<details><summary>Data table</summary>'+table(v)+'</details>'
  }
  return `<figure class="reportVisual" lang="en"><figcaption>${p.titleEn}</figcaption>${content}</figure>`
}
