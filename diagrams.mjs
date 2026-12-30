// Cross sections with five leader lines. Geometry is indexed by passage,
// never by its answer text.
const sections = {
  'ic-diagram-1': [
    'M9 38L63 6L117 38Z', 'M24 38H103V152H24Z M64 44a14 14 0 1 0 0 28a14 14 0 1 0 0-28',
    'M48 84H98V92H48Z','M31 114Q62 139 98 114Q85 163 31 138Z','M56 152H72V200H56Z'
  ],
  'ic-diagram-3': [
    'M16 12H110L102 30H8Z M40 12L32 30M75 12L67 30',
    'M37 34H88V68H37Z M48 48H60M54 42V54M70 48H82',
    'M55 68H70V80A20 20 0 1 1 55 80Z','M21 118Q62 158 105 118Q63 179 21 118Z',
    'M56 147H70V182H106V194H19V182H56Z'
  ],
  'ic-diagram-5': [
    'M42 36V20Q42 4 62 4T82 20V36H72V20Q72 13 62 13T52 20V36Z',
    'M18 81V54Q18 33 40 33H85Q107 33 107 54V81Z M37 43H87V72H37Z',
    'M14 81H111V92H14Z M26 83V90M40 83V90M54 83V90M68 83V90M82 83V90',
    'M17 93H108V153H17Z M30 102H49V149H30ZM50 102H64V149H50ZM68 109L83 102L98 144L83 149Z',
    'M16 153H109V192H16Z M27 181V162H44L55 172H86Q96 172 96 181Z'
  ],
  'ic-diagram-6': [
    'M8 32L15 13L108 7L116 33Z','M13 35H112V73H13Z M25 53Q42 32 51 58Q28 68 25 53 M65 59Q78 36 98 51Q83 66 65 59',
    'M13 73H112V113H13Z M21 89Q33 109 47 87T80 89T106 99',
    'M13 113H112V151H13Z M16 140L53 119M31 145L80 119M62 149L110 120M22 119L104 144',
    'M13 151H112V192H13Z M22 161L107 185M30 186L95 159M46 180L31 176'
  ],
  'ic-diagram-8': [
    'M53 44V5L99 14L53 25','M17 40H108V66H17Z M17 56H108M35 40V56M89 40V56',
    'M36 66H91V106H36Z M64 68V105M54 86H59','M34 106H92V167H34Z M35 108L91 120L35 134L91 147L35 162',
    'M12 167H114V193H12Z'
  ],
  'ic-diagram-10': [
    'M7 7H119V22H7Z','M18 22H108V91H18Z M18 39H108M18 56H108M18 73H108M40 22V91M62 22V91M84 22V91',
    'M9 91L115 98V108L9 100Z','M101 108H112V143H68V162H57V132H101Z',
    'M22 154H102V197H22Z M22 171H102'
  ],
  'ic-diagram-12': [
    'M4 11Q19 3 34 11T64 11T94 11T124 11L112 45H16Z',
    'M16 45H112L106 64H22Z','M22 64H106L94 126Q64 137 34 126Z',
    'M34 126Q64 137 94 126L99 154H29Z','M29 154H99L112 195H16Z'
  ],
  'ic-diagram-14': [
    'M8 17L27 6L60 14L86 4L115 18V40H8Z',
    'M8 40H115V74H8Z M16 54H29M45 65H61M78 50H103',
    'M8 74H115V127L8 137Z M26 74L39 96L36 108L48 134M80 74L93 95L77 130',
    'M8 137L115 127V145L8 155Z','M8 155L115 145V198H8Z'
  ]
}

const anchors = {
  'ic-diagram-1':[18,56,88,130,175], 'ic-diagram-3':[20,49,99,140,187],
  'ic-diagram-5':[10,57,86,123,175], 'ic-diagram-6':[20,51,93,131,170],
  'ic-diagram-8':[15,54,86,135,180], 'ic-diagram-10':[14,55,100,132,179],
  'ic-diagram-12':[25,54,96,142,173], 'ic-diagram-14':[22,55,96,139,177]
}

export function diagram(id, active) {
  const shapes = sections[id]
  const fills = ['#f6b493','#c6e1e1','#88c2db','#64b4ad','#b7abbf']
  return `<svg viewBox="0 0 170 204" width="158" aria-hidden="true">
  <g stroke="#325675" stroke-width="1.7" fill-rule="evenodd">
    ${shapes.map((path,i)=>`<path d="${path}" fill="${fills[i]}"/>`).join('')}
  </g>
  ${anchors[id].map((y,i)=>{
    const color = i===active?'#086b57':'#466480'
    return `<path d="M63 ${y}H122L144 ${20+i*40}" stroke="${color}" stroke-width="2" fill="none"/>
    <circle cx="63" cy="${y}" r="3" fill="${color}"/><circle cx="154" cy="${20+i*40}" r="11" fill="${color}"/>
    <text x="154" y="${25+i*40}" fill="white" font-size="14" text-anchor="middle">${i+1}</text>`
  }).join('')}</svg>`
}

