// தமிழ் திருமணப் பத்து பொருத்தம்
// அடிப்படை: 27 நட்சத்திரங்கள், 12 சந்திர ராசிகள்

export const nakshatraOrder = [
  'அஸ்வினி','பரணி','கார்த்திகை','ரோகிணி','மிருகசீரிடம்',
  'திருவாதிரை','புனர்பூசம்','பூசம்','ஆயில்யம்','மகம்',
  'பூரம்','உத்திரம்','அஸ்தம்','சித்திரை','சுவாதி',
  'விசாகம்','அனுஷம்','கேட்டை','மூலம்','பூராடம்',
  'உத்திராடம்','திருவோணம்','அவிட்டம்','சதயம்',
  'பூரட்டாதி','உத்திரட்டாதி','ரேவதி'
];

export const poruthamNames = [
  'தினப் பொருத்தம்',
  'கணப் பொருத்தம்',
  'மகேந்திரப் பொருத்தம்',
  'ஸ்திரீ தீர்க்கப் பொருத்தம்',
  'யோனிப் பொருத்தம்',
  'ராசிப் பொருத்தம்',
  'ராசி அதிபதி பொருத்தம்',
  'வசியப் பொருத்தம்',
  'ரஜ்ஜுப் பொருத்தம்',
  'வேதைப் பொருத்தம்'
];

export const rasiNames = [
  'மேஷம்','ரிஷபம்','மிதுனம்','கடகம்',
  'சிம்மம்','கன்னி','துலாம்','விருச்சிகம்',
  'தனுசு','மகரம்','கும்பம்','மீனம்'
];

export function getNakshatraIndex(name) {
  return nakshatraOrder.indexOf(name);
}

export function validateNakshatra(name) {
  return getNakshatraIndex(name) !== -1;
}

function result(name, good, detail = '') {
  return {
    name,
    good,
    status: good ? 'உண்டு' : 'இல்லை',
    detail
  };
}

// மணமகள் நட்சத்திரத்தை 1 எனக் கொண்டு மணமகன் வரை எண்ணுதல்
export function getStarCount(boyNak, girlNak) {
  return ((boyNak - girlNak + 27) % 27) + 1;
}

// 27 நட்சத்திரங்களின் கண வகைப்பாடு
export const nakshatraGana = [
  'தேவம்','மனிதம்','ராட்சசம்',
  'மனிதம்','தேவம்','மனிதம்',
  'தேவம்','தேவம்','ராட்சசம்',
  'ராட்சசம்','மனிதம்','மனிதம்',
  'தேவம்','ராட்சசம்','தேவம்',
  'ராட்சசம்','தேவம்','ராட்சசம்',
  'ராட்சசம்','மனிதம்','மனிதம்',
  'தேவம்','ராட்சசம்','ராட்சசம்',
  'மனிதம்','மனிதம்','தேவம்'
];

// 1. தினப் பொருத்தம்
export function calculateDina(boyNak, girlNak) {
  const count = getStarCount(boyNak, girlNak);
  const good = [0, 2, 4, 6, 8].includes(count % 9);
  return result('தினப் பொருத்தம்', good, `நட்சத்திர எண்ணிக்கை: ${count}`);
}

// 2. கணப் பொருத்தம்
export function calculateGana(boyNak, girlNak) {
  const boy = nakshatraGana[boyNak];
  const girl = nakshatraGana[girlNak];
  const good = boy === girl;
  return result('கணப் பொருத்தம்', good, `மணமகன்: ${boy}; மணமகள்: ${girl}`);
}

// 3. மகேந்திரப் பொருத்தம்
export function calculateMahendra(boyNak, girlNak) {
  const count = getStarCount(boyNak, girlNak);
  const good = [4, 7, 10, 13, 16, 19, 22, 25].includes(count);
  return result('மகேந்திரப் பொருத்தம்', good, `நட்சத்திர எண்ணிக்கை: ${count}`);
}

// 4. ஸ்திரீ தீர்க்கப் பொருத்தம்
export function calculateStreeDheerga(boyNak, girlNak) {
  const count = getStarCount(boyNak, girlNak);
  const good = count > 13;
  return result('ஸ்திரீ தீர்க்கப் பொருத்தம்', good, `நட்சத்திர எண்ணிக்கை: ${count}`);
}

// யோனி விலங்கு வகைப்பாடு
const nakshatraYoni = [
  0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,
  11,12,11,13,0,13,7,1
];

const yoniNames = [
  'குதிரை','யானை','ஆடு','பாம்பு','நாய்','பூனை','எலி',
  'பசு','எருமை','புலி','மான்','குரங்கு','கீரி','சிங்கம்'
];

const yoniEnemies = [
  [0,8],[1,13],[2,11],[3,12],[4,10],[5,6],[7,9]
];

// 5. யோனிப் பொருத்தம்
export function calculateYoni(boyNak, girlNak) {
  const boy = nakshatraYoni[boyNak];
  const girl = nakshatraYoni[girlNak];
  const enemy = yoniEnemies.some(([a,b]) =>
    (boy === a && girl === b) || (boy === b && girl === a)
  );
  return result(
    'யோனிப் பொருத்தம்',
    !enemy,
    `மணமகன்: ${yoniNames[boy]}; மணமகள்: ${yoniNames[girl]}`
  );
}

// 12 ராசிகளின் அதிபதிகள்
const rasiLords = [
  'செவ்வாய்','சுக்கிரன்','புதன்','சந்திரன்',
  'சூரியன்','புதன்','சுக்கிரன்','செவ்வாய்',
  'குரு','சனி','சனி','குரு'
];

