// Each marked phrase has a corresponding paraphrase below the passage.
// Brackets and answers are removed before an exercise reaches the browser.
const profiles = [
 ['A1','Books on wheels','Библиотека на колёсах',
  'A blue [bus] brings books to our village every [Friday]. It stops by the [pond]. People can take two books home. A woman reads a story to the [children]. They sit on a big [rug] to listen.',
  'What vehicle brings the books?|Day of visit|Stop • Beside the ___|The story is for the ___.|Listeners sit together on a ___.'],
 ['A1','A home for a cat','Дом для кота',
  'At the animal centre, Tom looks after a black [cat]. It likes to sleep in a [box]. Tom gives it fresh [water] in the morning. After lunch, it plays with a red [ball]. A family will take it home on [Sunday].',
  'Which animal does Tom care for?|Sleeping place|Morning • Fresh ___|The pet plays with a coloured ___.|It will leave the centre on ___.'],
 ['A1','Lunch at school','Школьный обед',
  'Lunch starts at [noon]. The students eat in the [garden] when it is sunny. Today they have [rice] with fish. They use a wooden [spoon] to eat it. After lunch they put their plates on a [shelf].',
  'When does lunch begin?|Outdoor eating area|Side dish • ___|Each child eats with a ___.|The plates go on a ___.'],
 ['A1','The park gate','У ворот парка',
  'The park has a green [gate]. A [map] near it shows the paths. A short path goes to the [lake]. There are small [boats] on the water. Visitors can buy a ticket at the [shop].',
  'What is green at the entrance?|Guide to the paths|Short path • To the ___|Visitors can see ___ on the lake.|Tickets are sold in the ___.'],
 ['A1','A family bakery','Семейная пекарня',
  'A family makes [bread] in a small shop. Mia starts work at [five] in the morning. Her brother Sam brings [flour] from a farm. They put hot loaves on a [rack]. The first customers are [drivers] from the bus station.',
  'What does the shop make?|Starting hour for Mia|Sam • Brings ___|A ___ holds the fresh loaves.|Bus ___ are the first to arrive.'],
 ['A2','A coastal footpath','Тропа у моря',
  'The path to the beach begins at the [station]. Visitors follow signs with a [shell] on them. They cross a narrow [bridge] over a stream. At high tide the last section is under water, so a safer path leads through the [woods]. Walkers can rest at a small [cafe] on the hill.',
  'Where does the walk start?|Symbol on route signs|Stream • Cross by ___|When the sea rises, walkers use the route through the ___.|There is a hillside ___ for a break.'],
 ['A2','A music exchange','Обмен инструментами',
  'Local families leave old musical instruments at the [theatre]. The club checks each one on [Monday]. A teacher fixes broken [strings] for free. New players can borrow an instrument for a [month] if they show a library [card].',
  'Where do people donate instruments?|Inspection day|Repair service • Broken ___|A loan lasts for one ___.|A library ___ is needed to borrow anything.'],
 ['A2','Collecting shells','Коллекция ракушек',
  'A class visited the [island] in June. Each pair of students marked a square on the sand using [rope]. They counted only [empty] shells. A teacher took [photos] before the tide came in. Later the children made a wall [chart] to compare their results.',
  'What place did the class visit?|Material for square boundaries|Shells • Must be ___|The teacher kept a record by taking ___.|A ___ on the classroom wall showed differences.'],
 ['A2','The roof of a house','Крыша дома',
  'People in the valley used [grass] to cover their roofs. They cut it in [spring] and left it to dry. Long [poles] held it in place. Rain ran down the sides into a [barrel]. The family used this water for the [garden].',
  'What covered the roofs?|Cutting season|Supports • Long ___|A ___ collected rainwater.|The water helped people care for the ___.'],
 ['A2','The toy hospital','Мастерская игрушек',
  'Children bring broken toys to the [museum] once a month. They write their name on a paper [label]. Volunteers clean the toys with soft [brushes]. They make new parts from [wood] when possible. A bell rings when a repair is ready, and the owner signs a [book].',
  'Where are toys repaired?|Item bearing the owner’s name|Cleaning tools • Soft ___|Replacement pieces are often made of ___.|Owners write in a ___ when collecting their toys.'],
 ['A2','A winter bird count','Зимний учёт птиц',
  'Our bird count takes place in [January]. People watch from a [window] for one hour. They write down the largest group of each kind of bird they see at one time. The most common bird last year was the [sparrow]. A local [artist] draws the birds for a free [poster] showing the results.',
  'When is the count held?|Indoor observation point|Most common species last year • ___|An ___ provides illustrations.|A free ___ shares the findings.'],
 ['B1','Cooling a classroom','Прохлада в классе',
  'Two classrooms faced the afternoon sun. Students fitted pale [curtains] in one and left the other unchanged. They put a digital [thermometer] near the centre of each room and recorded the temperature every [hour]. The difference was greatest in [September]. During lessons, teachers also kept a record of noise from the [street] because the windows were open.',
  'What did students install in one room?|Measuring device in each room|Frequency • Every ___|The biggest gap occurred in ___.|Open windows meant that noise from the ___ was monitored too.'],
 ['B1','A river market','Речной рынок',
  'Before the railway opened, growers carried fresh produce downstream by [boat]. The market began at [dawn], long before customers arrived. Sellers wrapped soft fruit in [leaves] to protect it. A narrow [canal] connected the market to the warehouses. Today, a local group runs tours using the original [route].',
  'How did produce travel to market?|Opening time|Fruit protection • ___|A ___ led to the storage buildings.|Tours still follow the old ___.'],
 ['B1','Reusing theatre sets','Вторая жизнь декораций',
  'A theatre company marked each part of its stage scenery with a [number]. Carpenters replaced glue with [screws] so that the panels could be taken apart. An old [factory] became a store for spare pieces. Students designed a searchable [catalogue] of the stock. The company now spends less on [timber] for new sets.',
  'What identifies each piece of scenery?|Removable fasteners|Storage site • Former ___|Students built a digital ___ of available parts.|Theatre staff now buy less ___.'],
 ['B1','The bell survey','Исследование колоколов',
  'A group of historians studied church bells across a rural district. Each bell was recorded from the same [distance]. The team also measured its [diameter] and noted any damage. One bell had a small [crack] that changed its sound. The oldest recording they found was on a [tape] kept in the town [archive].',
  'What was kept constant when recording bells?|Measurement across the bell|Sound defect • Small ___|A ___ held the earliest known recording.|This object was stored in the local ___.'],
 ['B1','A cycling trial','Эксперимент с велосипедами',
  'A company offered folding bicycles to staff who travelled by [train]. Each rider received a [helmet] and a map of quiet roads. For six weeks participants kept a travel [diary]. The main reason for skipping a ride was [rain], although some people mentioned traffic. The company later added covered [parking] beside its entrance.',
  'Which form of public transport did participants use?|Safety equipment provided|Travel record • ___|Bad weather, particularly ___, discouraged riders.|The firm added sheltered ___ for bicycles.'],
 ['B2','A scent in the gallery','Запахи в галерее',
  'Visitors to a photography exhibition were allocated to groups by [lottery]. One group viewed coastal scenes while a subtle scent of [seaweed] circulated. Both groups then completed a memory task in a separate [room]. Scent made little difference to the number of objects recalled, but it increased the [confidence] of those describing the images. Researchers plan to repeat the trial with [portraits].',
  'What determined group membership?|Source of the marine smell|Recall test • Separate ___|The added smell mainly affected participants’ ___.|The next trial will feature ___.'],
 ['B2','Tracking lost fishing gear','Поиск потерянных сетей',
  'A fishing cooperative attached numbered [tags] to nets that were frequently lost during storms. Divers reported each discovery by sending its coordinates to a shared [database]. Most recovered nets lay near the [harbour], where searches were easiest. An independent [survey] of more distant waters revealed a different pattern. The team decided to record search [effort] alongside each discovery.',
  'What carried the identification numbers?|Shared destination for location data|Most recoveries • Near the ___|A separate offshore ___ challenged the initial picture.|Future records will include search ___.'],
 ['B2','Choosing a typeface','Выбор шрифта',
  'Researchers examined how quickly passengers read platform signs in artificial [fog]. Each sign displayed a fictional [destination] to prevent prior knowledge from influencing the results. Adjusting the [spacing] between letters had a greater effect than increasing their height. The effect diminished when the signs were illuminated from [behind]. A subsequent trial took place in a working [station].',
  'What simulated weather condition was used?|Invented item shown on signs|Most influential factor • Letter ___|The advantage shrank when light came from ___.|The follow-up moved to an operational ___.'],
 ['B2','Bee routes in orchards','Маршруты пчёл в садах',
  'Using a harmless coloured [powder], growers marked bees leaving a hive at the edge of an orchard. A camera mounted on a [pole] captured their visits to nearby trees. The bees initially favoured the southern [rows], which flowered first. As more trees came into bloom, wind became a better [predictor] of their movements. The observations ended before the start of the apple [harvest].',
  'What material marked the insects?|Camera support|Early preference • Southern ___|Later, wind proved a stronger ___ of flight patterns.|Data collection finished before the ___.'],
 ['B2','The price of a pause','Паузы в лекции',
  'In a recorded lecture on [geology], the presenter deliberately paused after introducing each unfamiliar term. A second version replaced these pauses with a brief [definition]. Participants in both groups could take notes, but only on [paper]. The first group performed better on a test of [spelling], whereas the second recalled more meanings. Neither group received advance [warning] of the test.',
  'Which subject did the lecture cover?|Alternative to a pause|Note-taking medium • ___|The pauses benefited ___ in particular.|Participants had no prior ___ of the assessment.'],
 ['B2','Small shops and street design','Магазины и городская среда',
  'After a city widened the [pavement] in one shopping street, shopkeepers noticed a rise in foot traffic. A team used anonymous [counters] to verify this impression. Sales, however, rose only in shops with outdoor [displays]. A parallel street served as a [comparison] until roadworks disrupted access. The researchers excluded data from the final [fortnight].',
  'Which part of the street became wider?|Devices for checking pedestrian numbers|Higher sales • Shops with outdoor ___|Another street initially provided a ___.|Roadworks led to the removal of the last ___ of data.'],
 ['C1','Seeds from past harvests','Семена прошлых урожаев',
  'To trace changes in crop diversity, researchers examined seed packets donated by a retired [merchant]. The handwritten dates referred to dispatch rather than collection, a distinction clarified by an accompanying [ledger]. Several packets bore the same regional [nickname] despite containing genetically distinct varieties. Subsequent analysis relied on [markers] drawn from the plants’ DNA. Uncertain provenance prevented a firm estimate of geographical [range].',
  'Who supplied the seed packets?|Document explaining the dates|Shared local label • A ___|Genetic ___ helped distinguish the varieties.|The origin data could not establish each variety’s ___.'],
 ['C1','A language atlas','Языковой атлас',
  'A dialect atlas compiled from interviews with itinerant [traders] appeared to show remarkable uniformity along the coast. When linguists revisited the recordings, they discovered that every interviewer had used the same formal [register]. Replacing scripted prompts with informal [conversation] elicited far greater variation. The revised atlas distinguishes between patterns associated with [occupation] and those linked to place of [birth].',
  'Which mobile group supplied the original data?|Shared linguistic style of interviewers|New interview method • Informal ___|One distinction in the revised work concerns the speaker’s ___.|The other relates to the location of their ___.'],
 ['C1','A crowded coastline','Застройка побережья',
  'Estimating the rate of coastal development from postcards presents an obvious difficulty. Publishers disproportionately featured recently completed [hotels], while repeatedly reusing images of the old [promenade]. A municipal collection of building [permits] offered an independent chronology. To reconcile the sources, researchers dated photographs by the appearance of distinctive [balconies]. This narrowed the interval of uncertainty to a single [season].',
  'What new buildings were shown disproportionately often?|Frequently reproduced older attraction|Administrative evidence • Building ___|The team used unusual ___ to date individual views.|The remaining uncertainty covered only one ___.'],
 ['C1','Sleep on a research ship','Сон на исследовательском судне',
  'A study of sleep disruption aboard a research vessel initially focused on engine [vibration]. Participants wore wrist monitors and reported their alertness at the end of each [shift]. An unexpected association emerged between sleep quality and the timing of communal [meals]. The investigators consequently revised their [protocol] to record eating patterns. Interpretation remained complicated by variations in daylight with [latitude].',
  'Which mechanical factor originally interested researchers?|End point for each alertness report|Unexpected factor • Shared ___|The research ___ was amended to include dietary routines.|Differences in ___ affected the hours of light.'],
 ['C1','The economics of repair','Экономика ремонта',
  'An appliance manufacturer introduced a fixed charge for [diagnosis], deductible from the final repair bill. Analysts expected a decline in bookings, particularly among owners of older [models]. Instead, enquiries increased after the company published an online [calculator] giving likely costs. The effect was most pronounced where local [competition] was intense. A simultaneous extension of the standard [warranty] complicated causal interpretation.',
  'Which service attracted a fixed fee?|Products expected to lose most bookings|Online tool • Cost ___|The biggest change occurred in areas with strong ___.|A longer ___ offered another possible explanation.'],
 ['C2','The authorship of a fragment','Авторство фрагмента',
  'A fragment formerly attributed to a provincial [scribe] has been reassessed in the light of a recently catalogued inventory. An idiosyncratic system of [abbreviations], once considered decisive, appears elsewhere in the workshop. More probative is the alignment of the [watermark] with the chain lines of the paper. This evidence establishes a common [supplier] but leaves the identity of the individual [copyist] unresolved.',
  'Who was initially credited with the fragment?|Previously decisive feature of the script|Physical clue • Position of the ___|The evidence connects the workshop to a shared ___.|It fails to identify the particular ___.'],
 ['C2','An unstable benchmark','Нестабильный эталон',
  'The reliability of a century-long series of temperature observations was called into question when a change in the housing of the [sensor] came to light. Contemporary correspondence suggested that the relocation coincided with extensive [drainage] nearby. Investigators reconstructed the former microclimate from surviving records of soil [moisture]. Although the revision altered the estimated [magnitude] of warming, it left the direction of the underlying [trend] intact.',
  'Which instrument had acquired different housing?|Nearby work mentioned in letters|Soil measurement • ___|The revision affected the apparent ___ of the increase.|The long-term ___ continued in the same direction.'],
 ['C2','Negotiating a translation','Поиск точного перевода',
  'The translator’s correspondence with her [editor] reveals persistent disagreement over the rendering of a term denoting kinship. A literal equivalent would have obscured its implications for [inheritance]. The published edition retained the original expression in [italics], relegating the legal nuance to a [footnote]. In subsequent editions, that qualification disappeared, encouraging an interpretation at odds with the prevailing social [conventions].',
  'Who questioned the translator’s choice?|Legal issue implicit in the term|Typography • ___|The first edition explained the distinction in a ___.|Later readings conflicted with contemporary social ___.'],
 ['C2','Time in sediment cores','Время в слоях осадка',
  'The apparent synchrony of two volcanic events rested on a thin horizon of [ash] identified in separate sediment cores. Subsequent microscopic inspection revealed pronounced [abrasion] on grains from the shallower site, suggesting redeposition by a coastal [current]. The team consequently treated the horizon as an upper bound on the [age] of the enclosing sediment. Independent dating relied on the decay of naturally occurring [isotopes].',
  'Which material initially linked the events?|Microscopic evidence of wear|Possible transport agent • Coastal ___|The layer constrained the maximum ___ of the surrounding deposit.|A separate method measured the decay of ___.'],
 ['C2','Consent in oral history','Согласие в устной истории',
  'A collection of interviews was deposited under an agreement stipulating a lengthy [embargo]. The subsequent digitisation of local newspapers rendered several speakers identifiable despite the removal of personal [names]. Archivists consulted the surviving participants through an independent [mediator]. Some favoured retaining the original restrictions, whereas others authorised the release of edited [extracts]. The resulting catalogue records permission at the level of the individual [passage].',
  'What initially delayed public access?|Identifying information already removed|Intermediary • Independent ___|Several interviewees agreed to publish selected ___.|Consent is documented separately for each ___.'],
 ['C2','Interpreting unfinished buildings','Незавершённые здания',
  'A conspicuous interruption in the masonry of an unfinished hall had been ascribed to a shortage of [labour]. Excavation subsequently exposed a substantial deviation in the alignment of the [foundations]. A cache of discarded [templates] indicated that the original geometry had been reconsidered. Whether this revision preceded the withdrawal of royal [patronage] remains contentious, owing to a gap in the surviving financial [accounts].',
  'Which shortage was first blamed for the interruption?|Misaligned structural element|Discarded design aids • ___|The change may predate the loss of royal ___.|Missing financial ___ prevent certainty.']
]

