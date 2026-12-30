// Each row contrasts three accounts. The final question asks which two
// details belong to one account, with distractors from the other accounts.
const cases = [
 ['A1','Getting to school','Дорога в школу',
  'Ben|I walk with my brother. We go past the lake.|travels on foot|a brother|a lake',
  'Aya|I take a bus with my sister. I see a farm on the way.|uses a bus|a sister|a farm',
  'Sam|I go by car with my dad. We drive over a bridge.|travels by car|a father|a bridge'],
 ['A1','Three gardens','Три сада',
  'Jo|I grow beans in a pot on the roof. I water them at night.|grows vegetables|a pot|the roof',
  'Ray|My red roses are by the gate. I cut them for my mother.|gives flowers to a parent|red roses|the gate',
  'Li|I have a lemon tree in the yard. I use the fruit for juice.|makes a drink|a lemon tree|the yard'],
 ['A1','Drawing animals','Рисуем животных',
  'Otto|I draw a big dog with a pencil. It is asleep.|draws a sleeping animal|a dog|a pencil',
  'Zoe|I use paint to show a fish. It swims very fast.|shows a swimming animal|a fish|paint',
  'Dan|I use a pen to draw a bird. It sits in a tree.|shows an animal in a tree|a bird|a pen'],
 ['A2','School fairs','Школьные ярмарки',
  'West School|We sold cakes in the gym. We bought new balls for our teams.|spent the money on sport|cakes|a gym',
  'East School|We sold books near the river. The money went to a local animal centre.|helped animals|books|a river',
  'North School|We sold plants at the station. We paid for a class trip.|raised money for travel|plants|a station'],
 ['A2','Saturday classes','Занятия по субботам',
  'Ari|I learn to cook in a hotel kitchen. We make soup for older people.|prepares food for others|a hotel|soup',
  'Luz|I go to a dance class at the theatre. Our teacher plays guitar and we move to the music.|learns to dance|a theatre|a guitar',
  'Ian|I study art in a park. I use ink to draw the trees in different seasons.|works outside|a park|ink'],
 ['A2','A first job','Первая работа',
  'Ali|I worked at a zoo. A keeper showed me how to prepare fruit for the birds.|fed animals|a keeper|fruit',
  'Eva|I helped in a bakery. My aunt taught me to put bread into paper bags.|packed food|an aunt|paper bags',
  'Leo|I worked in a museum. A guide taught me to check tickets at the door.|checked who could enter|a guide|tickets'],
 ['B1','Collecting stories','Собираем истории',
  'Mara|I invited retired nurses to record their memories on my phone. I later made a podcast from these conversations.|turned interviews into an audio series|nurses|a phone',
  'Eli|My grandparents lent me letters written during the war. Their words became the basis for a school play.|adapted written material for the stage|grandparents|letters',
  'Lina|I asked visitors to mark the places they remembered on a large map. We displayed it in the town square.|showed personal memories in a public space|visitors|a map'],
 ['B1','Night work','Работа ночью',
  'Ravi|At the airport I inspect runway lights. A radio keeps me in contact with the control team whenever a plane is due.|checks lighting before arrivals|a radio|an airport',
  'Sara|I work at a hospital where I deliver meals to staff. I use a trolley because the corridors are long.|brings food to colleagues|a trolley|a hospital',
  'Omar|I wash buses at a depot. A special brush removes dirt without damaging the glass.|cleans vehicles|a brush|a depot'],
 ['B2','Museum access','Доступность музеев',
  'Brook|Visitors can borrow headphones to hear descriptions recorded by actors. Demand rose after we introduced a shorter version aimed at families.|tailored an audio service to children and parents|actors|headphones',
  'Hill|Working with architects, we produced scale models of buildings. Visitors who cannot see the exhibits can explore the shapes by touch.|offers a tactile alternative|architects|scale models',
  'Quay|Local students wrote captions for silent films, explaining both the plot and its historical context. The texts can be projected in three languages.|provides multilingual explanations on screen|students|captions'],
 ['B2','City bees','Городские пчёлы',
  'Hale|We placed hives on balconies and used scales to monitor changes in their weight. A sudden fall often signalled the departure of a swarm.|detected departures indirectly|balconies|scales',
  'Ford|We trained gardeners to photograph insects on fruit trees. Experts rejected images that lacked sufficient detail for identification.|screened evidence supplied by volunteers|gardeners|fruit trees',
  'Sato|A radar system tracked individuals crossing a motorway. We found that some repeatedly returned to the same patch of flowers.|documented repeated journeys over a road|radar|a motorway'],
 ['C1','A disputed landscape','Спорный пейзаж',
  'Moss|The apparent signature is misleading. Under magnification, the initials lie above a layer of varnish applied decades after the painting was completed.|questions evidence of authorship|initials|varnish',
  'King|A windmill visible on the horizon was demolished in 1820. Assuming the image was made from life, the building sets a limit on how late the work could be.|proposes a conditional date limit|a windmill|demolition',
  'Bell|The silhouette of a distinctive ridge matches the view from a nearby quarry. The painter appears to have reversed the scene for compositional reasons.|identifies a possible viewpoint despite a reversal|a ridge|a quarry'],
 ['C1','Restoring a wetland','Восстановление болот',
  'Dale|Before excavating a channel, we consulted historical maps. These revealed a course that would spare the nesting grounds of several vulnerable species.|used archival evidence to minimise disturbance|maps|nesting grounds',
  'Khan|Farmers objected to the proposed flooding of their pastures. Negotiations eventually secured an arrangement whereby grazing would resume each summer.|reached a seasonal compromise with land users|pastures|grazing',
  'Rose|Invertebrates recolonised the pools sooner than anticipated. The speed of recovery led us to question the necessity of introducing captive specimens.|reconsidered intervention following natural recovery|invertebrates|captive specimens'],
 ['C1','Measuring attention','Измерение внимания',
  'Kerr|Volunteers pressed a key whenever a target appeared. I discarded the first block of trials because performance improved sharply with practice.|excluded early data to reduce a learning effect|a key|a target',
  'Lopez|I recorded eye movements while participants inspected advertisements. A follow-up interview revealed that looking at a slogan rarely guaranteed recall.|distinguished visual attention from memory|advertisements|an interview',
  'Singh|Pupils listened to two simultaneous stories through earphones. Deliberate contradictions helped me assess which narrative each child was following.|used inconsistencies to track selective listening|earphones|contradictions'],
 ['C2','The dating of a harbour','Датировка гавани',
  'Ives|The timbers display an anomalous sequence of growth rings. Their apparent antiquity may reflect the recycling of structural elements from a dismantled warehouse.|suggests that reused material distorts the chronology|growth rings|a warehouse',
  'Zhang|An inscription commemorates the inauguration of a quay, but its wording is equally consistent with the ceremonial reopening of an existing facility.|identifies ambiguity in a commemorative text|an inscription|a ceremony',
  'Meyer|The earliest customs registers refer to vessels of a draught incompatible with the shallow inlet. I suspect the designation originally applied to a neighbouring anchorage.|queries whether historical records refer to this site|customs registers|vessel draught'],
 ['C2','Revising an economic model','Пересмотр экономической модели',
  'Vega|The aggregate conceals divergent responses across income brackets. Disaggregating expenditure reveals a reversal of the apparent association among affluent households.|finds a relationship that changes direction in a subgroup|income brackets|household spending',
  'Walsh|The model presupposes that firms can renegotiate contracts immediately. Introducing a lag substantially attenuates the predicted response to a tax increase.|relaxes an assumption about timing|contracts|taxation',
  'Noor|A discontinuity in the index coincides with a revision of the survey questionnaire. I would hesitate to interpret this break as a behavioural shift.|attributes a potential artefact to data collection|an index|a questionnaire'],
 ['C2','Interpreting a silence','Как объяснить молчание источников',
  'Grant|Although the surviving minutes omit any reference to dissent, an earlier draft records several objections. The omission appears to have arisen during editorial revision.|finds evidence of intervention in a preliminary version|minutes|a draft',
  'Wu|Delegates were reimbursed only upon signing a declaration of unanimity. The accounts therefore suggest a pecuniary disincentive to register disagreement.|identifies a financial motive for apparent consensus|delegates|reimbursement',
  'Nash|The secretary employed a shorthand convention under which marginal dots denoted abstentions. A transcription that suppresses punctuation inadvertently erases these qualifications.|recovers a distinction encoded in notation|shorthand|abstentions']
]