// 6. ராசிப் பொருத்தம்
export function calculateRasi(boyRasi, girlRasi, boyNak, girlNak) {
  const count = ((boyRasi - girlRasi + 12) % 12) + 1;
  const sameStarSameRasi = boyRasi === girlRasi && boyNak === girlNak;
  const good = ![2, 6, 8, 12].includes(count) && !sameStarSameRasi;
  return result('ராசிப் பொருத்தம்', good, `ராசி எண்ணிக்கை: ${count}`);
}

// 7. ராசி அதிபதி பொருத்தம்
const lordEnemies = [
  ['சூரியன்','சுக்கிரன்'],['சூரியன்','சனி'],
  ['சந்திரன்','புதன்'],['சந்திரன்','சுக்கிரன்'],
  ['சந்திரன்','சனி'],['செவ்வாய்','புதன்'],
  ['செவ்வாய்','சனி'],['குரு','புதன்'],
  ['குரு','சுக்கிரன்']
];

export function calculateRasiAthipathi(boyRasi, girlRasi) {
  const boy = rasiLords[boyRasi];
  const girl = rasiLords[girlRasi];
  const enemy = lordEnemies.some(([a,b]) =>
    (boy === a && girl === b) || (boy === b && girl === a)
  );
  return result(
    'ராசி அதிபதி பொருத்தம்',
    !enemy,
    `மணமகன்: ${boy}; மணமகள்: ${girl}`
  );
}

// 8. வசிய ராசி அட்டவணை
const vasya = [
  [4,7], [3,6], [5], [7,8], [6],
  [1,11], [9,5], [3], [11], [0,10], [0], [9]
];

export function calculateVasya(boyRasi, girlRasi) {
  const good = vasya[boyRasi].includes(girlRasi) ||
    vasya[girlRasi].includes(boyRasi);
  return result('வசியப் பொருத்தம்', good);
}

// ரஜ்ஜு வகைப்பாடு
const rajjuGroups = [
  4,3,2,1,0,1,2,3,4,
  4,3,2,1,0,1,2,3,4,
  4,3,2,1,0,1,2,3,4
];

const rajjuNames = ['சிரசு','கண்டம்','உதரம்','கடி','பாதம்'];

// 9. ரஜ்ஜுப் பொருத்தம்
export function calculateRajju(boyNak, girlNak) {
  const boy = rajjuGroups[boyNak];
  const girl = rajjuGroups[girlNak];
  return result(
    'ரஜ்ஜுப் பொருத்தம்',
    boy !== girl,
    `மணமகன்: ${rajjuNames[boy]}; மணமகள்: ${rajjuNames[girl]}`
  );
}

// வேதை நட்சத்திர இணைகள்
const vedhaiPairs = [
  [0,17],[1,16],[2,15],[3,14],[5,21],
  [6,20],[7,19],[8,18],[9,26],[10,25],
  [11,24],[12,23],
  [4,13],[4,22],[13,22]
];

// 10. வேதைப் பொருத்தம்
export function calculateVedhai(boyNak, girlNak) {
  const blocked = vedhaiPairs.some(([a,b]) =>
    (boyNak === a && girlNak === b) ||
    (boyNak === b && girlNak === a)
  );
  return result('வேதைப் பொருத்தம்', !blocked);
}

// பத்து பொருத்தங்களையும் கணக்கிடுதல்
export function calculateMarriagePorutham({
  boyNak, girlNak, boyRasi, girlRasi
}) {
  const values = [boyNak, girlNak, boyRasi, girlRasi];

  if (!values.every(Number.isInteger) ||
      boyNak < 0 || boyNak > 26 ||
      girlNak < 0 || girlNak > 26 ||
      boyRasi < 0 || boyRasi > 11 ||
      girlRasi < 0 || girlRasi > 11) {
    throw new Error('நட்சத்திரம் அல்லது ராசி தேர்வு சரியாக இல்லை');
  }

  const poruthams = [
    calculateDina(boyNak, girlNak),
    calculateGana(boyNak, girlNak),
    calculateMahendra(boyNak, girlNak),
    calculateStreeDheerga(boyNak, girlNak),
    calculateYoni(boyNak, girlNak),
    calculateRasi(boyRasi, girlRasi, boyNak, girlNak),
    calculateRasiAthipathi(boyRasi, girlRasi),
    calculateVasya(boyRasi, girlRasi),
    calculateRajju(boyNak, girlNak),
    calculateVedhai(boyNak, girlNak)
  ];

  const total = poruthams.filter(item => item.good).length;
  const rajjuGood = poruthams[8].good;
  const vedhaiGood = poruthams[9].good;

  let verdict;
  if (!rajjuGood || !vedhaiGood) {
    verdict = 'முழு ஜாதகப் பொருத்தம் அவசியம்';
  } else if (total >= 7) {
    verdict = 'நல்ல பொருத்தம்';
  } else if (total >= 5) {
    verdict = 'மத்திமப் பொருத்தம்';
  } else {
    verdict = 'குறைவான பொருத்தம்';
  }

  return {
    poruthams,
    total,
    outOf: 10,
    rajjuGood,
    vedhaiGood,
    verdict,
    note: 'இது நட்சத்திரம் மற்றும் ராசி அடிப்படையிலான பாரம்பரியப் பொருத்த வழிகாட்டி. முழு ஜாதக ஆய்வுக்கு மாற்றாகாது.'
  };
}