// Five parts in spatial order, or five successive stages of a process.
const systems = [
 ['A1','A small bird house','Домик для птиц','diagram',
  'The bird house has a red [roof] at the top. Below it is a round [hole] for small birds. A short [stick] under the opening helps them land. Inside, there is a soft [nest] on the floor. A long [post] holds the whole house above the ground.',
  'Red cover|Entrance|Landing place|Soft bed|Support'],
 ['A1','Making apple juice','Яблочный сок','flow',
  'We pick ripe [apples] in the morning. We wash them in cold [water]. Then we cut them into small [pieces]. A [press] pushes the juice out. We pour it into clean [bottles] for the shop.',
  'Pick fruit|Wash in this liquid|Cut into small units|Squeeze with this machine|Fill these containers'],
 ['A1','A garden lamp','Садовый фонарь','diagram',
  'A small [panel] on top of the lamp collects sunlight. A [battery] just below it stores power. Under that is a bright [bulb]. A round [mirror] below the light sends it up. A metal [base] keeps the lamp on the ground.',
  'Sunlight collector|Power store|Light source|Reflecting part|Metal foot'],
 ['A2','Making a clay bowl','Глиняная миска','flow',
  'The potter begins with soft [clay] from a river bank. She shapes it on a turning [wheel]. She leaves the bowl on a [shelf] to dry. Then she adds a blue [glaze] for colour. In the last step, a very hot [kiln] makes the bowl hard.',
  'Collect raw material|Shape on a rotating tool|Place here to dry|Apply coloured coating|Fire in a special oven'],
 ['A2','Inside a school bag','Устройство рюкзака','diagram',
  'A strong [handle] sits on top of the school bag. A small [pocket] for keys is just below it. Next comes a wide [zip] that opens the bag. The largest space holds [books]. A separate section at the bottom keeps dirty [shoes] away from the other items.',
  'Top grip|Key storage|Main fastener|Contents of main space|Footwear at bottom'],
 ['A2','A garden compost pile','Как устроена компостная куча','diagram',
  'A loose [cover] protects the pile from heavy rain. A layer of dry [leaves] sits under it. Below are fresh vegetable [peelings] from the kitchen. Halfway down, a thick layer of [straw] allows air to move. The lowest layer consists of small [branches] to help water escape.',
  'Rain protection|Dry material from trees|Kitchen waste|Ventilation layer|Woody drainage layer'],
 ['B1','From fleece to fabric','От шерсти до ткани','flow',
  'The wool is first sorted according to [colour]. Workers remove grease by washing it with [soap]. They draw the clean fibres through a pair of [combs] so that they face the same way. A spinning wheel twists them into [yarn]. Finally, the weaver stretches the threads across a [loom] to make cloth.',
  'Sort by appearance|Wash with cleaning agent|Align fibres with paired tools|Spin into continuous thread|Weave on a frame'],
 ['B1','An observation tower','Наблюдательная вышка','diagram',
  'At the top of the tower a [flag] indicates wind direction. Immediately below, an open [platform] provides a clear view of the forest. A locked [cupboard] underneath stores binoculars. A spiral [staircase] leads down from this level to a concrete [foundation], which stabilises the structure.',
  'Wind indicator|Viewing area|Equipment storage|Spiral access|Concrete support'],
 ['B2','Preserving a field recording','Архивирование полевой записи','flow',
  'Before transferring a recording, technicians inspect the original [tape] for signs of wear. They carefully adjust the playback [speed] to match a reference tone. The digital signal is saved without [compression] to preserve its detail. A unique [identifier] links the recording to its catalogue entry. A duplicate is finally sent to an off-site [archive].',
  'Inspect original medium|Calibrate playback setting|Save without reducing file size by this method|Assign catalogue link|Send duplicate to remote facility'],
 ['B2','A collector for mountain fog','Сбор воды из тумана','diagram',
  'A rigid [beam] spans the top of the structure. Suspended from it is a fine [mesh] on which droplets form. Water runs down into a sloping [gutter] at its lower edge. A narrow [pipe] beneath the collector channels the water into a sealed [tank] at ground level.',
  'Upper crosspiece|Droplet-forming surface|Inclined collection channel|Narrow conduit|Ground-level storage'],
 ['B2','A seed bank intake','Приём семян в хранилище','flow',
  'Incoming collections are assigned a code based on their [origin]. A series of sieves removes fragments of [debris] before seeds enter a drying chamber. Staff measure residual [moisture] and seal each batch inside a foil [pouch]. A small sample is retained to assess [germination] under controlled conditions.',
  'Code by provenance|Sieve out unwanted material|Check remaining water content|Seal in foil container|Test ability to sprout'],
 ['C1','A stratified lake','Слои озера','diagram',
  'Wind distributes heat through the surface [layer], creating relatively uniform conditions. Beneath this lies the [thermocline], where temperature declines abruptly. A colder body of [water] occupies the depths below this transition. At the bed, loose [sediment] overlies a virtually impermeable stratum of [clay].',
  'Wind-mixed zone (surface ___)|Region of rapid thermal change|Cold liquid at depth|Unconsolidated deposit|Impermeable mineral layer'],
 ['C1','From shards to a vessel','Восстановление сосуда','flow',
  'Conservators grouped fragments by the texture of the ceramic [fabric], discounting the colour of the exterior. They then compared the [curvature] of individual rims. Potential joins were tested using a reversible [adhesive]. A photogrammetric [model] revealed gaps in the reconstruction. These were represented with neutral [plaster] for exhibition.',
  'Classify by ceramic material|Compare rim geometry|Trial bond with removable substance|Generate a digital reconstruction|Indicate missing areas with pale filler'],
 ['C1','The structure of a glacier','Строение ледника','diagram',
  'At the upper boundary, relatively fresh [snow] retains considerable air between its crystals. Repeated compaction transforms the underlying accumulation into granular [firn]. Further down, dense glacial [ice] deforms under sustained pressure. At this particular site a thin film of [meltwater] separates the moving mass from the underlying [bedrock].',
  'Recent precipitation|Compacted granular material|Dense deforming solid|Basal liquid film|Solid substrate'],
 ['C2','Verifying an inscription','Проверка надписи','flow',
  'Epigraphers initially varied the angle of [illumination] to distinguish deliberate incisions from accidental scratches. They produced a provisional [transcription], retaining lacunae rather than supplying conjectural readings. A regional [corpus] yielded parallels for the unusual formula. Specialists then assessed the proposed [chronology] against independently dated examples. The final edition records residual uncertainty in a critical [apparatus].',
  'Alter direction of incident light|Produce preliminary written copy|Consult a comparative collection|Evaluate suggested dating|Document doubts in scholarly notes (critical ___)'],
 ['C2','Isolating a natural pigment','Выделение природного пигмента','flow',
  'The analysts first established the botanical [provenance] of the archived sample. A minute portion was then subjected to gentle [abrasion] to separate the surface coating. Selective extraction yielded a fraction rich in the target [pigment]. Chromatographic separation enabled quantification of trace [impurities]. The resulting profile was finally compared with a certified [standard] of known composition.',
  'Establish plant origin|Detach coating by controlled friction|Concentrate colouring substance|Measure incidental contaminants|Compare with authenticated reference']
]