function rotated(list, offset) {
  const start = offset % list.length
  return [...list.slice(start), ...list.slice(0,start)]
}

export const comparisons = cases.map(([level,heading,title,...rows], index) => {
  const people = rows.map(row => row.split('|'))
  const options = people.map(([name]) => name)
  const paragraphs = people.map(([name,text]) => name + ' — ' + text)
  const qs = rotated(people,index).map(([name,text,claim]) => ({
    type:'Matching features', q:'Who ' + claim + '?', options,
    key:options.indexOf(name), quote:text,
    why:'В рассказе «' + name + '» эта деталь передана другими словами. Сопоставьте с текстом фразу «' + claim + '».',
    whyEn:'The account by ' + name + ' expresses “' + claim + '” in different words. Compare it with the highlighted passage.'
  }))
  const [[name,text,,first,second], other, last] = rotated(people,index+1)
  const choices = rotated([first,other[3],last[4],second,other[4]],index)
  qs.push({
    type:'Multiple answers', q:'Which TWO details are mentioned in the account by ' + name + '?',
    options:choices, key:[choices.indexOf(first),choices.indexOf(second)].sort((a,b)=>a-b),
    quote:text, why:'В рассказе «' + name + '» встречаются обе детали — ' + first + ' и ' + second + '. Остальные относятся к другим рассказам.',
    whyEn:'Both ' + first + ' and ' + second + ' occur in the account by ' + name + '. The other details belong to different accounts.'
  })
  const endings = rotated(people.map(row=>row[4]),index+2)
  const target = people[Math.floor(index/2)%3]
  qs.push({
    type:'Matching sentence endings', q:'Choose the correct ending. Alongside ' + target[3] + ', the same account mentions …',
    options:endings, key:endings.indexOf(target[4]), quote:target[1],
    why:'Обе детали («' + target[3] + '» и «' + target[4] + '») встречаются в рассказе «' + target[0] + '».',
    whyEn:'The account by ' + target[0] + ' mentions both ' + target[3] + ' and ' + target[4] + '.'
  })
  return {id:'compare-'+(index+1), exam:'IELTS',level,heading,title,topic:'Общество',
    format:'Comparing accounts',body:paragraphs.join('\n\n'),qs}
})
