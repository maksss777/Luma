// Asterisks mark the five words to reconstruct. Keep the complete paragraph server-side.
const texts = [
  ['A1','A tree in spring','Дерево весной',
    'A tree can look very different in spring. Small green *leaves* grow on its *branches*. Birds make *nests* there and *look* for food in the *grass* below.'],
  ['A1','The town clock','Городские часы',
    'A clock stands above the town hall. Its two *hands* show the *time*. The small one moves very *slowly*. People can *hear* the bell from the *market*.'],
  ['A1','A penguin family','Семья пингвинов',
    'Some birds cannot fly. Penguins use their *wings* to swim in cold *water*. They eat small *fish*. The parents take *turns* to feed their *young*.'],
  ['A1','A day on the farm','День на ферме',
    'Milk comes from many kinds of animals. On this *farm*, workers get up *early* to milk the *cows*. They put the milk in a *cold* tank before the truck *arrives*.'],
  ['A1','The night sky','Ночное небо',
    'The Sun is a star. It looks very *bright* because it is *close* to us. Other stars are far *away*. We can *see* many of them at *night*.'],
  ['A2','Reading a map','Как читать карту',
    'Maps help us find our way. A blue *line* may show a river, while a small *circle* may stand for a town. A key *explains* what the different *signs* mean. The top of a map often points *north*.'],
  ['A2','Making a shadow','Как возникает тень',
    'Light usually travels in straight lines. When a wall *blocks* the light, a dark *area* appears behind it. We call this a *shadow*. Its size can *change* as the light source *moves*.'],
  ['A2','Sea turtles','Морские черепахи',
    'Sea turtles spend most of their lives in the ocean. Females come onto a *beach* to lay their *eggs*. They dig a *hole* and cover it with *sand*. The babies later find their own *way* to the sea.'],
  ['A2','Public libraries','Публичные библиотеки',
    'A library can serve a whole neighbourhood. Visitors can *borrow* books for several *weeks*. Some libraries also offer quiet *rooms* where people can *study* together or use a *computer*.'],
  ['A2','Wind at sea','Ветер в море',
    'A sailing boat can travel without an engine. Wind pushes *against* the sails and helps the boat move *forward*. The crew must *watch* the weather and *adjust* the sails when the wind changes *direction*.'],
  ['A2','Sounds in a cave','Звуки в пещере',
    'An echo is a sound that returns to its source. Inside a *cave*, sound waves hit the stone *walls* and travel back to our *ears*. The greater the *distance*, the longer we wait to hear the sound *again*.'],
  ['B1','Paper fibres','Бумажные волокна',
    'A sheet of paper is made of tiny fibres. When waste paper is *mixed* with water, the fibres come *apart*. A screen removes unwanted *material*. The remaining pulp is pressed into thin *sheets* and dried. Each cycle makes some fibres *shorter*.'],
  ['B1','Measuring rain','Измерение осадков',
    'A rain gauge collects water in an open container. To get *accurate* results, observers place it away from *buildings* and trees. They record the *depth* of water at regular *intervals* so that they can compare rainfall across different *locations*.'],
  ['B1','The first coins','Первые монеты',
    'Early traders sometimes weighed pieces of metal before making a purchase. A stamped *coin* could reduce the *need* for scales. Its mark told buyers about the *value* of the metal. This system depended on public *trust* in the authority that *issued* the coins.'],
  ['B1','A bridge for animals','Мост для животных',
    'Roads can divide a forest into isolated patches. A wildlife *crossing* allows animals to move *safely* between them. Fences guide animals towards the *bridge*, while soil and plants make the surface *similar* to the surrounding *forest*.'],
  ['B1','Learning a melody','Как запомнить мелодию',
    'A long piece of music can be difficult to remember. Many *musicians* practise short sections *separately* before joining them together. Recognising a familiar *pattern* reduces the number of *details* that a player must hold in *memory* at once.'],
  ['B1','Rocks on a beach','Камни на пляже',
    'Pebbles on a beach are often smooth and round. As waves *carry* them back and forth, the stones rub *against* one another. Over time, the sharp *edges* wear away. The rate of this *process* depends partly on how hard the *rock* is.'],
  ['B2','When a dialect travels','Диалект в пути',
    'People who move to a new region may gradually change their pronunciation. The *extent* of this shift depends on whom they *interact* with and how strongly they identify with their original *community*. Speakers may retain certain *features* of their dialect even after decades of *exposure* to another variety.'],
  ['B2','Museum lighting','Освещение в музее',
    'Light can cause irreversible changes in sensitive pigments. Curators therefore *limit* the number of hours for which fragile *objects* are displayed. Lowering the intensity of the light also *reduces* the risk of damage. A rotation *schedule* allows visitors to see more of the collection without *exposing* any single work for too long.'],
  ['B2','Sampling the ocean','Изучение океана',
    'Satellites provide a broad picture of conditions at the ocean surface. To investigate *deeper* layers, scientists rely on floating instruments that *descend* and rise at programmed intervals. These devices transmit *measurements* of temperature and salinity whenever they *return* to the surface, filling gaps in the global *record*.'],
  ['B2','Why cities stay warm','Почему города сохраняют тепло',
    'Urban temperatures can remain high long after sunset. Materials such as concrete *absorb* energy during the day and *release* it slowly at night. A lack of vegetation can *reduce* cooling through evaporation. The effect varies *considerably* from one neighbourhood to another, even within a relatively *small* area.'],
  ['B2','Trade in translation','Перевод в торговле',
    'A translated product name may carry associations the manufacturer never intended. Companies sometimes *commission* local surveys to identify these *differences* before a launch. Even when the literal meaning is *clear*, the emotional response of potential customers can *vary* widely across linguistic and cultural *boundaries*.'],
  ['C1','An incomplete archive','Неполный архив',
    'The survival of historical records is rarely a matter of chance alone. Institutions tend to *preserve* documents that serve their own administrative *purposes*, leaving informal exchanges poorly represented. Historians must therefore *distinguish* between the absence of evidence and evidence of *absence*, particularly when reconstructing the experiences of marginalised *groups*.'],
  ['C1','The cost of switching','Цена смены поставщика',
    'Customers sometimes remain with a supplier despite the availability of cheaper alternatives. The *prospect* of transferring records or learning an unfamiliar system may *discourage* them from moving. Economists describe such *obstacles* as switching costs, a concept that *encompasses* lost time and effort as well as direct financial *penalties*.'],
  ['C1','A shifting baseline','Меняющаяся точка отсчёта',
    'Each generation tends to regard the landscape of its youth as typical. This *assumption* can conceal a gradual decline in species *abundance*, since the starting point for comparison *shifts* over time. Historical surveys provide an independent *reference* against which present conditions can be *assessed*.'],
  ['C1','Listening for earthquakes','Регистрация землетрясений',
    'A distant earthquake sends several kinds of waves through the planet. Their arrival times *reveal* variations in the properties of the materials they have *traversed*. By combining observations from widely *distributed* stations, geophysicists can infer the internal *structure* of regions that remain inaccessible to direct *inspection*.'],
  ['C1','Publishing negative results','Публикация отрицательных результатов',
    'Studies that fail to detect an effect may attract relatively little attention. If journals *preferentially* publish striking findings, the resulting literature may *overstate* the strength of the evidence. Registering a study in *advance* helps reviewers identify unpublished *outcomes* and assess how far selective reporting has *influenced* a conclusion.'],
  ['C2','Convergent design','Сходство конструкций',
    'Superficial resemblance between artefacts does not, in itself, establish cultural transmission. Comparable *constraints* on the availability of materials may have *independently* prompted similar technical solutions. To substantiate a claim of *diffusion*, archaeologists seek correspondences in seemingly *arbitrary* decorative details whose recurrence is less readily *attributable* to function.'],
  ['C2','The limits of analogy','Пределы аналогии',
    'A scientific analogy can simultaneously illuminate a mechanism and obscure its limitations. Its explanatory *power* derives from a selective correspondence between two *domains*, yet readers may inadvertently extend the comparison to *properties* for which no correspondence exists. Explicitly *acknowledging* where the analogy breaks down can preclude such *misinterpretations*.'],
  ['C2','Revisiting a manuscript','Повторное изучение рукописи',
    'A correction in the margin of a manuscript may predate the binding of the volume by centuries. Establishing the *chronology* of successive interventions requires attention to the *composition* of inks as well as to handwriting. Where strokes *overlap*, their relative sequence may be *discernible* even if absolute dates remain *elusive*.'],
  ['C2','Selective migration','Избирательная миграция',
    'A discrepancy in earnings between migrants and residents admits several competing explanations. Individuals willing to *relocate* may differ systematically from those who remain, in *respects* that conventional surveys fail to capture. Attributing the entire *disparity* to migration itself would therefore *confound* the consequences of moving with the characteristics that *predispose* people to move.'],
  ['C2','Meaning in silence','Смысл паузы',
    'The significance of a conversational pause is contingent on the expectations of the participants. A delay that one speaker *interprets* as reluctance may merely reflect a culturally *sanctioned* interval for reflection. Analyses that disregard the *sequential* position of the pause risk *ascribing* intentions to speakers on the basis of timing *alone*.'],
  ['C2','Reconstructing past climates','Реконструкция климата прошлого',
    'An environmental proxy is informative only insofar as its relationship to the variable of interest is understood. Tree growth, for *instance*, can be constrained by moisture as well as temperature. The *relative* importance of these influences may fluctuate, *undermining* the assumption that a calibration derived from *contemporary* observations remains valid throughout the period under *investigation*.']
]

export const wordReadings = texts.map(([level, heading, title, text], index) => {
  const qs = []
  const body = text.replace(/\*([a-z]+)\*/g, (_, word) => {
    const prefix = word.slice(0, Math.floor(word.length / 2))
    const ending = word.slice(prefix.length)
    const quote = '(' + (qs.length + 1) + ') ' + prefix + '_'.repeat(ending.length)
    qs.push({
      type: 'Complete the Words', q: 'Complete ' + quote + '. Enter the missing letters.',
      key: ending, accept: [word], quote,
      why: 'По смыслу и грамматике подходит «' + word + '». К началу «' + prefix + '» добавьте «' + ending + '».',
      whyEn: 'The context calls for “' + word + '”. Add “' + ending + '” after “' + prefix + '”.'
    })
    return quote
  })
  return {id: 'words-' + (index + 1), exam: 'TOEFL', title, heading, level, topic: 'Наука',
    format: 'Complete the Words', body, qs}
})