function completionSet([level,heading,title,source,clues], index, layout) {
  const keys = []
  const body = source.replace(/\[([^\]]+)\]/g, (_, answer) => {
    keys.push(answer)
    return answer
  })
  const types = ['Short answer','Note completion','Table completion','Sentence completion','Summary completion']
  const sentences = source.split(/(?<=[.!?]) +/)
  const labels = clues.split('|')
  const format = layout === 'diagram' ? 'Diagram labelling' : layout === 'flow' ? 'Flow-chart completion' : 'Completion and short answers'
  const qs = labels.map((label, i) => {
    const key = keys[i]
    const quote = sentences.find(line => line.includes('[' + key + ']')).replace(/[\[\]]/g,'')
    const type = layout ? format : types[i]
    const question = layout ? 'Complete label ' + (i+1) + ' in the ' + layout + '.' : label
    const context = layout ? labels : i === 2 ? labels.slice(1,3) : i === 4 ? labels.slice(3) : undefined
    return {
      type, q: question + ' Use ONE WORD from the passage.', key, quote,
      layout: layout || (i === 2 ? 'table' : i === 4 ? 'summary' : undefined),
      labels: context, active: layout ? i : 1,
      why: 'Подсказка «' + label + '» соответствует слову «' + key + '» в выделенном фрагменте. В ответе нужно одно слово.',
      whyEn: '“' + label + '” points to “' + key + '” in the highlighted sentence. Copy that single word.'
    }
  })
  return {id:'ic-' + (layout || 'profile') + '-' + (index+1), exam:'IELTS', level, heading, title,
    topic:layout ? 'Наука' : 'Общество', format, body, qs}
}

export const completions = [
  ...profiles.map((row,index) => completionSet(row,index)),
  ...systems.map(([level,heading,title,layout,source,labels],index) =>
    completionSet([level,heading,title,source,labels],index,layout))
]