// Illustrate the format, independent of the language and answer key.
const sketches = {
 check:'<rect x="13" y="13" width="41" height="35" rx="8"/><path d="m21 30 9 9 16-19" fill="none" stroke-width="5"/>',
 note:'<path d="M18 10h34v30L41 51H18Z"/><path d="M26 22h17M26 30h10M41 51V40h11" fill="none"/>',
 flow:'<rect x="12" y="11" width="24" height="14" rx="4"/><rect x="32" y="36" width="24" height="14" rx="4"/><path d="M42 18h6v11m-5-4 5 5 5-5M26 43h-6V32" fill="none"/>',
 chart:'<circle cx="31" cy="33" r="19"/><path d="M31 14v19l15 12M37 8a19 19 0 0 1 19 19H37Z"/>',
 people:'<circle cx="24" cy="21" r="9"/><circle cx="46" cy="23" r="7"/><path d="M33 47a13 13 0 0 1 26 0ZM8 49a16 16 0 0 1 32 0Z"/>',
 message:'<path d="M24 20h31v24h-4v9L38 44H24Z"/><path d="M9 10h35v23H26L15 42v-9H9Z"/><path d="M17 19h18m-18 6h12"/>',
 diagram:'<path d="m14 22 19-11 19 11v20L33 53 14 42Z"/><path d="m14 22 19 11 19-11m-19 11v20M23 17l19 11" fill="none"/>',
 bars:'<path d="M11 50v-16h10v16zM28 50V11h10v39zM45 50V23h10v27Z"/>',
 trend:'<path d="M11 10v39h44M19 36l11-12 10 6 14-17m-11 0h11v11" fill="none"/>',
 map:'<path d="m11 16 14-6 16 6 14-6v36l-14 6-16-6-14 6ZM25 10v36m16-30v36"/>',
 table:'<rect x="11" y="13" width="44" height="36" rx="4"/><path d="M12 25h42M12 37h42M26 14v34m15-34v34"/>',
 mail:'<rect x="10" y="15" width="46" height="33" rx="5"/><path d="m11 18 22 16 22-16m-43 28 15-15m27 15L39 31" fill="none"/>',
 blocks:'<rect x="9" y="10" width="18" height="18" rx="4"/><rect x="35" y="10" width="18" height="18" rx="4"/><rect x="13" y="34" width="33" height="15" rx="4"/>',
 pen:'<path d="m16 38 27-28q4-3 10 3t3 9L29 49l-17 4ZM16 38l13 11M38 16l12 12M37 52h18"/>',
 book:'<path d="M33 49q-10-7-23-5V13q12-2 23 5 11-7 23-5v31q-13-2-23 5Zm0-31v31"/>'
}
const sketchFor={
 'True / False / Not Given':'check','Diagram labelling':'diagram','Flow-chart completion':'flow',
 'Completion and short answers':'note','Comparing accounts':'people','Views and arguments':'message',
 'Complete the Words':'blocks','Read in Daily Life':'mail','Read an Academic Passage':'book',
 'Pie charts':'chart','Bar chart':'bars','Line graph':'trend','Mixed charts':'bars',Table:'table',
 Maps:'map',Plans:'map','Device diagram':'diagram',Process:'flow','Life cycle':'flow','Natural cycle':'flow',
 sentence:'blocks',email:'mail',discussion:'message',essay:'pen'
}
const typeOf=({format,kind})=>sketchFor[format]||sketchFor[kind]||'book'
const sketch=type=>`<svg class="sketch" viewBox="0 0 64 60" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sketches[type]}</svg>`

// Every format keeps one colour across the site.
const hues={check:'teal',note:'amber',flow:'sky',chart:'rose',people:'violet',message:'lime',diagram:'rose',bars:'sky',trend:'teal',map:'lime',table:'amber',mail:'sky',blocks:'amber',pen:'violet',book:'teal'}
export const formatTile=task=>`<span class="artTile ${hues[typeOf(task)]}">${sketch(typeOf(task))}</span>`

