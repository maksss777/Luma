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