// Small scenes that show what a task looks like before it is opened.
// w: white, t: format colour, k: ink, l: faint line, g: gap to fill, m: the part that moves.
const box=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`
const lines=(x,y,widths,c='l')=>widths.map((w,i)=>box(x,y+i*14,w,6,3,c)).join('')
const sheet=box(34,16,172,120,12,'w')
const scenes={
 check:box(38,18,164,30,15,'w')+box(38,88,164,30,15,'w')+dot(54,33,6,'l')+dot(54,103,6,'l')+lines(70,30,[74])+lines(70,100,[52])
  +`<g class="m">${box(38,53,164,30,15,'k')}${dot(54,68,8,'t')}<path d="m50 68 3 3 5-6" class="s"/>${lines(70,65,[96],'w')}</g>`,
 note:sheet+lines(50,34,[128])+lines(50,54,[44])+`<g class="m">${box(100,48,58,18,9,'t')}</g>`+lines(164,54,[24])+lines(50,76,[138,96,120]),
 flow:'<path d="M78 65h28m32 0h28" class="s"/>'+box(20,46,58,38,12,'w')+box(91,46,58,38,12,'w')+`<g class="m">${box(91,46,58,38,12,'t')}</g>`+box(162,46,58,38,12,'k')+lines(32,62,[34])+lines(103,62,[34],'w')+lines(174,62,[34],'t'),
 chart:sheet+'<circle cx="92" cy="74" r="38" class="t"/><path d="M92 74V36a38 38 0 0 1 33 57Z" class="k"/><path d="M92 74 59 55a38 38 0 0 1 33-19Z" class="l m"/>'+dot(150,52,5,'k')+dot(150,72,5,'t')+dot(150,92,5,'l')+lines(162,49,[28])+lines(162,69,[20])+lines(162,89,[26]),
 people:box(24,22,92,100,14,'w')+`<g class="m">${box(124,22,92,100,14,'w')}${dot(146,46,12,'k')}${lines(136,70,[66,48,58])}</g>`+dot(46,46,12,'t')+lines(36,70,[60,68,40]),
 message:box(24,20,130,44,20,'w')+lines(42,34,[92,60])+`<g class="m">${box(86,72,130,44,20,'k')}${lines(104,86,[88,54],'t')}</g>`,
 diagram:'<path d="M94 44h44M94 72h44M94 98h44" class="s"/>'+box(36,24,68,92,16,'t')+box(48,38,44,20,10,'w')+dot(70,86,16,'w')+box(138,33,68,22,11,'w')+`<g class="m">${box(138,61,68,22,11,'k')}</g>`+box(138,88,68,22,11,'w')+lines(152,41,[40])+lines(152,69,[32],'w')+lines(152,96,[36]),
 bars:sheet+box(56,76,20,42,5,'t')+box(86,48,20,70,5,'k')+box(116,64,20,54,5,'t')+`<g class="m">${box(146,34,20,84,5,'k')}</g>`+box(176,56,14,62,5,'l'),
 trend:sheet+lines(50,38,[140])+lines(50,66,[140])+lines(50,94,[140])+'<path d="m52 100 34-20 32 8 34-40 34-10" class="s thick"/>'+dot(152,48,6,'k')+`<g class="m">${dot(186,38,8,'t')}</g>`,
 map:sheet+'<path d="M34 92c50-30 70 24 172-24v56a12 12 0 0 1-12 12H46a12 12 0 0 1-12-12Z" class="t"/>'+box(52,34,34,30,6,'l')+box(98,34,24,30,6,'l')+box(136,34,50,20,6,'k')+`<g class="m">${dot(116,84,9,'k')}${dot(116,84,3.500,'w')}</g>`,
 table:sheet+box(34,16,172,26,12,'k')+lines(48,26,[30],'w')+lines(108,26,[30],'w')+lines(162,26,[28],'w')+[56,80,104].map((y,i)=>lines(48,y,[36-i*6])+lines(108,y,[20+i*6])+lines(162,y,[26])).join('')+`<g class="m">${box(100,72,46,20,6,'t')}</g>`,
 mail:sheet+dot(54,38,9,'t')+lines(70,35,[70])+lines(50,60,[138,120,132])+`<g class="m">${box(140,106,52,20,10,'k')}${lines(154,113,[24],'t')}</g>`,
 blocks:box(26,26,56,30,10,'w')+box(90,26,40,30,10,'w')+box(138,26,76,30,10,'g')+lines(38,38,[32])+lines(100,38,[20])+`<g class="m">${box(138,78,76,30,10,'k')}${lines(152,90,[48],'t')}</g>`+box(26,78,46,30,10,'t')+box(80,78,50,30,10,'w')+lines(92,90,[26]),
 pen:sheet+box(50,30,70,9,4,'k')+lines(50,50,[138,126])+lines(50,84,[134])+`<g class="m">${box(50,96,84,10,5,'t')}<path d="M140 94v16" class="s"/></g>`,
 book:sheet+box(50,30,88,9,4,'k')+lines(50,52,[140])+`<g class="m">${box(46,62,130,14,5,'t')}</g>`+lines(50,66,[120],'k thin')+lines(50,84,[138,112,126])
}
export function formatArt(task){
 const type=typeOf(task)
 return `<span class="art ${hues[type]}"><svg viewBox="0 0 240 136" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[type]}</svg></span>`
}
