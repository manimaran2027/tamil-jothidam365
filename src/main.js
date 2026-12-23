const tamilTithi = {
  Dashami: 'தசமி',
  Ekadashi: 'ஏகாதசி',
  Pratipada: 'பிரதமை',
  Dvitiya: 'துவிதியை',
  Tritiya: 'திரிதியை',
  Chaturthi: 'சதுர்த்தி',
  Panchami: 'பஞ்சமி',
  Shashthi: 'சஷ்டி',
  Saptami: 'சப்தமி',
  Ashtami: 'அஷ்டமி',
  Navami: 'நவமி',
  Dwadashi: 'துவாதசி',
  Trayodashi: 'திரயோதசி',
  Chaturdashi: 'சதுர்த்தசி',
  Purnima: 'பௌர்ணமி',
  Amavasya: 'அமாவாசை'
}

const tamilTithiByIndex = [
  'பிரதமை', 'துவிதியை', 'திரிதியை', 'சதுர்த்தி', 'பஞ்சமி',
  'சஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி',
  'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்த்தசி', 'பௌர்ணமி',
  'பிரதமை', 'துவிதியை', 'திரிதியை', 'சதுர்த்தி', 'பஞ்சமி',
  'சஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி',
  'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்த்தசி', 'அமாவாசை'
]
const getTamilTithi = value => {
  if (value && typeof value === 'object') {
    if (Number.isInteger(value.index)) return tamilTithiByIndex[value.index] || 'தகவல் இல்லை'
    value = value.name
  }
  const key = String(value ?? '').trim().toLowerCase()
  const normalized = Object.keys(tamilTithi).find(k => k.toLowerCase() === key)
  if (normalized) return tamilTithi[normalized]
  const index = Number(key)
  if (key !== '' && Number.isInteger(index) && index >= 0 && index < 30) return tamilTithiByIndex[index]
  return value || 'தகவல் இல்லை'
}

const tamilNakshatra = {
  Ashwini:'அஸ்வினி', Bharani:'பரணி', Krittika:'கார்த்திகை',
  Rohini:'ரோகிணி', Mrigashira:'மிருகசீரிடம்',
  Ardra:'திருவாதிரை', Punarvasu:'புனர்பூசம்',
  Pushya:'பூசம்', Ashlesha:'ஆயில்யம்',
  Magha:'மகம்', PurvaPhalguni:'பூரம்',
  UttaraPhalguni:'உத்திரம்', Hasta:'அஸ்தம்',
  Chitra:'சித்திரை', Swati:'சுவாதி',
  Vishakha:'விசாகம்', Anuradha:'அனுஷம்',
  Jyeshtha:'கேட்டை', Mula:'மூலம்',
  PurvaAshadha:'பூராடம்', UttaraAshadha:'உத்திராடம்',
  Shravana:'திருவோணம்', Dhanishta:'அவிட்டம்',
  Shatabhisha:'சதயம்', PurvaBhadrapada:'பூரட்டாதி',
  UttaraBhadrapada:'உத்திரட்டாதி', Revati:'ரேவதி'
}

const tamilRashi = [
  'மேஷம்','ரிஷபம்','மிதுனம்','கடகம்',
  'சிம்மம்','கன்னி','துலாம்','விருச்சிகம்',
  'தனுசு','மகரம்','கும்பம்','மீனம்'
]

const tamilMasa = [
  'சைத்ரம்','வைசாகம்','ஜ்யேஷ்டம்','ஆஷாடம்',
  'ஸ்ராவணம்','பாத்ரபதம்','ஆஸ்வினம்',
  'கார்த்திகை','மார்கழி','புஷ்யம்',
  'மாகம்','பால்குணம்'
]

import './style.css'
import { getPanchangam, Observer, findSankrantisInRange, getKundli } from '@ishubhamx/panchangam-js'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Capacitor } from '@capacitor/core'
import { nakshatraOrder, rasiNames, calculateMarriagePorutham } from './marriageMatching.js'

const app = document.querySelector('#app')

const formatTime = (date) => {
  if (!date) return 'கிடைக்கவில்லை'
  return new Date(date).toLocaleTimeString('ta-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata'
  })
}


const dailyWorship = [
  ['சூரிய பகவான்', 'ஓம் சூர்யாய நமஹ', 'காலையில் சூரியனை வணங்கி நன்றி செலுத்துங்கள்.'],
  ['சிவபெருமான்', 'ஓம் நமசிவாய', 'சிவபெருமானை நினைத்து அமைதியாக தியானம் செய்யுங்கள்.'],
  ['முருகப்பெருமான்', 'ஓம் சரவணபவ', 'முருகப்பெருமானை வணங்கி கந்த சஷ்டி கவசம் பாராயணம் செய்யுங்கள்.'],
  ['விநாயகர்', 'ஓம் கம் கணபதயே நமஹ', 'விநாயகருக்கு மலர் சமர்ப்பித்து வழிபடுங்கள்.'],
  ['குரு பகவான் / தட்சிணாமூர்த்தி', 'ஓம் குரவே நமஹ', 'குருவை வணங்கி கல்வி மற்றும் ஞானம் வேண்டுங்கள்.'],
  ['மகாலட்சுமி', 'ஓம் ஸ்ரீம் மகாலட்சுமியை நமஹ', 'விளக்கேற்றி மகாலட்சுமியை மனதார வணங்குங்கள்.'],
  ['பெருமாள்', 'ஓம் நமோ நாராயணாய', 'பெருமாளை வணங்கி விஷ்ணு நாமம் சொல்லுங்கள்.']
];

function showCalendar(lat, lon, place, selectedDate = new Date()) {
  window.currentRasiDate = selectedDate
  try {
    const p = getPanchangam(
      selectedDate,
      new Observer(lat, lon, 6),
      { timezoneOffset: 330 }
    )

    const nextSunriseDate = new Date(selectedDate)
    nextSunriseDate.setDate(nextSunriseDate.getDate() + 1)
    const nextDayPanchangam = getPanchangam(
      nextSunriseDate,
      new Observer(lat, lon, 6),
      { timezoneOffset: 330 }
    )

    const horaPlanets = [
      'சனி', 'குரு', 'செவ்வாய்', 'சூரியன்',
      'சுக்கிரன்', 'புதன்', 'சந்திரன்'
    ]
    const weekdayLord = [3, 6, 2, 5, 1, 4, 0][selectedDate.getDay()]
    const sunriseMs = new Date(p.sunrise).getTime()
    const sunsetMs = new Date(p.sunset).getTime()
    const nextSunriseMs = new Date(nextDayPanchangam.sunrise).getTime()
    const horaData = []

    for (let i = 0; i < 24; i++) {
      const isDay = i < 12
      const startMs = isDay
        ? sunriseMs + (sunsetMs - sunriseMs) / 12 * i
        : sunsetMs + (nextSunriseMs - sunsetMs) / 12 * (i - 12)
      const endMs = isDay
        ? sunriseMs + (sunsetMs - sunriseMs) / 12 * (i + 1)
        : sunsetMs + (nextSunriseMs - sunsetMs) / 12 * (i - 11)

      horaData.push({
        planet: horaPlanets[(weekdayLord + i) % 7],
        start: formatTime(new Date(startMs)),
        end: formatTime(new Date(endMs)),
        startMs,
        endMs
      })
    }

    const isSelectedToday = selectedDate.toDateString() === new Date().toDateString()
    const tithiCheckTime = isSelectedToday ? new Date() : new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 12, 0, 0)
    const currentTithi = p.tithis.find(item =>
      item.startTime.getTime() <= tithiCheckTime.getTime() &&
      tithiCheckTime.getTime() < item.endTime.getTime()
    ) || p.tithis[0]
    const festivalList = (p.festivals || []).filter(f => {
      const d = new Date(f.date)
      return d.toDateString() === selectedDate.toDateString()
    })

    const upcomingFestivals = []
    const reminderStart = new Date()
    const seenFestivals = new Set()

    for (let i = 0; i < 30; i++) {
      const day = new Date(reminderStart)
      day.setDate(day.getDate() + i)
      day.setHours(12, 0, 0, 0)

      const dayPanchangam = getPanchangam(
        day, new Observer(lat, lon, 6), { timezoneOffset: 330 }
      )

      for (const f of dayPanchangam.festivals || []) {
        const eventDate = new Date(f.date)
        const reminderAt = new Date(eventDate)
        reminderAt.setHours(6, 0, 0, 0)
        const key = f.name + '|' + eventDate.toDateString()

        if (!seenFestivals.has(key) && reminderAt > new Date()) {
          seenFestivals.add(key)
          upcomingFestivals.push({ ...f, reminderAt })
        }
      }
    }
    const festivalTamil = {
      'Pradosham': 'பிரதோஷம்',
      'Ekadashi': 'ஏகாதசி',
      'Purnima': 'பௌர்ணமி',
      'Amavasya': 'அமாவாசை',
      'Sankranti': 'சங்கராந்தி',
      'Maha Shivaratri': 'மகா சிவராத்திரி',
      'Karthigai Deepam': 'கார்த்திகை தீபம்',
      'Pongal': 'தைப்பொங்கல்',
      'Diwali': 'தீபாவளி',
      'Navaratri': 'நவராத்திரி',
      'Skanda Sashti': 'கந்த சஷ்டி',
      'Guru Purnima': 'குரு பௌர்ணமி',
      'Auspicious time for Shiva worship': 'சிவபெருமானை வழிபட உகந்த நேரம்',
      'Evening Shiva puja': 'மாலை நேர சிவ வழிபாடு',
      'Fasting': 'விரதம்',
      'Vishnu worship': 'விஷ்ணு வழிபாடு',
      'Consult local panchanga for Parana time': 'விரதம் முடிக்கும் நேரத்திற்கு உள்ளூர் பஞ்சாங்கத்தைப் பார்க்கவும்',
      'Ekadashi Parana': 'ஏகாதசி விரதம் முடிக்கும் நேரம்',
  'Lohri': 'லோஹ்ரி',
  'Makar Sankranti': 'மகர சங்கராந்தி',
  'Thai Pongal': 'தைப்பொங்கல்',
  'Bhogi': 'போகிப் பண்டிகை',
  'Mattu Pongal': 'மாட்டுப் பொங்கல்',
  'Kaanum Pongal': 'காணும் பொங்கல்',
  'Onam': 'ஓணம்',
  'Simha Sankranti': 'சிம்ம சங்கராந்தி',
  'Vishu': 'விஷு',
  'Tamil Puthandu': 'தமிழ்ப் புத்தாண்டு',
  'Vaisakhi': 'வைசாகி',
  'Baisakhi': 'வைசாகி',
  'Ghatasthapana': 'கலச ஸ்தாபனம்',
  'Dwitiya': 'துவிதியை',
  'Tritiya': 'திரிதியை',
  'Chaturthi': 'சதுர்த்தி',
  'Panchami': 'பஞ்சமி',
  'Shashthi': 'சஷ்டி',
  'Saptami': 'சப்தமி',
  'Ashtami': 'அஷ்டமி',
  'Navami': 'நவமி',
  'Dashami': 'தசமி',
  'Dwadashi': 'துவாதசி',
  'Anant Chaturdashi': 'அனந்த சதுர்த்தசி',
  'Durga Ashtami': 'துர்கா அஷ்டமி',
  'Maha Navami': 'மகா நவமி',
  'Ganesh Utsav': 'விநாயகர் திருவிழா',
  'Ganesh Chaturthi': 'விநாயகர் சதுர்த்தி',
  'Ganesh Panchami': 'விநாயகர் பஞ்சமி',
  'Chaitra Navratri': 'சைத்ர நவராத்திரி',
  'Brahmacharini': 'பிரம்மச்சாரிணி',
  'Chandraghanta': 'சந்திரகாந்தா',
  'Kushmanda': 'குஷ்மாண்டா',
  'Skandamata': 'ஸ்கந்தமாதா',
  'Katyayani': 'காத்யாயனி',
  'Kaalratri': 'காலராத்திரி',
  'Mahagauri': 'மகாகௌரி',
  'Siddhidatri': 'சித்திதாத்ரி',
  'Rama Navami': 'ராம நவமி',
  'Pitru Paksha': 'பித்ரு பக்ஷம்',
  'Prathama Shraddha': 'பிரதமை சிராத்தம்',
  'Dwitiya Shraddha': 'துவிதியை சிராத்தம்',
  'Tritiya Shraddha': 'திரிதியை சிராத்தம்',
  'Chaturthi Shraddha': 'சதுர்த்தி சிராத்தம்',
  'Panchami Shraddha': 'பஞ்சமி சிராத்தம்',
  'Shashthi Shraddha': 'சஷ்டி சிராத்தம்',
  'Saptami Shraddha': 'சப்தமி சிராத்தம்',
  'Ashtami Shraddha': 'அஷ்டமி சிராத்தம்',
  'Navami Shraddha': 'நவமி சிராத்தம்',
  'Dashami Shraddha': 'தசமி சிராத்தம்',
  'Ekadashi Shraddha': 'ஏகாதசி சிராத்தம்',
  'Dwadashi Shraddha': 'துவாதசி சிராத்தம்',
  'Trayodashi Shraddha': 'திரயோதசி சிராத்தம்',
  'Chaturdashi Shraddha': 'சதுர்த்தசி சிராத்தம்',
  'Sarva Pitru Amavasya': 'சர்வ பித்ரு அமாவாசை',
  'Malayalam New Year': 'மலையாளப் புத்தாண்டு',
  'Tamil New Year': 'தமிழ்ப் புத்தாண்டு',
  'Nine nights of Goddess worship in Chaitra': 'சைத்ர மாதத்தில் ஒன்பது நாட்கள் அம்மன் வழிபாடு',
  'Nine nights of Durga worship': 'ஒன்பது நாட்கள் துர்கை அம்மன் வழிபாடு',
  'Ten days of Ganesha celebration': 'பத்து நாட்கள் விநாயகர் திருவிழா',
  'Fifteen days of ancestor worship': 'முன்னோர்களை வழிபடும் பதினைந்து நாட்கள்',
  'Break the Ekadashi fast during Dwadashi. ': 'துவாதசி நாளில் ஏகாதசி விரதத்தை முடிக்கவும். ',
  'Hari Vasara (first ¼ of Dwadashi) ends at ': 'ஹரி வாசரம் (துவாதசியின் முதல் கால்பகுதி) முடியும் நேரம் ',
  '; Dwadashi ends at ': '; துவாதசி முடியும் நேரம் ',
  'Smarta: break fast after sunrise (': 'ஸ்மார்த்தம்: சூரிய உதயத்திற்குப் பிறகு (',
  ') before Dwadashi ends. ': ') துவாதசி முடிவதற்கு முன் விரதத்தை முடிக்கவும். ',
  'Vaishnava / ISKCON: must wait until Hari Vasara ends (': 'வைஷ்ணவம் / இஸ்கான்: ஹரி வாசரம் முடியும் வரை காத்திருக்க வேண்டும் (',
  'Parana window: ': 'பரணா நேரம்: ',
  'Hari Vasara ends: ': 'ஹரி வாசரம் முடியும் நேரம்: ',
  'Dwadashi ends: ': 'துவாதசி முடியும் நேரம்: ',
  'Avoid sesame (til) on strict Parana days': 'கண்டிப்பான பரணா நாட்களில் எள் உண்பதைத் தவிர்க்கவும்',
  'Break fast with fruits, then light meal': 'முதலில் பழங்களை உண்டு, பின்னர் எளிய உணவைச் சாப்பிட்டு விரதத்தை முடிக்கவும்',
  'Parana Window': 'பரணா நேரம்',
  'Naraka Chaturdashi (Choti Diwali)': 'நரக சதுர்த்தசி (சிறிய தீபாவளி)',
  'Naraka Chaturdashi': 'நரக சதுர்த்தசி',
  'Janmashtami (Vaishnava)': 'கிருஷ்ண ஜெயந்தி (வைஷ்ணவம்)',
  'Janmashtami': 'கிருஷ்ண ஜெயந்தி',
  'Nisitha Puja (Midnight)': 'நள்ளிரவு நிசீத பூஜை',
  'Midnight Puja': 'நள்ளிரவு பூஜை',
  'Great night of Shiva': 'சிவபெருமானின் மகத்தான இரவு',
  'Kshaya Ekadashi': 'க்ஷய ஏகாதசி',
  'Punjabi bonfire festival': 'பஞ்சாப் நெருப்புத் திருவிழா',
  'Harvest festival marking Sun\'s northward journey': 'சூரியனின் வடக்கு நோக்கிய பயணத்தைக் குறிக்கும் அறுவடைத் திருவிழா',
  'Kerala harvest festival': 'கேரள அறுவடைத் திருவிழா',
  'Punjabi New Year and harvest festival': 'பஞ்சாப் புத்தாண்டு மற்றும் அறுவடைத் திருவிழா',
  'Lohri': 'லோஹ்ரி',
  'Onam (Simha Sankranti)': 'ஓணம் (சிம்ம சங்கராந்தி)',
  'Vaisakhi / Baisakhi': 'வைசாகி',
  'Dhanteras': 'தன்தேரஸ்',
  'Trayodashi': 'திரயோதசி',
  'Prathama': 'பிரதமை',
  ' (Day ': ' (நாள் ',
  ' of ': ' / '
    }
    const translateFestival = (value) => {
      let result = value || ''
      Object.entries(festivalTamil).sort((a, b) => b[0].length - a[0].length).forEach(([en, ta]) => {
        result = result.replaceAll(en, ta)
      })
      return result
    }
    const currentNakshatra = p.nakshatras[0]
    const currentYoga = p.yogas[0]

    const sunriseTimeMs = new Date(p.sunrise).getTime()
    const findSunriseTransition = (items, name) =>
      items.find(item =>
        item.startTime.getTime() <= sunriseTimeMs &&
        sunriseTimeMs < item.endTime.getTime() &&
        (!name || item.name === name)
      ) || items.find(item => !name || item.name === name) || items[0]

    const sunriseTithi = findSunriseTransition(p.tithis)
    const sunriseNakshatra = findSunriseTransition(p.nakshatras)
    const sunriseYoga = findSunriseTransition(p.yogas)
    const sunriseKarana = findSunriseTransition(p.karanas, p.karana)
    const nextNakshatra = sunriseNakshatra
      ? p.nakshatras.find(item => item.startTime.getTime() >= sunriseNakshatra.endTime.getTime())
      : null
    const nakshatraDisplay = sunriseNakshatra
      ? `${tamilNakshatra[sunriseNakshatra.name] || sunriseNakshatra.name}${nextNakshatra ? ` ${formatTime(sunriseNakshatra.endTime)} வரை, பின்பு ${tamilNakshatra[nextNakshatra.name] || nextNakshatra.name}` : ''}`
      : '-'

    const transitionDisplay = (current, items, translate) => {
      if (!current) return '-'
      const next = items.find(item => item.startTime.getTime() >= current.endTime.getTime())
      return `${translate(current.name)}${next ? ` ${formatTime(current.endTime)} வரை, பின்பு ${translate(next.name)}` : ''}`
    }
    const yogaTamil = name => ({
  Vishkambha: 'விஷ்கம்பம்',
  Priti: 'ப்ரீதி',
  Ayushman: 'ஆயுஷ்மான்',
  Saubhagya: 'சௌபாக்கியம்',
  Shobhana: 'சோபனம்',
  Atiganda: 'அதிகண்டம்',
  Sukarman: 'சுகர்மம்',
  Dhriti: 'த்ருதி',
  Shula: 'சூலம்',
  Ganda: 'கண்டம்',
  Vriddhi: 'விருத்தி',
  Dhruva: 'துருவம்',
  Vyaghata: 'வியாகாதம்',
  Harshana: 'ஹர்ஷணம்',
  Vajra: 'வஜ்ரம்',
  Siddhi: 'சித்தி',
  Vyatipata: 'வியதீபாதம்',
  Variyana: 'வரியான்',
  Parigha: 'பரிகம்',
  Shiva: 'சிவம்',
  Siddha: 'சித்தம்',
  Sadhya: 'சாத்யம்',
  Shubha: 'சுபம்',
  Shukla: 'சுக்லம்',
  Brahma: 'பிரம்மம்',
  Indra: 'இந்திரம்',
  Vaidhriti: 'வைதிருதி'
})[name] || name
    const karanaTamil = name => ({
      Bava: 'பவம்', Balava: 'பாலவம்', Kaulava: 'கௌலவம்',
      Taitila: 'தைதுலம்', Gara: 'கரசை', Vanija: 'வணிசை',
      Vishti: 'பத்திரை', Shakuni: 'சகுனி',
      Chatushpada: 'சதுஷ்பாதம்', Naga: 'நாகம்',
      Kimstughna: 'கிம்ஸ்துக்னம்'
    })[name] || name

    const tithiDisplay = transitionDisplay(sunriseTithi, p.tithis, name => getTamilTithi(name))
    const yogaDisplay = transitionDisplay(sunriseYoga, p.yogas, yogaTamil)
    const karanaDisplay = transitionDisplay(sunriseKarana, p.karanas, karanaTamil)

    const transitionTimeText = item => item
      ? `<small class="transition-time">தொடக்கம்: ${formatTime(item.startTime)}<br>முடிவு: ${formatTime(item.endTime)}</small>`
      : ''

    const times = {
      'சூரிய உதயம்': formatTime(p.sunrise),
      'சூரிய அஸ்தமனம்': formatTime(p.sunset),
      'சந்திர உதயம்': formatTime(p.moonrise),
      'சந்திர அஸ்தமனம்': formatTime(p.moonset),
      'ராகு காலம்': `${formatTime(p.rahuKalamStart)} - ${formatTime(p.rahuKalamEnd)}`,
      'எமகண்டம்': `${formatTime(p.yamagandaKalam.start)} - ${formatTime(p.yamagandaKalam.end)}`,
      'குளிகை': `${formatTime(p.gulikaKalam.start)} - ${formatTime(p.gulikaKalam.end)}`
    }

    const nallaNeram = [
      ['07:30 - 08:30', '15:30 - 16:30'],
      ['06:30 - 07:30', '16:30 - 17:30'],
      ['07:30 - 08:30', '16:30 - 17:30'],
      ['09:30 - 10:30', '16:30 - 17:30'],
      ['09:30 - 10:30', '16:30 - 17:30'],
      ['09:30 - 10:30', '16:30 - 17:30'],
      ['07:30 - 08:30', '16:30 - 17:30']
    ]

    const todayGoodTime = nallaNeram[selectedDate.getDay()]
    const normalTime = (range) => range.split(' - ').map(t => {
      const [h, m] = t.split(':').map(Number)
      return `${h % 12 || 12}:${String(m).padStart(2, '0')}`
    }).join(' - ')
    times['நல்ல நேரம்'] =
      `காலை ${normalTime(todayGoodTime[0])} | மாலை ${normalTime(todayGoodTime[1])}`

    const gowriGoodTimes = (() => {
      const sunriseMs = new Date(p.sunrise).getTime()
      const sunsetMs = new Date(p.sunset).getTime()
      const segment = (sunsetMs - sunriseMs) / 8
      const slots = [
        [[0, 1], [4, 5]],
        [[0, 1], [4, 5]],
        [[1, 2], [5, 6]],
        [[0, 1], [5, 6]],
        [[0, 1], [4, 5]],
        [[0, 1], [4, 5]],
        [[1, 2], [5, 6]]
      ][selectedDate.getDay()]
      return slots.map(([a, b]) =>
        `${formatTime(new Date(sunriseMs + a * segment))} - ${formatTime(new Date(sunriseMs + b * segment))}`
      )
    })()

  const dateValue = selectedDate.getFullYear() + '-' +
      String(selectedDate.getMonth() + 1).padStart(2, '0') + '-' +
      String(selectedDate.getDate()).padStart(2, '0')
    const tamilSolarMasa = [
      'சித்திரை','வைகாசி','ஆனி','ஆடி',
      'ஆவணி','புரட்டாசி','ஐப்பசி','கார்த்திகை',
      'மார்கழி','தை','மாசி','பங்குனி'
    ]

    const searchStart = new Date(selectedDate)
    searchStart.setDate(searchStart.getDate() - 40)
    const searchEnd = new Date(selectedDate)
    searchEnd.setDate(searchEnd.getDate() + 1)

    const sankrantis = findSankrantisInRange(searchStart, searchEnd)
    const currentSankranti = sankrantis
      .filter(s => s.rashi === p.sunRashi.index)
      .at(-1)

    const localDateKey = d =>
      Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())

    const ingressLocal = new Date(
      currentSankranti.exactTime.getTime() + 330 * 60000
    )
    const tamilDateNumber = Math.floor(
      (localDateKey(selectedDate) -
       Date.UTC(ingressLocal.getUTCFullYear(),
                ingressLocal.getUTCMonth(),
                ingressLocal.getUTCDate())) / 86400000
    ) + 1

    const tamilMonthName = tamilSolarMasa[p.sunRashi.index]

window.spiritualCalendarData = {
  date: selectedDate.toLocaleDateString('ta-IN'),
  tamilMonth: tamilMonthName,
  tamilDate: tamilDateNumber,
  tithi: getTamilTithi(currentTithi),
  paksha: p.paksha === 'Shukla' ? 'வளர்பிறை' : 'தேய்பிறை',
  nakshatra: tamilNakshatra[currentNakshatra.name] || currentNakshatra.name,
  yoga: yogaTamil(currentYoga.name),
  tithiTiming: sunriseTithi ? { start: formatTime(sunriseTithi.startTime), end: formatTime(sunriseTithi.endTime) } : null,
  tithiDisplay,
  yogaDisplay,
  karanaDisplay,
  nakshatraTiming: sunriseNakshatra ? { start: formatTime(sunriseNakshatra.startTime), end: formatTime(sunriseNakshatra.endTime) } : null,
  nakshatraDisplay,
  yogaTiming: sunriseYoga ? { start: formatTime(sunriseYoga.startTime), end: formatTime(sunriseYoga.endTime) } : null,
  karana: ({
    Bava: 'பவம்', Balava: 'பாலவம்', Kaulava: 'கௌலவம்',
    Taitila: 'தைதுலம்', Gara: 'கரசை', Vanija: 'வணிசை',
    Vishti: 'பத்திரை', Shakuni: 'சகுனி',
    Chatushpada: 'சதுஷ்பாதம்', Naga: 'நாகம்',
    Kimstughna: 'கிம்ஸ்துக்னம்'
  })[p.karana] || p.karana,
  karanaTiming: sunriseKarana ? { start: formatTime(sunriseKarana.startTime), end: formatTime(sunriseKarana.endTime) } : null,
  moonRasi: tamilRashi[p.moonRashi.index],
  sunRasi: tamilRashi[p.sunRashi.index],
  times: { ...times },
  gowri: [...gowriGoodTimes],
  hora: [...horaData],
  latitude: lat,
  longitude: lon
}


    app.innerHTML = `
      <header>
        <div class="brand"><span class="brand-lamp">🪔</span><span class="brand-name">நட்சத்திரா காலண்டர்</span></div>
        <div class="sub">உங்கள் தினசரி ஆன்மிக வழிகாட்டி</div>
      </header>
      <main>
        <section class="hero">
          <p>இன்றைய நாள்</p>
          <h1 id="today"></h1>
          <div>தமிழ் பஞ்சாங்கம்</div>
          <p>📍 ${place}</p>
          <button id="gpsButton">📍 இருப்பிடத்தைப் புதுப்பிக்க</button>
          <div style="margin-top:12px;display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap">
            <button id="prevDate">◀ முந்தைய நாள்</button>
            <input id="datePicker" type="date" value="${dateValue}">
            <button id="nextDate">அடுத்த நாள் ▶</button>
          </div>
        </section>
        




<section id="monthlyCalendarOption" style="margin:22px auto;text-align:center">
<button id="monthlyCalendarToggle" style="padding:15px 28px;background:linear-gradient(135deg,#174d35,#071f16);border:1px solid #e5c66b;border-radius:18px;color:#ffe28a;font-size:16px;font-weight:bold;box-shadow:0 6px 18px #123b2b55">📅 மாத காலண்டர்</button>
</section>
<section id="monthlyCalendarPage" style="display:none;margin:12px 0;padding:17px;background:linear-gradient(155deg,#123e2b,#061b13);border:1px solid #d8b65e;border-radius:24px;color:#fff;box-shadow:0 12px 30px #071b1280">
  <div style="text-align:center;margin-bottom:18px">
    <div style="font-size:12px;letter-spacing:3px;color:#d8b65e">✦ NAKSHATRA CALENDAR ✦</div>
    <h2 style="margin:7px 0;color:#ffe28a;font-size:23px">தமிழ் மாத காலண்டர்</h2>
    <div style="width:65px;height:2px;background:linear-gradient(90deg,transparent,#e5c66b,transparent);margin:auto"></div>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;gap:7px;margin:16px 0">
    <button id="monthPrev" style="width:39px;height:39px;background:#d8b65e;color:#173522;border:0;border-radius:12px;font-size:18px">‹</button>
    <strong id="monthTitle" style="color:#ffe28a;font-size:18px;text-align:center;flex:1"></strong>
    <button id="monthNext" style="width:39px;height:39px;background:#d8b65e;color:#173522;border:0;border-radius:12px;font-size:18px">›</button>
    <button id="monthToday" style="padding:10px 12px;background:#f5e6b2;color:#173522;border:0;border-radius:11px;font-weight:bold">இன்று</button>
  </div>
  <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-bottom:7px">
    ${['ஞா','தி','செ','பு','வி','வெ','ச'].map(d=>`<div style="text-align:center;padding:8px 0;color:#f5d77a;font-size:13px;font-weight:bold">${d}</div>`).join('')}
  </div>
  <div id="monthGrid" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px"></div>
  <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:12px;margin:17px 0 8px;font-size:11px;color:#f5e6b2">
    <span>🌕 பௌர்ணமி</span><span>🌑 அமாவாசை</span><span>🪔 விரதம்</span>
  </div>
  <div id="monthDayDetails" style="margin-top:14px;padding:15px;background:linear-gradient(145deg,#fff9e8,#f2e4bf);color:#173522;border:1px solid #d8b65e;border-radius:16px;text-align:center;box-shadow:inset 0 1px 5px #fff">
    <div style="font-weight:bold;color:#96701c">✦ ஒரு தேதியைத் தேர்ந்தெடுக்கவும் ✦</div>
    <p style="font-size:12px;margin-bottom:0">அன்றைய பஞ்சாங்க விவரங்கள் இங்கே தெரியும்</p>
  </div>
  <button id="monthlyCalendarBack" style="width:100%;padding:14px;margin-top:17px;background:linear-gradient(135deg,#f5df91,#c99c35);color:#173522;border:0;border-radius:13px;font-weight:bold;font-size:15px">← முகப்புக்குத் திரும்பு</button>
</section>



<section id="spiritualServices" style="margin:20px 0;padding:18px;background:#fffdf5;color:#173522;border:1px solid #d8b65e;border-radius:18px">
<h2 class="section-heading spiritual-heading">🙏 ஆன்மிக தகவல்கள்</h2>
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 8px;text-align:center;align-items:start;grid-auto-rows:1fr">
${[
['today-panchangam-3d.png','இன்றைய பஞ்சாங்கம்'],
['rahu-kuligai-yamagandam-3d.png','ராகு, குளிகை, எமகண்டம்'],
['gowri-panchangam-3d.png','கௌரி பஞ்சாங்கம்'],
['planetary-hora-3d.png','கிரக ஓரைகளின் காலம்'],
['kari-days-3d.png','கரி நாட்கள், அஷ்டமி, நவமி மற்றும் தசமி'],
['vastu-days-3d.png','வாஸ்து நாட்கள்'],
['subha-muhurtham-3d.png','சுப முகூர்த்தம்'],
['pancha-pakshi-3d.png','பஞ்ச பட்சி சாஸ்திரம் / கணக்கீடு'],

['numerology-3d.png','எண் கணிதம்'],
['dhanishta-panchami-3d.png','தனிஷ்டா பஞ்சமி (திதி / அடைப்பு)'],
['stories-articles-3d.png','கதைகள் / கட்டுரைகள்'],
['astrologer-posts-3d.png','ஜோதிடர் பதிவுகள்']
].map(([image,name],i)=>`
<button data-spiritual-page="${i}" style="border:0;background:transparent;color:#173522;display:flex;flex-direction:column;align-items:center;width:100%;padding:5px 2px;font-size:14px;line-height:1.4;font-weight:bold;white-space:normal">
<img src="/assets/spiritual-icons/${image}" alt="" style="display:block;width:90px;height:90px;object-fit:cover;border-radius:18px;border:2px solid #d8b65e;box-shadow:0 4px 10px #0003;margin:0 auto 8px">

</button>`).join('')}
</div>
</section>

<section id="astrologyServices" style="margin:20px 0;padding:18px;background:#fffdf5;color:#173522;border-radius:18px;border:1px solid #d8b65e">
<h2 class="section-heading astrology-heading">🔱 ஜோதிட சேவைகள்</h2>
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">
<button data-open-page="kundliPage" style="background:#263d75;color:white;border:0;border-radius:14px;padding:20px 8px;font-size:17px;font-weight:bold">
<img src="/assets/jothida-icons/jathagam-3d.png" alt="ஜாதகம்" class="jothida-3d-icon">

</button>
<button data-open-page="marriagePage" style="background:#a52d55;color:white;border:0;border-radius:14px;padding:20px 8px;font-size:17px;font-weight:bold">
<img src="/assets/jothida-icons/thirumana-porutham-3d.png" alt="திருமணப் பொருத்தம்" class="jothida-3d-icon">

</button>
<button data-open-page="rasiPage" style="background:#176044;color:white;border:0;border-radius:14px;padding:12px 5px;font-size:17px;font-weight:bold">
<img src="/assets/jothida-icons/rasi-icon-design-1.png" alt="12 ராசி பலன்கள்" class="jothida-3d-icon">

</button>
</div>
</section>

<h2 class="section-heading panchang-heading">🌞 தினசரி பஞ்சாங்கம்</h2>
        <section class="grid panchang-grid">
          ${[
            ['தமிழ் மாதம்', `${tamilMonthName}<br><small>${tamilDateNumber} ஆம் தேதி</small>`],
            ['திதி', tithiDisplay],
            ['பிறை', p.paksha === 'Shukla' ? '🌒 வளர்பிறை' : '🌘 தேய்பிறை'],
            ['நட்சத்திரம்', nakshatraDisplay],
            ['யோகம்', yogaDisplay],
            ['கரணம்', karanaDisplay],
            ['சந்திர ராசி', tamilRashi[p.moonRashi.index]],
            ['சூரிய ராசி', tamilRashi[p.sunRashi.index]]
          ].map(([name,value])=>{
            const icons = {
              'தமிழ் மாதம்':'tamil-month.png',
              'திதி':'tithi.png',
              'பிறை':'paksha.png',
              'நட்சத்திரம்':'nakshatra.png',
              'யோகம்':'yogam.png',
              'கரணம்':'karanam.png',
              'சந்திர ராசி':'moon-rasi.png',
              'சூரிய ராசி':'sun-rasi.png'
            };
            return `
          <article class="panchang-card">
            <div class="panchang-icon"><img src="/assets/panchangam-icons/${icons[name]}" alt="${name}" style="width:60px;height:60px;object-fit:contain;border-radius:14px"></div>
            <small>${name}</small><h3>${value}</h3>
          </article>`
          }).join('')}
        </section>
        <h2 class="section-heading timing-heading">⏰ தினசரி நேரங்கள்</h2>
        <section class="grid">
          ${Object.entries({'சூரிய உதயம்':'sunrise.png','சூரிய அஸ்தமனம்':'sunset.png','சந்திர உதயம்':'moonrise.png','சந்திர அஸ்தமனம்':'moonset.png','நல்ல நேரம்':'good-time.png','ராகு காலம்':'rahu-kalam.png','எமகண்டம்':'yamagandam.png','குளிகை':'kuligai.png'}).map(([x,icon],i)=>`
          <article class="time-card time-${i}"><div class="time-icon"><img src="/assets/panchangam-icons/${icon}" alt="${x}" style="width:76px;height:76px;object-fit:contain;border-radius:14px"></div><small>${translateFestival(x)}</small><h3>${times[x] || 'கணக்கீடு தேவை'}</h3></article>`).join('')}
        </section>
        <h2>🌼 கௌரி நல்ல நேரம்</h2>
        <section class="grid">
          <article class="time-card">
            <div class="time-icon"><img src="/assets/panchangam-icons/good-time.png" alt="கௌரி நல்ல நேரம்" style="width:76px;height:76px;object-fit:contain;border-radius:14px"></div>
            <small>காலை • மாலை</small>
            <h3>${gowriGoodTimes.join('<br>')}</h3>
          </article>
        </section>
        <h2 class="section-heading chandrashtamam-heading">🌙 12 ராசிகளுக்கான சந்திராஷ்டமம்</h2>
        <article>
          <small>தற்போதைய சந்திர ராசி: <span class="current-moon-rasi">${tamilRashi[p.moonRashi.index]}</span></small>
          <h3>சந்திராஷ்டமம் உள்ள ராசி: <span class="chandrashtamam-rasi">${tamilRashi[(p.moonRashi.index + 5) % 12]}</span></h3>
        </article>

        <h2>🔔 பண்டிகை நினைவூட்டல்கள்</h2>
        <article class="panchang-card">
          <p>அடுத்த 30 நாட்களின் விரதம் மற்றும் பண்டிகைகள்</p>
          <p>${upcomingFestivals.length ? upcomingFestivals.map(f =>
            `<small>🪔 ${translateFestival(f.name)} - ${f.reminderAt.toLocaleDateString('ta-IN', {day:'numeric', month:'long'})}</small>`
          ).join('<br>') : 'வரவிருக்கும் நிகழ்வுகள் இல்லை'}</p>
          <button id="festivalReminderButton" style="width:100%;padding:13px;border:0;border-radius:12px;background:#d4af37;color:#103d2b;font-size:16px;font-weight:bold;">
            🔔 நினைவூட்டல் அமைக்க
          </button>
        </article>
        <h2>🔱 இன்றைய சிறப்புகள்</h2>
        <section class="grid">
          ${festivalList.length ? festivalList.map(f => `
            <article class="panchang-card">
              <div class="panchang-icon">🪔</div>
              <small>${f.category === 'ekadashi' ? 'ஏகாதசி விரதம்' : f.category === 'pradosham' ? 'பிரதோஷம்' : f.isFastingDay ? 'விரத நாள்' : 'பண்டிகை'}</small>
              <h3>${translateFestival(f.name)}</h3>
              <p>${translateFestival(f.description || '')}</p>
              ${(f.observances || []).map(x => `<small>${translateFestival(x)}</small>`).join('<br>')}
              ${(f.timings || []).map(t => `<p>${translateFestival(t.name)}: ${formatTime(t.start)} - ${formatTime(t.end)}</p>`).join('')}
            </article>`).join('') : `
            <article class="panchang-card">
              <div class="panchang-icon">🌙</div>
              <small>இன்றைய நிலை</small>
              <h3>${getTamilTithi(currentTithi)}</h3>
              <p>இன்றைக்கு இந்த நாளுக்கான தனிப்பட்ட பண்டிகைத் தகவல் இல்லை.</p>
            </article>`}
        </section>
        <h2 class="section-heading worship-heading">🙏 இன்றைய வழிபாடு</h2>
        <section class="grid">
          <article class="panchang-card" style="grid-column:1/-1;text-align:center;background:linear-gradient(135deg,#103d2b,#1d6848);color:white;">
            <div class="panchang-icon">🪔</div>
            <small style="color:#f5d76e;">இன்றைய கிழமை வழிபாடு</small>
            <h3 style="color:#f5d76e;">${dailyWorship[selectedDate.getDay()][0]}</h3>
            <p style="font-size:19px;font-weight:bold;">${dailyWorship[selectedDate.getDay()][1]}</p>
            <p>${dailyWorship[selectedDate.getDay()][2]}</p>
          </article>
        </section>

      



<section id="marriagePage" class="marriage-entry" style="display:none;margin:20px 0;padding:18px;background:#103d2b;color:#fff;border:1px solid #d8b65e;border-radius:14px">
<h2 style="color:#f2d58a">💍 திருமணப் பொருத்தம்</h2>
<p>மணமகன் மற்றும் மணமகளின் நட்சத்திரம், ராசியைத் தேர்வு செய்யுங்கள்.</p>
<h3 style="color:#f2d58a">மணமகன் விவரம்</h3>
<label>நட்சத்திரம்</label>
<select id="boyNak" style="display:block;width:100%;padding:12px;margin:8px 0">
${nakshatraOrder.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}
</select>
<label>ராசி</label>
<select id="boyRasi" style="display:block;width:100%;padding:12px;margin:8px 0">
${rasiNames.map((r,i)=>`<option value="${i}">${r}</option>`).join('')}
</select>
<h3 style="color:#f2d58a">மணமகள் விவரம்</h3>
<label>நட்சத்திரம்</label>
<select id="girlNak" style="display:block;width:100%;padding:12px;margin:8px 0">
${nakshatraOrder.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}
</select>
<label>ராசி</label>
<select id="girlRasi" style="display:block;width:100%;padding:12px;margin:8px 0">
${rasiNames.map((r,i)=>`<option value="${i}">${r}</option>`).join('')}
</select>
<button id="calculateMarriage" style="width:100%;padding:14px;margin-top:10px;background:#d8b65e;color:#173522;font-weight:bold;border:0;border-radius:8px">💞 பொருத்தம் பார்க்க</button>
<div id="marriageResult"></div><button data-home-page style="width:100%;padding:12px;margin-top:12px;background:#d8b65e;color:#173522;border:0;border-radius:8px;font-weight:bold">← முகப்புக்குத் திரும்பு</button>
</section>

<section id="kundliPage" class="horoscope-entry" style="display:none;margin:20px 0;padding:18px;background:#103d2b;color:#fff;border:1px solid #d8b65e;border-radius:14px">
<h2 style="color:#f2d58a">🔱 முழுமையான ஜாதகம்</h2>
<p>உங்கள் பிறப்பு விவரங்களை உள்ளிட்டு ஜாதகத்தைப் பார்க்கலாம்.</p>
<label>பிறந்த தேதி</label>
<input id="birthDate" type="date" style="display:block;width:100%;padding:12px;margin:8px 0">
<label>பிறந்த நேரம்</label>
<input id="birthTime" type="time" value="10:00" style="display:block;width:100%;padding:12px;margin:8px 0">
<label>பிறந்த ஊர்</label>
<select id="birthPlace" style="display:block;width:100%;padding:12px;margin:8px 0">
<option value="11.9401,79.4861">விழுப்புரம்</option>
<option value="13.0827,80.2707">சென்னை</option>
<option value="11.9341,79.8306">புதுச்சேரி</option>
<option value="11.7480,79.7714">கடலூர்</option>
<option value="10.7905,78.7047">திருச்சி</option>
<option value="9.9252,78.1198">மதுரை</option>
<option value="11.0168,76.9558">கோயம்புத்தூர்</option>
<option value="12.9716,77.5946">பெங்களூரு</option>
</select>
<button id="generateKundli" style="width:100%;padding:14px;background:#d8b65e;color:#173522;font-weight:bold;border:0;border-radius:8px">✨ ஜாதகம் கணிக்கவும்</button>
<div id="kundliResult"></div><button data-home-page style="width:100%;padding:12px;margin-top:12px;background:#d8b65e;color:#173522;border:0;border-radius:8px;font-weight:bold">← முகப்புக்குத் திரும்பு</button>
</section>

<section id="rasiPage" style="display:none;margin:20px 0;padding:18px;background:linear-gradient(145deg,#174d35,#071f16);color:#fff;border:2px solid #d8b65e;border-radius:20px">
<h2 style="text-align:center;color:#f5d76e">♈ 12 ராசி பலன்கள்</h2>
<p style="text-align:center;color:#fff2c4">தினசரி ராசி பலன்களை அறிந்து கொள்ளுங்கள்</p>
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">
${['மேஷம்','ரிஷபம்','மிதுனம்','கடகம்','சிம்மம்','கன்னி','துலாம்','விருச்சிகம்','தனுசு','மகரம்','கும்பம்','மீனம்'].map((x,i)=>`
<button onclick="showRasi(${i})" style="background:linear-gradient(145deg,#fff5d5,#e6c77c);border:2px solid #d8b65e;border-radius:14px;padding:10px 4px;color:#173522;font-weight:bold">
<img src="/assets/rasi-icons/${['mesham.png','rishabam.png','mithunam.png','kadagam.png','simmam.png','kanni.png','thulam.png','viruchigam.png','dhanusu.png','magaram.png','kumbam.png','meenam.png'][i]}" alt="${x}" style="width:100%;height:75px;object-fit:contain">
<small>${x}</small>
</button>`).join('')}
</div>
<button data-home-page style="width:100%;padding:13px;margin-top:16px;background:#d8b65e;color:#173522;border:0;border-radius:12px;font-weight:bold">← முகப்புக்குத் திரும்பு</button>
</section>
</main>
      <footer>நட்சத்திரா காலண்டர் • தினமும் புதுப்பிக்கப்படும்</footer>
    `

    document.querySelector('#today').innerHTML =
      `<span class="day-name">${new Intl.DateTimeFormat('ta-IN', { weekday: 'long', timeZone: 'Asia/Kolkata' }).format(selectedDate)}</span>
       <span class="date-name">${new Intl.DateTimeFormat('ta-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(selectedDate)}</span>`

    document.querySelector('#gpsButton').onclick = getGPS

    function changeDate(days) {
      const d = new Date(selectedDate)
      d.setDate(d.getDate() + days)
      showCalendar(lat, lon, place, d)
    }

    document.querySelector('#prevDate').onclick = () => changeDate(-1)
    document.querySelector('#nextDate').onclick = () => changeDate(1)

    document.querySelector('#datePicker').onchange = (e) => {
      const [y, m, d] = e.target.value.split('-').map(Number)
      showCalendar(lat, lon, place, new Date(y, m - 1, d, 12, 0, 0))
    }




    let displayedMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    const monthPage = document.querySelector('#monthlyCalendarPage');

    const renderMonth = () => {
      const y = displayedMonth.getFullYear(), m = displayedMonth.getMonth();
      document.querySelector('#monthTitle').textContent =
        new Intl.DateTimeFormat('ta-IN', {month:'long', year:'numeric'}).format(displayedMonth);

      const grid = document.querySelector('#monthGrid');
      const firstDay = new Date(y,m,1).getDay();
      const totalDays = new Date(y,m+1,0).getDate();
      grid.innerHTML = Array(firstDay).fill('<div></div>').join('');

      for (let day=1; day<=totalDays; day++) {
        const date = new Date(y,m,day,12);
        const dp = getPanchangam(date, new Observer(lat,lon,6), {timezoneOffset:330});
        const t = (dp.tithis || []).find(x => x.startTime <= date && date < x.endTime) || dp.tithis?.[0];
        const tn = JSON.stringify(t || {}).toLowerCase();
        let mark = '';
        if (/purnima|pournami|full.?moon|பௌர்ணமி/.test(tn)) mark = '🌕';
        else if (/amavasya|amavasai|new.?moon|அமாவாசை/.test(tn)) mark = '🌑';
        else if (/ekadashi|ஏகாதசி/.test(tn)) mark = '🪔';
        else if (/ashtami|அஷ்டமி/.test(tn)) mark = '🕉️';
        else if (/chaturthi|சதுர்த்தி/.test(tn)) mark = '🐘';
        else if (/navami|நவமி/.test(tn)) mark = '✨';

        const chosen = y===selectedDate.getFullYear() && m===selectedDate.getMonth() && day===selectedDate.getDate();
        const today = date.toDateString() === new Date().toDateString();
        const dayPanchangam = getPanchangam(date, new Observer(lat,lon,6), {timezoneOffset:330});
        const daySankranti = findSankrantisInRange(new Date(date.getTime()-40*86400000), new Date(date.getTime()+86400000))
          .filter(item => item.rashi === dayPanchangam.sunRashi.index).at(-1);
        let tamilDay = '—';
        if (daySankranti?.exactTime) {
          const ingress = new Date(daySankranti.exactTime.getTime()+330*60000);
          const elapsed = Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()) - Date.UTC(ingress.getUTCFullYear(),ingress.getUTCMonth(),ingress.getUTCDate());
          tamilDay = new Intl.NumberFormat('ta-IN').format(Math.floor(elapsed/86400000)+1);
        }

        grid.innerHTML += `<button data-month-day="${day}" style="position:relative;min-width:0;min-height:0;aspect-ratio:1/1;padding:5px 2px;border:1px solid ${chosen?'#ffe28a':'#b99a51'};border-radius:9px;background:${chosen?'linear-gradient(145deg,#f9df8b,#c99b35)':today?'#315c42':'linear-gradient(145deg,#fffdf4,#eee2c4)'};color:${chosen?'#173522':today?'#ffe28a':'#173522'};font-weight:bold;box-shadow:${chosen?'0 0 12px #f5d76e88':'0 2px 5px #0002'}">
          <span style="font-size:18px">${day}</span>
          <div style="font-size:11px;font-weight:normal;opacity:.9;line-height:1.3">${tamilDay}</div>
          ${mark ? `<span style="position:absolute;top:1px;right:2px;font-size:10px">${mark}</span>` : ''}
        </button>`;
      }

      grid.querySelectorAll('[data-month-day]').forEach(btn => btn.onclick = () => {
        const date = new Date(y,m,Number(btn.dataset.monthDay),12);
        const data = getPanchangam(date, new Observer(lat,lon,6), {timezoneOffset:330});
        const tamilName = (arr, translate) => {
          const item = arr?.[0];
          return item ? translate(item) : 'தகவல் இல்லை';
        };
        const daySankranti = findSankrantisInRange(new Date(date.getTime()-40*86400000), new Date(date.getTime()+86400000))
          .filter(item => item.rashi === data.sunRashi.index).at(-1);
        let tamilSolarDate = 'தகவல் இல்லை';
        if (daySankranti?.exactTime) {
          const ingress = new Date(daySankranti.exactTime.getTime()+330*60000);
          const elapsed = Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()) - Date.UTC(ingress.getUTCFullYear(),ingress.getUTCMonth(),ingress.getUTCDate());
          tamilSolarDate = `${tamilSolarMasa[data.sunRashi.index] || ''} ${Math.floor(elapsed/86400000)+1}`;
        }
        selectedDate = date;
        document.querySelector('#monthDayDetails').innerHTML = `
          <div style="font-size:12px;color:#96701c;font-weight:bold">✦ தேர்ந்தெடுத்த நாள் ✦</div>
          <div style="font-size:18px;font-weight:bold;color:#96701c;margin:5px">${tamilSolarDate}</div>
          <div style="font-size:25px;font-weight:bold;color:#96701c;margin:5px">${new Intl.DateTimeFormat('ta-IN',{day:'numeric'}).format(date)}</div>
          <div style="font-weight:bold;margin-bottom:10px">${new Intl.DateTimeFormat('ta-IN',{dateStyle:'full'}).format(date)}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:left;font-size:13px">
            <div style="padding:9px;background:#f7edcf;border-radius:9px">திதி<br><b>${tamilName(data.tithis, item => getTamilTithi(item))}</b></div>
            <div style="padding:9px;background:#f7edcf;border-radius:9px">நட்சத்திரம்<br><b>${tamilName(data.nakshatras, item => tamilNakshatra[item.name] || item.tamilName || item.name || "தகவல் இல்லை")}</b></div>
            <div style="padding:9px;background:#f7edcf;border-radius:9px">யோகம்<br><b>${tamilName(data.yogas, item => yogaTamil(item.name || item))}</b></div>
            <div style="padding:9px;background:#f7edcf;border-radius:9px">கரணம்<br><b>${tamilName(data.karanas, item => karanaTamil(item.name || item))}</b></div>
          </div>`;
        renderMonth();
      });
    };

    document.querySelector('#monthlyCalendarToggle').onclick = () => {
      [...monthPage.parentElement.children].forEach(el => {
        if (el !== monthPage) {
          el.dataset.monthPreviousDisplay = el.style.display;
          el.style.display = 'none';
        }
      });
      monthPage.style.display = 'block';
      displayedMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
      renderMonth();
      window.scrollTo({top:0, behavior:'smooth'});
    };

    document.querySelector('#monthlyCalendarBack').onclick = () => {
      monthPage.style.display = 'none';
      [...monthPage.parentElement.children].forEach(el => {
        if (el !== monthPage && el.dataset.monthPreviousDisplay !== undefined) {
          el.style.display = el.dataset.monthPreviousDisplay;
          delete el.dataset.monthPreviousDisplay;
        }
      });
      window.scrollTo({top:0, behavior:'smooth'});
    };

    document.querySelector('#monthPrev').onclick = () => {
      displayedMonth.setMonth(displayedMonth.getMonth()-1);
      renderMonth();
    };

    document.querySelector('#monthNext').onclick = () => {
      displayedMonth.setMonth(displayedMonth.getMonth()+1);
      renderMonth();
    };

    document.querySelector('#monthToday').onclick = () => {
      selectedDate = new Date();
      displayedMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
      renderMonth();
    };

    document.querySelector('#festivalReminderButton').onclick = async () => {
      try {
        if (!Capacitor.isNativePlatform()) {
          alert('Android செயலியில் இந்த வசதியைப் பயன்படுத்தவும்.')
          return
        }

        let permission = await LocalNotifications.checkPermissions()
        if (permission.display !== 'granted') {
          permission = await LocalNotifications.requestPermissions()
        }
        if (permission.display !== 'granted') {
          alert('அறிவிப்பு அனுமதி வழங்கப்படவில்லை.')
          return
        }

        const notifications = upcomingFestivals.map(f => {
          const at = new Date(f.reminderAt)
          const key = f.name + at.toDateString()
          let id = 0
          for (let i = 0; i < key.length; i++) {
            id = (id * 31 + key.charCodeAt(i)) >>> 0
          }
          return {
            id: (id % 2000000000) + 1,
            title: 'நட்சத்திரா காலண்டர் - நினைவூட்டல்',
            body: translateFestival(f.name) + ' இன்று. காலை வழிபாட்டிற்கு தயாராகுங்கள்.',
            schedule: { at }
          }
        }).filter(n => n.schedule.at > new Date())

        if (!notifications.length) {
          alert('அமைக்கக்கூடிய நினைவூட்டல்கள் இல்லை.')
          return
        }

        const pending = await LocalNotifications.getPending()
        const idsToCancel = notifications
          .filter(n => (pending.notifications || []).some(x => x.id === n.id))
          .map(n => ({ id: n.id }))

        if (idsToCancel.length) {
          await LocalNotifications.cancel({ notifications: idsToCancel })
        }

        await LocalNotifications.schedule({ notifications })
        alert(notifications.length + ' நினைவூட்டல்கள் அமைக்கப்பட்டன!')
      } catch (error) {
        console.error('Reminder error:', error)
        alert('நினைவூட்டல் அமைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.')
      }
    }

  } catch (error) {
    console.error(error)
    alert('பஞ்சாங்க கணக்கீட்டில் பிழை ஏற்பட்டது')
  }
}



// ஜாதகக் கணக்கீடு
document.addEventListener('click', function(e) {
  if (e.target?.id !== 'generateKundli') return;

  try {
    const dateValue = document.querySelector('#birthDate').value;
    const timeValue = document.querySelector('#birthTime').value;
    const placeValue = document.querySelector('#birthPlace').value;
    const result = document.querySelector('#kundliResult');

    if (!dateValue || !timeValue || !placeValue) {
      alert('பிறந்த தேதி, நேரம், ஊர் ஆகியவற்றை நிரப்பவும்.');
      return;
    }

    const [y, m, d] = dateValue.split('-').map(Number);
    const [hh, mm] = timeValue.split(':').map(Number);

    // இந்திய நேரத்தை UTC நேரமாக மாற்றுதல்
    const birthDate = new Date(
      Date.UTC(y, m - 1, d, hh, mm) - 330 * 60000
    );

    const [lat, lon] = placeValue.split(',').map(Number);
    const kundli = getKundli(
      birthDate,
      new Observer(lat, lon, 10),
      { ayanamsa: 'lahiri', houseSystem: 'whole_sign' }
    );

    const nak = name => {
      if (!name) return '-';
      const key = String(name).toLowerCase().replace(/[\s_-]/g, '');
      const found = Object.entries(tamilNakshatra).find(
        ([english]) => english.toLowerCase().replace(/[\s_-]/g, '') === key
      );
      return found ? found[1] : name;
    };

    const planetTamil = {
      Sun: 'சூரியன்', Moon: 'சந்திரன்',
      Mars: 'செவ்வாய்', Mercury: 'புதன்',
      Jupiter: 'குரு', Venus: 'சுக்கிரன்',
      Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது'
    };

    const planets = Object.entries(kundli.planets)
      .filter(([name]) => planetTamil[name])
      .map(([name, p]) => `
        <tr>
          <td>${planetTamil[name]}</td>
          <td>${tamilRashi[p.rashi] || p.rashiName}</td>
          <td>${p.degree.toFixed(2)}°</td>
          <td>${nak(p.nakshatra)}</td>
          <td>${p.pada || '-'}</td>
          <td>${p.isRetrograde ? 'வக்ரம்' : 'நேர்கதி'}</td>
        </tr>
      `).join('');

    const houses = kundli.houses.map(h => `
      <tr>
        <td>${h.number}</td>
        <td>${tamilRashi[h.rashi] || h.rashi}</td>
        <td>${h.planets.map(p => planetTamil[p] || p).join(', ') || '-'}</td>
      </tr>
    `).join('');


    // தென்னிந்திய ராசி மற்றும் நவாம்ச கட்டங்கள்
    const chartHTML = (varga, title) => {
      if (!varga) return `<p>${title} விவரம் கிடைக்கவில்லை.</p>`;

      const order = [
        11, 0, 1, 2,
        10, -1, -1, 3,
        9, -1, -1, 4,
        8, 7, 6, 5
      ];

      const cells = order.map(sign => {
        if (sign < 0) return `
          <div style="min-height:76px;background:#f5ecd5"></div>`;

        const occupants = Object.entries(varga.planets || {})
          .filter(([name, planet]) =>
            planetTamil[name] && planet.rashi === sign
          )
          .map(([name]) => planetTamil[name]);

        const isLagna = varga.ascendant?.rashi === sign;

        return `
          <div style="min-height:76px;padding:5px 2px;background:#fff9e9;border:1px solid #c49a43;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
            <small style="color:#79521b;font-weight:bold">${tamilRashi[sign]}</small>
            <div style="font-size:12px;color:#173c2a;font-weight:bold;margin-top:5px">
              ${isLagna ? 'லக் ' : ''}${occupants.join(' ') || ''}
            </div>
          </div>`;
      }).join('');

      return `
        <div style="margin:12px 0;padding:12px;background:linear-gradient(135deg,#103d2b,#174b30);border:1px solid #d8b65e;border-radius:12px">
          <h3 style="color:#f5d98a;text-align:center">${title}</h3>
          <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;border:2px solid #d8b65e;border-radius:5px;overflow:hidden">
            ${cells}
          </div>
          <p style="color:#f5d98a;font-size:12px;text-align:center;margin:8px 0 0">லக் = லக்னம்</p>
        </div>`;
    };

    const horoscopeCharts =
      chartHTML(kundli.vargas?.d1 || kundli, '🔱 ராசி கட்டம்') +
      chartHTML(kundli.vargas?.d9, '✨ நவாம்ச கட்டம்');

    const dasha = kundli.dasha;
    const dateFormat = date =>
      new Date(date).toLocaleDateString('ta-IN');

    result.innerHTML = `
      <div class="kundli-result-3d" style="margin-top:18px;padding:14px;background:linear-gradient(145deg,#092c20,#174b30,#092c20);color:#ffe6a0;border:2px solid #d8b65e;border-radius:16px;text-shadow:1px 2px 2px #0008">
        <h3>🔱 உங்கள் ஜாதக விவரம்</h3>
        <p><b>லக்னம்:</b> ${tamilRashi[kundli.ascendant.rashi]}</p>
        <p><b>லக்ன நட்சத்திரம்:</b> ${nak(kundli.ascendant.nakshatra)} - பாதம் ${kundli.ascendant.pada}</p>
        <p><b>ராசி:</b> ${tamilRashi[kundli.planets.Moon.rashi]}</p>
        <p><b>ஜென்ம நட்சத்திரம்:</b> ${nak(dasha.birthNakshatra)} - பாதம் ${dasha.nakshatraPada}</p>

        ${horoscopeCharts}
        <h3>🪐 நவக்கிரக நிலைகள்</h3>
        <div style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;font-size:13px">
            <tr><th>கிரகம்</th><th>ராசி</th><th>பாகை</th><th>நட்சத்திரம்</th><th>பாதம்</th><th>நிலை</th></tr>
            ${planets}
          </table>
        </div>

        <h3>🏠 பன்னிரண்டு பாவங்கள்</h3>
        <div style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;font-size:13px">
            <tr><th>பாவம்</th><th>ராசி</th><th>கிரகங்கள்</th></tr>
            ${houses}
          </table>
        </div>

        <h3>⏳ விம்சோத்தரி தசை</h3>
        <p><b>பிறப்பு தசை இருப்பு:</b> ${dasha.dashaBalance}</p>
        <p><b>தற்போதைய மகாதசை:</b> ${planetTamil[dasha.currentMahadasha.planet] || dasha.currentMahadasha.planet}</p>
        <p><b>மகாதசை முடிவு:</b> ${dateFormat(dasha.currentMahadasha.endTime)}</p>
        <p><b>தற்போதைய புத்தி:</b> ${dasha.currentAntardasha ? (planetTamil[dasha.currentAntardasha.planet] || dasha.currentAntardasha.planet) : '-'}</p>
        ${dasha.currentAntardasha ? `<p><b>புத்தி முடிவு:</b> ${dateFormat(dasha.currentAntardasha.endTime)}</p>` : ''}
      </div>
    `;

    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    console.error('ஜாதக கணக்கீட்டுப் பிழை:', error);
    alert('ஜாதகம் கணிப்பதில் பிழை ஏற்பட்டது. விவரங்களைச் சரிபார்க்கவும்.');
  }
});

const rasiData = [
["மேஷம்","புதிய முயற்சியில் முன்னேற்றம்.","பணவரவு சீராகும்.","வேலையில் கவனம் தேவை.","குடும்பத்தில் மகிழ்ச்சி.","ஓய்வு அவசியம்.","சிவப்பு","9"],
["ரிஷபம்","நிதானம் வெற்றி தரும்.","செலவைக் கட்டுப்படுத்துங்கள்.","புதிய வாய்ப்பு வரலாம்.","உறவுகள் இனிமையாகும்.","உணவில் கவனம்.","வெள்ளை","6"],
["மிதுனம்","தொடர்புகள் மூலம் நன்மை.","சிறிய ஆதாயம் கிடைக்கலாம்.","புதிய யோசனை உதவும்.","இனிய உரையாடல்.","மன அமைதி தேவை.","பச்சை","5"],
["கடகம்","குடும்ப ஆதரவு கிடைக்கும்.","திட்டமிடுதல் நல்லது.","பொறுமை வெற்றி தரும்.","அன்பு அதிகரிக்கும்.","ஓய்வு எடுங்கள்.","வெள்ளி","2"],
["சிம்மம்","தன்னம்பிக்கை அதிகரிக்கும்.","வரவு செலவு சீராகும்.","முயற்சிக்கு பாராட்டு.","குடும்ப ஆதரவு.","உடற்பயிற்சி உதவும்.","ஆரஞ்சு","1"],
["கன்னி","முடிவுகளை நிதானமாக எடுங்கள்.","சேமிப்பில் கவனம்.","வேலைகள் சீராகும்.","சிறிய கருத்து வேறுபாடு வரலாம்.","உணவு நேரம் தவறாதீர்கள்.","பச்சை","5"],
["துலாம்","நல்ல சந்திப்புகள் நிகழலாம்.","புதிய செலவு ஏற்படலாம்.","கூட்டு முயற்சி சாதகம்.","உறவில் இணக்கம்.","மன அழுத்தம் தவிர்க்கவும்.","இளஞ்சிவப்பு","6"],
["விருச்சிகம்","தைரியமாக செயல்படுவீர்கள்.","பண பரிவர்த்தனையில் கவனம்.","தடைப்பட்ட வேலை நகரும்.","அமைதியாக பேசுங்கள்.","ஓய்வு அவசியம்.","சிவப்பு","9"],
["தனுசு","புதிய திட்டங்களுக்கு நல்ல நாள்.","வருமான வாய்ப்புகளை ஆராயுங்கள்.","தொழில் முயற்சி முன்னேறும்.","குடும்பத்தில் மகிழ்ச்சி.","நடைப்பயிற்சி செய்யுங்கள்.","மஞ்சள்","3"],
["மகரம்","உழைப்புக்கு பலன் கிடைக்கும்.","சேமிப்பு நல்லது.","பொறுப்புகள் அதிகரிக்கலாம்.","பெரியோர் ஆலோசனை உதவும்.","சோர்வை கவனியுங்கள்.","நீலம்","8"],
["கும்பம்","புதிய நட்பு உருவாகலாம்.","திட்டமிட்ட செலவு நல்லது.","புதுமையான யோசனை உதவும்.","நண்பர்கள் ஆதரவு.","தண்ணீர் குடியுங்கள்.","நீலம்","4"],
["மீனம்","மனதில் தெளிவு பிறக்கும்.","பணத்தில் பொறுமை தேவை.","முயற்சிகள் முன்னேறும்.","உறவில் அன்பு அதிகரிக்கும்.","ஓய்வு அவசியம்.","மஞ்சள்","7"]
];


const dailyRasiTexts = [
["புதிய முயற்சியில் முன்னேற்றம் கிடைக்கும்.","நிதானமாக செயல்படுவது நல்லது.","தன்னம்பிக்கை அதிகரிக்கும்.","எதிர்பாராத வாய்ப்பு வரலாம்.","முக்கிய முடிவில் கவனம் தேவை.","புதிய தொடர்பு பயன் தரும்.","நிலுவை வேலை முடியும்.","உழைப்புக்கு பாராட்டு கிடைக்கும்.","பொறுமை வெற்றி தரும்.","திட்டமிட்ட செயல் பலன் தரும்.","மகிழ்ச்சியான செய்தி வரலாம்.","புதிய முயற்சிக்கு நல்ல நாள்."],
["பணவரவு சாதகமாக இருக்கும்.","செலவுகளைக் கட்டுப்படுத்துங்கள்.","சேமிப்பு அதிகரிக்க வாய்ப்பு.","புதிய வருமான வழி கிடைக்கலாம்.","பண விஷயத்தில் கவனம் தேவை.","பழைய தொகை கிடைக்கலாம்.","தேவையற்ற செலவைத் தவிர்க்கவும்.","பொருளாதார நிலை சீராகும்.","பண முடிவில் நிதானம் தேவை.","சிறிய ஆதாயம் கிடைக்கலாம்.","வரவு செலவு சமநிலையில் இருக்கும்.","புதிய வாய்ப்பை ஆராயுங்கள்."],
["தொழிலில் முன்னேற்றம் ஏற்படும்.","வேலையில் கவனம் தேவை.","புதிய பொறுப்பு கிடைக்கலாம்.","முயற்சிக்கு பாராட்டு கிடைக்கும்.","திட்டமிட்ட வேலை நிறைவேறும்.","தொழில் தொடர்பு நன்மை தரும்.","புதிய வாய்ப்புகள் உருவாகும்.","அவசர முடிவுகளைத் தவிர்க்கவும்.","வாடிக்கையாளர் ஆதரவு கிடைக்கும்.","வேலைப்பளு அதிகரிக்கலாம்.","கூட்டு முயற்சி சாதகமாகும்.","உழைப்புக்கு ஏற்ற பலன் கிடைக்கும்."],
["குடும்பத்தில் மகிழ்ச்சி நிலவும்.","உறவுகளில் புரிதல் அதிகரிக்கும்.","அன்பான உரையாடல் நன்மை தரும்.","குடும்ப ஆதரவு கிடைக்கும்.","சிறிய கருத்து வேறுபாடு வரலாம்.","நண்பர்கள் சந்திப்பு மகிழ்ச்சி தரும்.","பெரியோர் ஆலோசனை உதவும்.","வீட்டில் நல்ல செய்தி வரலாம்.","உறவினர்களுடன் இணக்கம் ஏற்படும்.","குடும்பத்துடன் நேரம் செலவிடுங்கள்.","பேச்சில் பொறுமை தேவை.","மனநிறைவு கிடைக்கும்."],
["உடல்நலத்தில் கவனம் செலுத்துங்கள்.","போதிய ஓய்வு அவசியம்.","நடைப்பயிற்சி நன்மை தரும்.","உணவு நேரத்தை தவறாதீர்கள்.","தண்ணீர் அதிகம் குடியுங்கள்.","மன அழுத்தத்தைத் தவிர்க்கவும்.","உறக்கத்தில் கவனம் தேவை.","சுறுசுறுப்பு அதிகரிக்கும்.","உடல் சோர்வை அலட்சியம் செய்யாதீர்கள்.","எளிய உடற்பயிற்சி செய்யுங்கள்.","மன அமைதிக்கு நேரம் ஒதுக்குங்கள்.","உடல்நலத்தைப் பராமரியுங்கள்."]
];

window.showRasi = function(index) {
  const r = [...rasiData[index]];
  const selected = window.currentRasiDate || new Date();
  const dateKey = selected.getFullYear() * 10000 + (selected.getMonth() + 1) * 100 + selected.getDate();
  for (let i = 0; i < 5; i++) {
    const seed = dateKey + index * 17 + i * 11;
    r[i + 1] = dailyRasiTexts[i][seed % 12];
  }
  const luckyColors = ['சிவப்பு','வெள்ளை','பச்சை','மஞ்சள்','நீலம்','இளஞ்சிவப்பு','ஆரஞ்சு','ஊதா'];
  const colorSeed = (dateKey + index * 13) % luckyColors.length;
  r[6] = luckyColors[colorSeed];
  r[7] = String(((dateKey + index * 7) % 9) + 1);
  const signs = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];

  document.getElementById('rasiPopup')?.remove();

  const popup = document.createElement('div');
  popup.id = 'rasiPopup';
  popup.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#071b12dd;display:flex;align-items:center;justify-content:center;padding:18px;';

  popup.innerHTML = `
    <div style="background:#103d2b;color:#fff;border:2px solid #d4af37;border-radius:22px;padding:22px;width:100%;max-width:420px;max-height:85vh;overflow:auto;box-shadow:0 10px 35px #0008;">
      <div style="text-align:center;color:#f5d76e;font-size:48px;">${signs[index]}</div>
      <h2 style="text-align:center;color:#f5d76e;margin:5px;">${r[0]} ராசி பலன்</h2>
      <p style="text-align:center;color:#c9e6d4;">${new Intl.DateTimeFormat('ta-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(selected)} தின பலன்கள்</p>
      ${['இன்றைய பலன்','பணவரவு','தொழில் / வேலை','குடும்பம்','உடல்நலம்','அதிர்ஷ்ட நிறம்','அதிர்ஷ்ட எண்'].map((x,i)=>`
        <div style="background:#1b5039;border-radius:12px;padding:12px;margin:9px 0;">
          <div style="color:#f5d76e;font-weight:bold;">${x}</div>
          <div style="margin-top:5px;">${r[i+1]}</div>
        </div>`).join('')}
      <button id="closeRasi" style="width:100%;padding:13px;border:0;border-radius:12px;background:#d4af37;color:#103d2b;font-size:17px;font-weight:bold;margin-top:12px;">முகப்பு</button>
    </div>`;

  document.body.appendChild(popup);
  document.getElementById('closeRasi').onclick = () => popup.remove();
}

function getGPS() {
  if (!navigator.geolocation) {
    alert('GPS வசதி கிடைக்கவில்லை. விழுப்புரம் இருப்பிடம் பயன்படுத்தப்படுகிறது.')
    return
  }

  navigator.geolocation.getCurrentPosition(
    position => {
      showCalendar(
        position.coords.latitude,
        position.coords.longitude,
        'உங்கள் GPS இருப்பிடம்'
      )
    },
    () => {
      alert('GPS அனுமதி கிடைக்கவில்லை. விழுப்புரம் இருப்பிடம் பயன்படுத்தப்படுகிறது.')
      showCalendar(11.9401, 79.4861, 'விழுப்புரம்')
    },
    { enableHighAccuracy: true, timeout: 15000 }
  )
}

showCalendar(11.9401, 79.4861, 'விழுப்புரம்')

// திருமணப் பொருத்தம் கணக்கீடு
document.addEventListener('click', function(e) {
  if (e.target?.id !== 'calculateMarriage') return;

  try {
    const boyNak = Number(document.querySelector('#boyNak').value);
    const girlNak = Number(document.querySelector('#girlNak').value);
    const boyRasi = Number(document.querySelector('#boyRasi').value);
    const girlRasi = Number(document.querySelector('#girlRasi').value);

    const data = calculateMarriagePorutham({
      boyNak, girlNak, boyRasi, girlRasi
    });

    const result = document.querySelector('#marriageResult');

    result.innerHTML = `
      <div style="margin-top:18px;padding:15px;background:#1b5039;border:1px solid #d8b65e;border-radius:12px">
        <h3 style="color:#f2d58a;text-align:center">💞 திருமணப் பொருத்த முடிவு</h3>
        <p style="text-align:center;font-size:22px;font-weight:bold;color:#f2d58a">
          ${data.total} / ${data.outOf}
        </p>
        <h3 style="text-align:center">${data.verdict}</h3>
        ${data.poruthams.map((item,i) => `
          <div style="padding:10px;margin:7px 0;background:#103d2b;border-radius:8px">
            <b>${i+1}. ${item.name}</b>
            <span style="float:right;color:${item.good ? '#8ee6a8' : '#ffaaaa'}">
              ${item.good ? '✓ உண்டு' : '✗ இல்லை'}
            </span>
            <p style="margin:5px 0 0;color:#d5e8dc;font-size:13px">${item.detail || ''}</p>
          </div>
        `).join('')}
        <p style="font-size:13px;color:#e4d6a8">${data.note}</p>
      </div>
    `;
  } catch (error) {
    console.error('Marriage matching error:', error);
    alert(error.message || 'பொருத்தம் கணக்கிட முடியவில்லை.');
  }
});


// ஜோதிட சேவைகள் பக்க மாற்றம்
document.addEventListener('click', function(e) {
  const openButton = e.target.closest('[data-open-page]');
  const homeButton = e.target.closest('[data-home-page]');

  if (openButton) {
    const targetPage = document.getElementById(openButton.dataset.openPage);
    if (!targetPage) return;
    document.querySelectorAll('main > *').forEach(el => {
      el.style.display = 'none';
    });
    targetPage.style.display = 'block';
    targetPage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  if (homeButton) {
    document.querySelectorAll('main > *').forEach(el => {
      el.style.display = '';
    });
    document.querySelectorAll('#marriagePage, #kundliPage, #rasiPage').forEach(el => {
      el.style.display = 'none';
    });
    document.querySelector('#astrologyServices').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});


// ஆன்மிக தகவல்கள் - தனிப்பக்க Navigation
document.addEventListener('click', function(e) {
  const button = e.target.closest('[data-spiritual-page]');
  if (!button) return;

  const index = Number(button.dataset.spiritualPage);
  const d = window.spiritualCalendarData || {};

  const pages = [
    {
      title: 'இன்றைய பஞ்சாங்கம்',
      content: `
        <h3 class="panchang-detail-title">📅 இன்றைய பஞ்சாங்க விவரங்கள்</h3>
        <div class="panchang-detail-grid">
          ${[
            ['📅','தேதி',d.date || 'தகவல் இல்லை'],
            ['🌙','தமிழ் மாதம்',`${d.tamilMonth || '-'} ${d.tamilDate || ''}`],
            ['🪔','திதி',d.tithiDisplay || d.tithi || '-'],
            ['🌗','பிறை',d.paksha || '-'],
            ['⭐','நட்சத்திரம்',d.nakshatraDisplay || d.nakshatra || '-'],
            ['✨','யோகம்',d.yogaDisplay || d.yoga || '-'],
            ['🔱','கரணம்',d.karanaDisplay || d.karana || '-'],
            ['🌙','சந்திர ராசி',d.moonRasi || '-'],
            ['☀️','சூரிய ராசி',d.sunRasi || '-']
          ].map(([icon,label,value]) => `
            <article class="panchang-detail-card">
              <span class="panchang-detail-icon">${icon}</span>
              <span class="panchang-detail-label">${label}</span>
              <strong class="panchang-detail-value">${value}</strong>
            </article>
          `).join('')}
        </div>`
    },
    {
      title: 'ராகு, குளிகை, எமகண்டம்',
      content: `
        <h3>⏰ இன்றைய நேரங்கள்</h3>
        <p>ராகு காலம்: ${d.times?.['ராகு காலம்'] || '-'}</p>
        <p>குளிகை: ${d.times?.['குளிகை'] || '-'}</p>
        <p>எமகண்டம்: ${d.times?.['எமகண்டம்'] || '-'}</p>
        <p>நல்ல நேரம்: ${d.times?.['நல்ல நேரம்'] || '-'}</p>
        <p>இவை பாரம்பரிய பஞ்சாங்க வழிகாட்டுதல்கள்.</p>`
    },
    {
      title: 'கௌரி பஞ்சாங்கம்',
      content: `
        <h3>🌼 இன்றைய கௌரி நல்ல நேரம்</h3>
        ${(d.gowri || []).map((t, i) => `<p>${i === 0 ? 'காலை' : 'மாலை'}: ${t}</p>`).join('')}
        <p>கௌரி பஞ்சாங்கம் எட்டு பிரிவுகளாகப் பகுக்கப்பட்ட பாரம்பரிய நேர வழிகாட்டி.</p>`
    },
    {
      title: 'கிரக ஓரைகளின் காலம்',
      content: `
        <h3>🪐 இன்றைய 24 கிரக ஓரைகள்</h3>
        <p>சூரிய உதயம்: ${d.times?.['சூரிய உதயம்'] || '-'}</p>
        <p>சூரிய அஸ்தமனம்: ${d.times?.['சூரிய அஸ்தமனம்'] || '-'}</p>
        ${(() => {
          const now = Date.now()
          const current = (d.hora || []).findIndex(h => now >= h.startMs && now < h.endMs)
          const next = current >= 0 ? current + 1 : (d.hora || []).findIndex(h => h.startMs > now)
          const list = d.hora || []
          return `
            <div style="background:#173522;color:#f5d77a;padding:12px;border-radius:12px;margin:12px 0">
              <h3>இப்போதைய ஓரை</h3>
              ${current >= 0 ? `<b>${list[current].planet} ஓரை</b><p>${list[current].start} - ${list[current].end}</p>` : '<p>இன்றைய ஓரை நேரத்திற்கு வெளியே உள்ளது.</p>'}
              <h3>அடுத்த ஓரை</h3>
              ${next >= 0 && list[next] ? `<b>${list[next].planet} ஓரை</b><p>${list[next].start} - ${list[next].end}</p>` : '<p>தகவல் இல்லை</p>'}
            </div>
            <h3>பகல் மற்றும் இரவு ஓரை அட்டவணை</h3>
            <div style="display:grid;grid-template-columns:1fr;gap:10px">
              ${list.map((h,i) => `
                <div style="padding:12px;border:1px solid #d8b65e;border-radius:12px;background:${i === current ? '#d8b65e' : '#174a37'};color:${i === current ? '#173522' : '#fff'}">
                  <div style="font-size:17px;font-weight:bold;margin-bottom:8px">${i+1}. ${h.planet} ஓரை ${i === current ? '— இப்போது' : ''}</div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                    <div><div style="color:${i === current ? '#173522' : '#f5d77a'};font-size:13px">தொடக்கம்</div><div>${h.start}</div></div>
                    <div><div style="color:${i === current ? '#173522' : '#f5d77a'};font-size:13px">முடிவு</div><div>${h.end}</div></div>
                  </div>
                </div>
              `).join('')}
            </div>
            <p style="font-size:12px">குறிப்பு: கிரக ஓரை நேரங்கள் பாரம்பரிய ஜோதிடக் கணக்கீட்டு முறையை அடிப்படையாகக் கொண்டவை.</p>
          `
        })()}`
    },
    {
      title: 'கரி நாட்கள், அஷ்டமி, நவமி மற்றும் தசமி',
      content: `
        <h3>🌙 மாதாந்திர திதி நாட்கள்</h3>
        <p>மாதம் மற்றும் வருடத்தைத் தேர்வு செய்து திதி நாட்களைக் காணலாம்.</p>
        <label for="tithiMonth" style="display:block;margin:12px 0 5px">மாதம் தேர்வு</label>
        <input id="tithiMonth" type="month" style="width:100%;padding:12px;border-radius:8px">
        <button id="tithiSearchButton" style="width:100%;padding:12px;margin-top:12px;background:#d8b65e;color:#173522;border:0;border-radius:8px;font-weight:bold">தேதிகளைக் கணக்கிடு</button>
        <div id="tithiResults" style="margin-top:18px"></div>
        <hr style="border-color:#d8b65e;margin:18px 0">
        <h3>🗓️ கரிநாள்</h3>
        <p>சரிபார்க்கப்பட்ட தமிழ் நாள்காட்டித் தேதிப் பட்டியல் விரைவில் இணைக்கப்படும்.</p>`
    },
    {
      title: 'வாஸ்து நாட்கள்',
      content: `<h3>📅 2026–2027 வாஸ்து நாட்கள்</h3>
        <p>பூமி பூஜை மற்றும் கட்டுமானத் தொடக்கத்திற்கான பாரம்பரிய வாஸ்து நாட்கள்.</p>
        <label style="display:block;margin:12px 0 5px">ஆண்டைத் தேர்வு செய்யவும்</label>
        <select id="vastuYear" style="width:100%;padding:12px;border-radius:8px">
          <option value="2026">2026</option>
          <option value="2027">2027</option>
        </select>
        <div id="vastuDaysResults" style="margin-top:14px"></div>
        <p style="font-size:12px;color:#f5d77a">குறிப்பு: இவை பாரம்பரிய பஞ்சாங்கத் தகவல்கள். ஊர் மற்றும் பஞ்சாங்க மரபுக்கு ஏற்ப நேரத்தை உறுதிப்படுத்தவும்.</p>
        `
    },
    {
      title: 'சுப முகூர்த்தம்',
      content: `
        <h3>💍 திருமண சுப முகூர்த்தம்</h3>
        <p>திருமணத்திற்கான பஞ்சாங்க விவரங்களை ஆண்டு மற்றும் மாத வாரியாகப் பார்க்கலாம்.</p>
        <label style="display:block;margin:14px 0 8px;color:#222;font-size:17px;font-weight:bold">ஆண்டைத் தேர்வு செய்யவும்</label>
        <select id="muhurthamYear" style="width:100%;padding:15px;border:1px solid #bbb;border-radius:28px;background:#fff;color:#222;font-size:19px">
          ${[2027,2028].map(y => `<option value="${y}">${y}</option>`).join('')}
        </select>
        <div id="muhurthamMonths" style="display:flex;overflow-x:auto;gap:8px;margin:18px -18px 14px;padding:10px 14px;background:#e6007e;white-space:nowrap">
          ${['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்'].map((m,i) => `<button type="button" data-muhurtham-month="${i+1}" style="flex:0 0 auto;padding:12px 18px;border:0;border-radius:9px;background:transparent;color:#fff;font-size:16px;font-weight:bold">${m}</button>`).join('')}
        </div>
        <div id="muhurthamResults" style="margin-top:18px"></div>
        <div id="muhurthamDetails" style="margin-top:14px"></div>
        <p style="font-size:12px;color:#f5d77a;margin-top:18px">குறிப்பு: பஞ்சாங்க விவரங்கள் மட்டும் திருமண முகூர்த்தத் தகுதியை உறுதிப்படுத்தாது. முழுமையான திருமண முகூர்த்த விதிகள் சரிபார்க்கப்பட்ட பிறகே இறுதி நேரம் வழங்கப்படும்.</p>`
    },
    {
      title: 'பஞ்ச பட்சி சாஸ்திரம் / கணக்கீடு',
      content: `
        <h3>🐦 அகத்தியர் / போகர் பஞ்ச பட்சி கணிப்பான்</h3>
        <label style="display:block;margin:14px 0 6px">கணக்கிடும் முறை</label>
        <select id="pakshiMethod" style="width:100%;padding:12px;border-radius:8px">
          <option value="agastya">அகத்தியர் முறை</option>
          <option value="bogar">போகர் முறை</option>
        </select>
        <label style="display:block;margin:14px 0 6px">பிறந்த நட்சத்திரம்</label>
        <select id="pakshiNakshatra" style="width:100%;padding:12px;border-radius:8px">
          ${Object.entries(tamilNakshatra).map(([key,value]) => `<option value="${key}">${value}</option>`).join('')}
        </select>
        <label style="display:block;margin:14px 0 6px">பிறந்த பிறை (போகர் முறைக்கு)</label>
        <select id="pakshiBirthPhase" style="width:100%;padding:12px;border-radius:8px">
          <option value="waxing">வளர்பிறை</option>
          <option value="waning">தேய்பிறை</option>
        </select>
        <p>அகத்தியர் முறையில் நட்சத்திரமும், போகர் முறையில் நட்சத்திரம் மற்றும் பிறையும் பயன்படுத்தப்படும்.</p>
        <button id="pakshiCalculate" style="width:100%;padding:14px;margin-top:18px;background:#d8b65e;color:#173522;border:0;border-radius:10px;font-weight:bold">என் பிறப்புப் பட்சியைக் கணக்கிடு</button>
        <div id="pakshiResults" style="margin-top:18px"></div>
        <p style="font-size:12px">குறிப்பு: இது பாரம்பரிய பஞ்ச பட்சி நட்சத்திரப் பிரிப்பு அடிப்படையிலான கணிப்பு. மரபுகளுக்கு ஏற்ப அட்டவணைகள் மாறுபடலாம்.</p>`
    },

    {
      title: 'எண் கணிதம்',
      content: `
        <h3>🔢 எண் கணிதக் கணிப்பான்</h3>
        <p>உங்கள் பிறந்த தேதி மற்றும் பெயரை உள்ளிட்டு எண் கணித விவரங்களை அறியலாம்.</p>

        <label style="display:block;margin:14px 0 6px">பிறந்த தேதி</label>
        <input type="date" id="numBirthDate" style="width:100%;padding:12px;border-radius:8px;border:1px solid #d8b65e">

        <label style="display:block;margin:14px 0 6px">பெயர் (ஆங்கிலத்தில்)</label>
        <input type="text" id="numName" placeholder="Enter your name" style="width:100%;padding:12px;border-radius:8px;border:1px solid #d8b65e">

        <label style="display:block;margin:14px 0 6px">பெயர் எண் கணக்கிடும் முறை</label>
        <select id="numMethod" style="width:100%;padding:12px;border-radius:8px;border:1px solid #d8b65e">
          <option value="chaldean">Chaldean முறை</option>
          <option value="pythagorean">Pythagorean முறை</option>
        </select>

        <button id="numCalculate" style="width:100%;padding:14px;margin-top:18px;background:#d8b65e;color:#173522;border:0;border-radius:10px;font-weight:bold">கணக்கிடுக</button>

        <div id="numResults" style="margin-top:18px"></div>
        <p style="margin-top:16px;font-size:13px">குறிப்பு: எண் கணிதம் பாரம்பரிய நம்பிக்கை சார்ந்த விளக்கம் மட்டுமே; அறிவியல் கணிப்பு அல்ல.</p>`
    },
    {
      title: 'தனிஷ்டா பஞ்சமி (திதி / அடைப்பு)',
      content: `
        <h3>🌙 தனிஷ்டா பஞ்சமி / பஞ்சக காலக் கணிப்பான்</h3>
        <p>தனிஷ்டா (அவிட்டம்) முதல் ரேவதி வரை உள்ள ஐந்து நட்சத்திரங்களின் காலத்தை மாத வாரியாகக் காணலாம்.</p>
        <label style="display:block;margin:14px 0 6px">மாதம் தேர்வு செய்யவும்</label>
        <input type="month" id="panchakaMonth" style="width:100%;padding:12px;border:1px solid #d8b65e;border-radius:8px">
        <button id="panchakaSearch" style="width:100%;padding:14px;margin-top:14px;background:#d8b65e;color:#173522;border:0;border-radius:10px;font-weight:bold">கணக்கிடுக</button>
        <div id="panchakaResults" style="margin-top:18px"></div>
        <p style="font-size:12px;margin-top:14px">குறிப்பு: இது ஐந்து நட்சத்திரங்களின் காலத்தைக் காட்டும் பஞ்சாங்கக் கணிப்பு. குறிப்பிட்ட சடங்கு அல்லது அடைப்பு நாள் முடிவுகளுக்கு உள்ளூர் பஞ்சாங்க மரபைச் சரிபார்க்கவும்.</p>`
    },
    {
      title: 'கதைகள் / கட்டுரைகள்',
      content: `
        <h3>📖 தமிழ் ஆன்மிகக் கதைகள் நூலகம்</h3>
        <p>புராணங்கள், பக்தி வரலாறுகள் மற்றும் கோயில் சிறப்புகளைத் தமிழில் படிக்கலாம்.</p>
        <div style="display:grid;gap:12px;margin-top:16px">
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🔱 சிவபெருமானின் திருவிளையாடல்கள்</summary>
            <p>மதுரையில் சிவபெருமான் நிகழ்த்தியதாகப் போற்றப்படும் திருவிளையாடல்கள் பல புராண மரபுகளில் கூறப்படுகின்றன. புலவர்களுக்கு அருள் செய்தல், பக்தர்களின் துயர் நீக்குதல், மக்களின் அகந்தையை நீக்கி உண்மையை உணர்த்துதல் போன்ற நிகழ்வுகள் இதில் இடம்பெறுகின்றன.</p>
            <p>இந்தக் கதைகள் பக்தி, பணிவு, அன்பு மற்றும் இறைநம்பிக்கையின் முக்கியத்துவத்தை எடுத்துரைக்கின்றன.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🦚 முருகப்பெருமானின் ஆறுபடை வீடுகள்</summary>
            <p>திருப்பரங்குன்றம், திருச்செந்தூர், பழனி, சுவாமிமலை, திருத்தணி, பழமுதிர்ச்சோலை ஆகிய ஆறு தலங்கள் முருகப்பெருமானின் ஆறுபடை வீடுகளாகப் போற்றப்படுகின்றன.</p>
            <p>ஒவ்வொரு தலமும் முருகனின் அருள், ஞானம், வீரியம் மற்றும் பக்தி மரபுடன் தொடர்புடைய தனிச்சிறப்பைக் கொண்டுள்ளது.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🐘 விநாயகர் புராணக் கதை</summary>
            <p>பார்வதி தேவியால் உருவாக்கப்பட்ட பாலகனை சிவபெருமான் யானை முகத்துடன் அருள்புரிந்து விநாயகராக மாற்றியதாகப் புராணங்கள் கூறுகின்றன.</p>
            <p>எந்தச் செயலைத் தொடங்கினாலும் முதலில் விநாயகரை வணங்கும் வழக்கம் தடைகள் நீங்கி நன்மை உண்டாகும் என்ற பக்தி நம்பிக்கையை உணர்த்துகிறது.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🙏 63 நாயன்மார்கள் வரலாறு</summary>
            <p>சிவபெருமானின் மீது ஆழ்ந்த பக்தி கொண்ட 63 சிவனடியார்கள் நாயன்மார்கள் என்று போற்றப்படுகின்றனர். அரசர்கள், உழவர்கள், வணிகர்கள் உள்ளிட்ட பல்வேறு சமூகப் பின்னணியினர் இதில் இடம்பெறுகின்றனர்.</p>
            <p>அவர்களின் பக்தி வரலாறுகள் பெரியபுராணத்தில் தொகுக்கப்பட்டுள்ளன. இறைபக்தி, தொண்டு, அன்பு ஆகியவற்றை இவை எடுத்துரைக்கின்றன.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🏛️ புகழ்பெற்ற கோயில்களின் சிறப்புகள்</summary>
            <p>தமிழகத்தின் பழமையான கோயில்கள் கட்டிடக்கலை, சிற்பங்கள், கல்வெட்டுகள், திருவிழாக்கள் மற்றும் பக்தி மரபுகளுக்குப் புகழ்பெற்றவை.</p>
            <p>மதுரை மீனாட்சி அம்மன் கோயில், தஞ்சைப் பெரிய கோயில், சிதம்பரம் நடராஜர் கோயில் போன்ற தலங்களின் வரலாறு மற்றும் சிறப்புகளை அடுத்த கட்டங்களில் விரிவாகச் சேர்க்கலாம்.</p>
          </details>
        </div>
        <p style="font-size:12px;margin-top:14px">குறிப்பு: இவை புராண மற்றும் பக்தி மரபுகளை அடிப்படையாகக் கொண்ட சுருக்கங்கள்.</p>`
    },
    {
      title: 'ஜோதிடர் பதிவுகள்',
      content: `
        <h3>🔮 ஜோதிட கேள்விகள் & பதில்கள்</h3>
        <p>கீழே உள்ள கேள்விகளைத் தொட்டால் விரிவான ஜோதிட விளக்கங்களைப் படிக்கலாம்.</p>
        <div style="display:grid;gap:12px;margin-top:16px">
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🪐 சனி லக்னத்தில் இருந்தால் என்ன பலன்?</summary>
            <p>பொறுமை, கடின உழைப்பு, பொறுப்புணர்வு மற்றும் அனுபவத்தின் மூலம் முன்னேறும் தன்மை ஏற்படும் என்று பாரம்பரிய ஜோதிடம் கூறுகிறது. சனியின் பலம், பார்வை, ராசி மற்றும் தசையைப் பொறுத்து பலன் மாறும்.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🟡 ஒன்பதாம் வீட்டில் குரு இருந்தால் என்ன பலன்?</summary>
            <p>பாக்கியம், உயர்கல்வி, ஆன்மிக ஈடுபாடு, ஆசிரியர்கள் மற்றும் தந்தை வழி ஆதரவு ஆகியவற்றிற்கு சாதகமாகக் கருதப்படுகிறது. குருவின் நிலை மற்றும் பார்வைகளைப் பொறுத்து பலன் மாறும்.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🔴 ஏழாம் வீட்டில் செவ்வாய் இருந்தால் என்ன பலன்?</summary>
            <p>திருமண வாழ்க்கை, கூட்டுத் தொழில் மற்றும் உறவுகளில் வேகம், துணிவு, கருத்து வேறுபாடு போன்றவற்றுடன் தொடர்புபடுத்தப்படுகிறது. செவ்வாய் தோஷத்தை முழு ஜாதகத்தையும் பார்த்தே முடிவு செய்ய வேண்டும்.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🌙 லக்னத்தில் சந்திரன் இருந்தால் என்ன பலன்?</summary>
            <p>உணர்ச்சிப்பூர்வமான இயல்பு, கற்பனைத் திறன் மற்றும் பிறருடன் பழகும் தன்மை இருக்கலாம். சந்திரனின் வளர்பிறை, தேய்பிறை மற்றும் பலம் முக்கியம்.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">☀️ பத்தாம் வீட்டில் சூரியன் இருந்தால் என்ன பலன்?</summary>
            <p>தலைமைப் பண்பு, அதிகாரம், தொழில் முன்னேற்றம் மற்றும் சமூக அங்கீகாரத்துடன் தொடர்புபடுத்தப்படுகிறது. சூரியனின் பலம் மற்றும் பிற கிரகங்களின் தொடர்பு பலனை மாற்றும்.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">💎 ஏழாம் வீட்டில் சுக்கிரன் இருந்தால் என்ன பலன்?</summary>
            <p>திருமண உறவு, அன்பு, கலை ரசனை மற்றும் வாழ்க்கைத் துணையுடன் இணக்கத்தைக் குறிக்கும் அமைப்பாகக் கருதப்படுகிறது. சுக்கிரனின் நிலை மற்றும் பாதிப்புகளையும் பார்க்க வேண்டும்.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🐉 பத்தாம் வீட்டில் ராகு இருந்தால் என்ன பலன்?</summary>
            <p>புதிய துறைகளில் ஆர்வம், தொழில் லட்சியம், புகழ் மற்றும் வித்தியாசமான பாதையில் முன்னேறும் விருப்பத்துடன் தொடர்புபடுத்தப்படுகிறது. ராகுவின் ராசி அதிபதி மற்றும் தசை முக்கியம்.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">📚 இரண்டாம் வீட்டில் புதன் இருந்தால் என்ன பலன்?</summary>
            <p>பேச்சுத் திறன், கணிதம், வணிக அறிவு, கல்வி மற்றும் பணம் தொடர்பான திறமைகளுக்கு சாதகமாகக் கருதப்படுகிறது. புதனின் பலம் மற்றும் சேர்க்கைகளைக் கவனிக்க வேண்டும்.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🔥 நான்காம் வீட்டில் செவ்வாய் இருந்தால் என்ன பலன்?</summary>
            <p>வீடு, நிலம், வாகனம், தாயார் மற்றும் குடும்ப அமைதியுடன் தொடர்புபடுத்தப்படுகிறது. சொத்து முயற்சிகளும் மன அமைதியும் முழு ஜாதகத்தைப் பொறுத்து அமையும்.</p>
          </details>
          <details style="padding:14px;background:#174a37;color:white;border:1px solid #d8b65e;border-radius:12px">
            <summary style="color:#f5d77a;font-weight:bold;cursor:pointer">🪷 பன்னிரண்டாம் வீட்டில் குரு இருந்தால் என்ன பலன்?</summary>
            <p>ஆன்மிகம், தானம், வெளிநாட்டுத் தொடர்புகள், பயணம் மற்றும் செலவுகளில் நன்மை தரும் வாய்ப்புகளுடன் தொடர்புபடுத்தப்படுகிறது. குருவின் பலம் மற்றும் பார்வைகளைப் பார்க்க வேண்டும்.</p>
          </details>
        </div>
        <p style="font-size:12px;margin-top:14px">குறிப்பு: இவை பொதுவான பாரம்பரிய ஜோதிட விளக்கங்கள் மட்டுமே. லக்னம், ராசி, கிரக பலம், பார்வை, சேர்க்கை மற்றும் தசையைப் பொறுத்து தனிப்பட்ட பலன்கள் மாறுபடும்.</p>`
    }
  ];

  const selected = pages[index];
  if (!selected) return;

  document.getElementById('spiritualDetailPage')?.remove();

  const page = document.createElement('section');
  page.id = 'spiritualDetailPage';
  page.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow-y:auto;background:#fffdf5;color:#173522;padding:20px';

  page.innerHTML = `
    <h2 style="color:#173522">${selected.title}</h2>
    <div style="margin-top:20px;padding:20px;background:#103d2b;color:white;border:1px solid #d8b65e;border-radius:14px;line-height:1.8">
      <div style="font-size:38px;text-align:center">🪔</div>
      ${selected.content}
    </div>
    <button id="spiritualHomeButton" style="width:100%;padding:14px;margin-top:20px;background:#d8b65e;color:#173522;border:0;border-radius:10px;font-weight:bold">
      ← முகப்புக்குத் திரும்பு
    </button>
  `;

  document.body.appendChild(page);

  if (index === 7) {
    const starSelect = page.querySelector('#pakshiNakshatra');
    const methodSelect = page.querySelector('#pakshiMethod');
    const phaseSelect = page.querySelector('#pakshiBirthPhase');
    const calculateButton = page.querySelector('#pakshiCalculate');
    const results = page.querySelector('#pakshiResults');

    const stars = Object.keys(tamilNakshatra);
    const birdGroups = [
      'வல்லூறு', 'வல்லூறு', 'வல்லூறு', 'வல்லூறு', 'வல்லூறு',
      'ஆந்தை', 'ஆந்தை', 'ஆந்தை', 'ஆந்தை', 'ஆந்தை', 'ஆந்தை',
      'காகம்', 'காகம்', 'காகம்', 'காகம்', 'காகம்',
      'கோழி', 'கோழி', 'கோழி', 'கோழி', 'கோழி',
      'மயில்', 'மயில்', 'மயில்', 'மயில்', 'மயில்', 'மயில்'
    ];

    const reverseBirdGroups = [
      'மயில்', 'மயில்', 'மயில்', 'மயில்', 'மயில்',
      'கோழி', 'கோழி', 'கோழி', 'கோழி', 'கோழி', 'கோழி',
      'காகம்', 'காகம்', 'காகம்', 'காகம்', 'காகம்',
      'ஆந்தை', 'ஆந்தை', 'ஆந்தை', 'ஆந்தை', 'ஆந்தை',
      'வல்லூறு', 'வல்லூறு', 'வல்லூறு', 'வல்லூறு', 'வல்லூறு', 'வல்லூறு'
    ];

    calculateButton.addEventListener('click', () => {
      const starIndex = stars.indexOf(starSelect.value);
      if (starIndex < 0) {
        results.innerHTML = '<p>நட்சத்திரத்தைத் தேர்வு செய்யுங்கள்.</p>';
        return;
      }

      const method = methodSelect.value;
      const phase = phaseSelect.value;
      const bird = method === 'agastya'
        ? birdGroups[starIndex]
        : (phase === 'waning' ? reverseBirdGroups : birdGroups)[starIndex];

      const methodName = method === 'agastya' ? 'அகத்தியர் முறை' : 'போகர் முறை';
      const phaseName = phase === 'waning' ? 'தேய்பிறை' : 'வளர்பிறை';

      results.innerHTML = `
        <h3 style="color:#f5d77a">🐦 உங்கள் பிறப்புப் பட்சி</h3>
        <p style="font-size:24px;font-weight:900;color:#ffe19a">${bird}</p>
        <p>கணக்கிடும் முறை: ${methodName}</p>
        <p>பிறந்த நட்சத்திரம்: ${tamilNakshatra[starSelect.value]}</p>
        ${method === 'bogar' ? `<p>பிறந்த பிறை: ${phaseName}</p>` : ''}
        <p style="font-size:12px">பாரம்பரிய நூல் மரபுகளின் அடிப்படையிலான வழிகாட்டுக் கணிப்பு. மரபுகளுக்கு ஏற்ப வேறுபாடுகள் இருக்கலாம்.</p>
      `;
    });
  }

  if (index === 4) {
    const monthInput = page.querySelector('#tithiMonth');
    const searchButton = page.querySelector('#tithiSearchButton');
    const results = page.querySelector('#tithiResults');

    const now = new Date();
    monthInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    searchButton.addEventListener('click', () => {
      const [year, month] = monthInput.value.split('-').map(Number);
      if (!year || !month || !d.latitude || !d.longitude) {
        results.innerHTML = '<p>இடம் அல்லது மாதத் தகவல் கிடைக்கவில்லை.</p>';
        return;
      }

      const observer = new Observer(d.latitude, d.longitude, 6);
      const targets = {
        7: 'வளர்பிறை அஷ்டமி',
        22: 'தேய்பிறை அஷ்டமி',
        8: 'வளர்பிறை நவமி',
        23: 'தேய்பிறை நவமி',
        9: 'வளர்பிறை தசமி',
        24: 'தேய்பிறை தசமி'
      };

      const found = new Map();
      const daysInMonth = new Date(year, month, 0).getDate();

      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month - 1, day, 12, 0, 0);
        const p = getPanchangam(date, observer, { timezoneOffset: 330 });

        for (const t of p.tithis || []) {
          if (targets[t.index]) {
            const start = new Date(t.startTime);
            const end = new Date(t.endTime);
            const key = `${t.index}-${start.getTime()}`;

            if (!found.has(key)) {
              found.set(key, {
                name: targets[t.index],
                start,
                end
              });
            }
          }
        }
      }

      const list = [...found.values()].sort((a, b) => a.start - b.start);

      const dateTime = date => date.toLocaleString('ta-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });

      results.innerHTML = `
        <h3>📅 ${monthInput.value} திதி விவரங்கள்</h3>
        ${list.length ? `
          <div style="display:grid;grid-template-columns:1fr;gap:12px">
            ${list.map(t => `
              <div style="padding:14px;border:1px solid #d8b65e;border-radius:12px;background:#174a37;min-width:0">
                <div style="color:#f5d77a;font-size:18px;font-weight:bold;margin-bottom:10px">${t.name}</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                  <div>
                    <div style="color:#d8b65e;font-size:13px">தொடக்கம்</div>
                    <div style="font-size:15px;overflow-wrap:anywhere">${dateTime(t.start)}</div>
                  </div>
                  <div>
                    <div style="color:#d8b65e;font-size:13px">முடிவு</div>
                    <div style="font-size:15px;overflow-wrap:anywhere">${dateTime(t.end)}</div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : '<p>இந்த மாதத்தில் தேவையான திதிகள் கிடைக்கவில்லை.</p>'}
        <p style="font-size:12px">குறிப்பு: திதி நேரங்கள் உள்ளூர் நேரப்படி காட்டப்படும்.</p>
      `;
    });
  }



  if (index === 6) {
    const yearSelect = page.querySelector('#muhurthamYear');
    const monthButtons = page.querySelectorAll('[data-muhurtham-month]');
    const results = page.querySelector('#muhurthamResults');
    const details = page.querySelector('#muhurthamDetails');

    const monthNames = ['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்'];

    const calendarDates = {
      1: [[20,'வளர்பிறை'],[28,'வளர்பிறை']],
      2: [[8,'தேய்பிறை'],[10,'தேய்பிறை'],[11,'தேய்பிறை'],[12,'தேய்பிறை'],[18,'தேய்பிறை'],[25,'வளர்பிறை'],[26,'வளர்பிறை']],
      3: [[4,'தேய்பிறை'],[10,'தேய்பிறை'],[11,'தேய்பிறை'],[12,'தேய்பிறை'],[15,'தேய்பிறை'],[17,'வளர்பிறை'],[18,'வளர்பிறை'],[24,'வளர்பிறை'],[25,'வளர்பிறை']],
      4: [[1,'தேய்பிறை'],[4,'தேய்பிறை'],[8,'தேய்பிறை'],[11,'வளர்பிறை'],[12,'வளர்பிறை'],[18,'வளர்பிறை'],[23,'வளர்பிறை'],[25,'வளர்பிறை'],[26,'வளர்பிறை']],
      5: [[3,'தேய்பிறை'],[9,'தேய்பிறை'],[12,'தேய்பிறை'],[16,'வளர்பிறை'],[17,'வளர்பிறை'],[23,'வளர்பிறை'],[26,'வளர்பிறை'],[27,'வளர்பிறை'],[28,'வளர்பிறை']],
      6: [[7,'தேய்பிறை'],[10,'தேய்பிறை'],[13,'வளர்பிறை'],[14,'வளர்பிறை'],[23,'வளர்பிறை'],[24,'வளர்பிறை'],[25,'வளர்பிறை']],
      7: [[5,'தேய்பிறை'],[7,'தேய்பிறை'],[9,'தேய்பிறை'],[14,'தேய்பிறை'],[16,'தேய்பிறை']],
      8: [[20,'வளர்பிறை'],[22,'தேய்பிறை'],[23,'தேய்பிறை'],[27,'தேய்பிறை'],[29,'தேய்பிறை']],
      9: [[3,'தேய்பிறை'],[5,'வளர்பிறை'],[12,'வளர்பிறை'],[13,'வளர்பிறை']],
      10: [[20,'தேய்பிறை'],[22,'தேய்பிறை'],[27,'தேய்பிறை']],
      11: [[1,'தேய்பிறை'],[5,'வளர்பிறை'],[8,'வளர்பிறை'],[10,'வளர்பிறை'],[11,'வளர்பிறை'],[12,'வளர்பிறை'],[15,'தேய்பிறை'],[18,'தேய்பிறை'],[25,'தேய்பிறை']],
      12: [[2,'தேய்பிறை'],[5,'தேய்பிறை'],[8,'வளர்பிறை'],[9,'வளர்பிறை'],[10,'வளர்பிறை']]
    };

    const calendarDates2028 = {
      1: [[2], [9], [10], [13], [24], [28]],
      2: [[6], [9], [13], [14], [16], [20], [23]],
      3: [[8], [12], [13], [16], [22], [23]],
      4: [[6], [13]],
      5: [[1], [5], [7], [10], [12], [14], [15], [19], [26], [28], [29]],
      6: [[2], [4], [11], [12], [14], [21], [25]],
      7: [[2], [9], [10], [13], [14]],
      8: [[24], [31]],
      9: [[6], [7], [11], [14]],
      10: [[19], [27], [30]],
      11: [[5], [8], [9], [13], [15], [19], [22], [23], [27]],
      12: [[6], [11], [13], [14]]
    };

    monthButtons.forEach(button => {
      button.addEventListener('click', () => {
        const month = Number(button.dataset.muhurthamMonth);
        const year = Number(yearSelect.value);
        details.innerHTML = '';

        if (year !== 2027 && year !== 2028) {
          results.innerHTML = '<p style="padding:16px;background:#fff;color:#333;border-radius:12px">இந்த ஆண்டிற்கான சரிபார்க்கப்பட்ட முகூர்த்தப் பட்டியல் இன்னும் சேர்க்கப்படவில்லை.</p>';
          return;
        }

        const monthDates = year === 2027 ? calendarDates[month] : calendarDates2028[month];
        const entries = (monthDates || []).map(([day]) => ({
          date: new Date(year, month - 1, day, 12),
        }));

        results.innerHTML = `
          <h3 style="color:#f5d77a">${monthNames[month - 1]} ${year} – திருமண முகூர்த்த நாட்கள் (${entries.length})</h3>
          <div style="display:grid;grid-template-columns:1fr;gap:12px">
            ${entries.map((item, i) => `
              <button type="button" data-muhurtham-date="${i}" style="width:100%;text-align:left;padding:18px;border:1px solid #ddd;border-radius:17px;background:#fff;color:#111;box-shadow:0 2px 5px #0002">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <strong style="color:#e77b28;font-size:20px">💍 திருமண முகூர்த்த நாள்</strong>
                  <span style="font-size:27px;color:#111">›</span>
                </div>
                <div style="font-size:18px;font-weight:bold;margin-top:12px">${item.date.toLocaleDateString('ta-IN', {day:'2-digit',month:'long',year:'numeric',weekday:'long'})}</div>
              </button>
            `).join('')}
          </div>
          <p style="font-size:12px;margin-top:12px;color:#f5d77a">ஆதாரம்: ${year === 2027 ? 'Tamil Daily Calendar 2027' : 'Vaani Panchangam 2027–28 (வாக்கிய முறை)'}. இறுதி முகூர்த்த நேரத்தை ஜோதிடரிடம் உறுதிப்படுத்தவும்.</p>
        `;

        results.querySelectorAll('[data-muhurtham-date]').forEach(dateButton => {
          dateButton.addEventListener('click', () => {
            const item = entries[Number(dateButton.dataset.muhurthamDate)];
            const existing = dateButton.nextElementSibling;
        if (existing && existing.classList.contains('muhurtham-inline-details')) {
          existing.remove();
          return;
        }

        results.querySelectorAll('.muhurtham-inline-details').forEach(el => el.remove());

        const inlineDetails = document.createElement('div');
        inlineDetails.className = 'muhurtham-inline-details';
        inlineDetails.style.cssText = 'padding:16px;margin-top:-4px;background:#fff8e6;border:1px solid #d8b65e;border-radius:0 0 16px 16px;color:#174a37;line-height:1.9;font-size:16px';

        const locationData = window.spiritualCalendarData;
        const observer = new Observer(locationData.latitude, locationData.longitude, 6);
        const dayPanchangam = getPanchangam(item.date, observer, { timezoneOffset: 330 });
        const sunriseMs = new Date(dayPanchangam.sunrise).getTime();
        const sunriseItem = items => (items || []).find(x =>
          x.startTime.getTime() <= sunriseMs && sunriseMs < x.endTime.getTime()
        ) || (items || [])[0];

        const tithi = sunriseItem(dayPanchangam.tithis);
        const nakshatra = sunriseItem(dayPanchangam.nakshatras);
        const tamilSolarMasa = ['சித்திரை','வைகாசி','ஆனி','ஆடி','ஆவணி','புரட்டாசி','ஐப்பசி','கார்த்திகை','மார்கழி','தை','மாசி','பங்குனி'];
        const searchStart = new Date(item.date);
        searchStart.setDate(searchStart.getDate() - 40);
        const searchEnd = new Date(item.date);
        searchEnd.setDate(searchEnd.getDate() + 1);
        const sankrantis = findSankrantisInRange(searchStart, searchEnd);
        const currentSankranti = sankrantis.filter(x => x.rashi === dayPanchangam.sunRashi.index).at(-1);
        let tamilDateText = 'கணக்கிட முடியவில்லை';
        let tamilMonthText = tamilSolarMasa[dayPanchangam.sunRashi.index] || '-';

        if (currentSankranti) {
          const ingressLocal = new Date(currentSankranti.exactTime.getTime() + 330 * 60000);
          const localDateKey = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
          const tamilDateNumber = Math.floor((localDateKey(item.date) -
            Date.UTC(ingressLocal.getUTCFullYear(), ingressLocal.getUTCMonth(), ingressLocal.getUTCDate())) / 86400000) + 1;
          tamilDateText = `${tamilDateNumber} ஆம் தேதி`;
        }

        const weekday = item.date.toLocaleDateString('ta-IN', { weekday: 'long' });
        const paksha = dayPanchangam.paksha === 'Shukla' ? 'வளர்பிறை' : 'தேய்பிறை';
        const tithiText = tithi ? (getTamilTithi(tithi)) : 'தகவல் இல்லை';
        const nakshatraText = nakshatra ? (tamilNakshatra[nakshatra.name] || nakshatra.name) : 'தகவல் இல்லை';

        inlineDetails.innerHTML = `
          <h3 style="color:#d90070;margin:0 0 12px">💍 ${item.date.toLocaleDateString('ta-IN', {dateStyle:'full'})}</h3>
          <p><strong>தமிழ் மாதம்:</strong> ${tamilMonthText} – ${tamilDateText}</p>
          <p><strong>கிழமை:</strong> ${weekday}</p>
          <p><strong>பிறை:</strong> ${paksha}</p>
          <p><strong>திதி:</strong> ${tithiText}</p>
          <p><strong>நட்சத்திரம்:</strong> ${nakshatraText}</p>
          
          <p><strong>லக்னம்:</strong> ஜோதிடர் மூலம் உறுதிப்படுத்த வேண்டும்</p>
          <div style="margin-top:14px;padding:12px;background:#174a37;color:#fff;border-radius:12px;text-align:center;font-size:14px">
            திதி மற்றும் நட்சத்திரம் தேர்ந்தெடுத்த இடத்தின் பஞ்சாங்கக் கணக்கீட்டின் அடிப்படையில் காட்டப்படுகின்றன.
          </div>
        `;
        dateButton.insertAdjacentElement('afterend', inlineDetails);
          });
        });
      });
    });
  }

  if (index === 5) {
    const yearSelect = page.querySelector('#vastuYear');
    const daysResults = page.querySelector('#vastuDaysResults');

    const vastuDays = {
      2026: [
        ['26 ஜனவரி', 'தை 12', 'திங்கள்', '10:41 – 11:17'],
        ['6 மார்ச்', 'மாசி 22', 'வெள்ளி', '10:32 – 11:08'],
        ['23 ஏப்ரல்', 'சித்திரை 10', 'வியாழன்', '08:54 – 09:30'],
        ['4 ஜூன்', 'வைகாசி 21', 'வியாழன்', '09:58 – 10:34'],
        ['27 ஜூலை', 'ஆடி 11', 'திங்கள்', '07:44 – 08:20'],
        ['23 ஆகஸ்ட்', 'ஆவணி 6', 'ஞாயிறு', '07:23 – 07:59'],
        ['28 அக்டோபர்', 'ஐப்பசி 11', 'புதன்', '07:44 – 08:20'],
        ['24 நவம்பர்', 'கார்த்திகை 8', 'செவ்வாய்', '11:29 – 12:05']
      ],
      2027: [
        ['26 ஜனவரி', 'தை 12', 'செவ்வாய்', '10:41 – 11:17'],
        ['6 மார்ச்', 'மாசி 22', 'சனி', '10:32 – 11:08'],
        ['23 ஏப்ரல்', 'சித்திரை 10', 'வெள்ளி', '08:54 – 09:30'],
        ['4 ஜூன்', 'வைகாசி 21', 'வெள்ளி', '09:58 – 10:34'],
        ['27 ஜூலை', 'ஆடி 11', 'செவ்வாய்', '07:44 – 08:20'],
        ['23 ஆகஸ்ட்', 'ஆவணி 6', 'திங்கள்', '07:23 – 07:59'],
        ['28 அக்டோபர்', 'ஐப்பசி 11', 'வியாழன்', '07:44 – 08:20'],
        ['24 நவம்பர்', 'கார்த்திகை 8', 'புதன்', '11:29 – 12:05']
      ]
    };

    const renderVastuDays = () => {
      const days = vastuDays[yearSelect.value] || [];
      daysResults.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr;gap:10px">
          ${days.map((day, i) => `
            <div style="padding:13px;border:1px solid #d8b65e;border-radius:12px;background:#174a37;color:white;line-height:1.8">
              <div style="font-weight:bold;color:#f5d77a;font-size:17px">${i + 1}. ${day[0]} ${yearSelect.value}</div>
              <div>தமிழ் தேதி: ${day[1]}</div>
              <div>கிழமை: ${day[2]}</div>
              <div style="font-weight:bold;color:#f5d77a">வாஸ்து நேரம்: ${day[3]}</div>
            </div>
          `).join('')}
        </div>
      `;
    };

    yearSelect.addEventListener('change', renderVastuDays);
    renderVastuDays();
  }


  if (index === 8) {
    const birthInput = page.querySelector('#numBirthDate');
    const nameInput = page.querySelector('#numName');
    const methodInput = page.querySelector('#numMethod');
    const calculateButton = page.querySelector('#numCalculate');
    const results = page.querySelector('#numResults');

    const reduceNumber = (n, keepMaster = true) => {
      while (n > 9) {
        if (keepMaster && [11, 22, 33].includes(n)) return n;
        n = String(n).split('').reduce((sum, digit) => sum + Number(digit), 0);
      }
      return n;
    };

    const meanings = {
      1: 'தலைமை, தன்னம்பிக்கை, சுயமுயற்சி',
      2: 'ஒத்துழைப்பு, பொறுமை, உணர்வுப்பூர்வம்',
      3: 'படைப்பாற்றல், பேச்சுத்திறன், மகிழ்ச்சி',
      4: 'ஒழுக்கம், திட்டமிடல், உழைப்பு',
      5: 'மாற்றம், பயணம், தொடர்புத்திறன்',
      6: 'குடும்பம், அன்பு, பொறுப்பு',
      7: 'ஆராய்ச்சி, ஆன்மிகம், சிந்தனை',
      8: 'நிர்வாகம், இலக்கு, முயற்சி',
      9: 'கருணை, சேவை, தைரியம்',
      11: 'உள்ளுணர்வு, ஊக்கம், ஆன்மிகச் சிந்தனை',
      22: 'பெரிய திட்டங்கள், கட்டமைப்பு, செயல்திறன்',
      33: 'அன்பு, வழிகாட்டுதல், சேவை'
    };

    const tables = {
      chaldean: {
        A:1,I:1,J:1,Q:1,Y:1,
        B:2,K:2,R:2,
        C:3,G:3,L:3,S:3,
        D:4,M:4,T:4,
        E:5,H:5,N:5,X:5,
        U:6,V:6,W:6,
        O:7,Z:7,
        F:8,P:8
      },
      pythagorean: {
        A:1,J:1,S:1,
        B:2,K:2,T:2,
        C:3,L:3,U:3,
        D:4,M:4,V:4,
        E:5,N:5,W:5,
        F:6,O:6,X:6,
        G:7,P:7,Y:7,
        H:8,Q:8,Z:8,
        I:9,R:9
      }
    };

    calculateButton.addEventListener('click', () => {
      const birth = birthInput.value;
      const name = nameInput.value.trim().toUpperCase();
      const method = methodInput.value;

      if (!birth) {
        results.innerHTML = '<p>தயவுசெய்து பிறந்த தேதியைத் தேர்வு செய்யவும்.</p>';
        return;
      }

      const date = new Date(birth + 'T12:00:00');
      if (Number.isNaN(date.getTime()) || date > new Date()) {
        results.innerHTML = '<p>சரியான பிறந்த தேதியை உள்ளிடவும்.</p>';
        return;
      }

      if (!name || !/^[A-Z ]+$/.test(name)) {
        results.innerHTML = '<p>பெயரை ஆங்கில எழுத்துக்களில் மட்டும் உள்ளிடவும்.</p>';
        return;
      }

      const birthNumber = reduceNumber(date.getDate(), false);
      const destinySum = birth.replace(/-/g, '').split('').reduce(
        (sum, digit) => sum + Number(digit), 0
      );
      const destinyNumber = reduceNumber(destinySum);

      const letterTable = tables[method];
      const letters = name.replace(/[^A-Z]/g, '').split('');
      const nameTotal = letters.reduce((sum, letter) => sum + (letterTable[letter] || 0), 0);
      const nameNumber = reduceNumber(nameTotal);

      const methodName = method === 'chaldean' ? 'Chaldean' : 'Pythagorean';
      const luckyNumbers = [...new Set([birthNumber, destinyNumber, nameNumber])];

      const card = (title, number, description) => `
        <div style="padding:14px;margin:10px 0;border:1px solid #d8b65e;border-radius:12px;background:#174a37;color:white">
          <div style="color:#f5d77a;font-weight:bold">${title}</div>
          <div style="font-size:30px;font-weight:bold">${number}</div>
          <div>${description}</div>
        </div>`;

      results.innerHTML = `
        <h3 style="color:#f5d77a">✨ உங்கள் எண் கணித முடிவுகள்</h3>
        ${card('பிறந்த எண்', birthNumber, meanings[birthNumber])}
        ${card('விதி எண்', destinyNumber, meanings[destinyNumber])}
        ${card('பெயர் எண் — ' + methodName, nameNumber, meanings[nameNumber])}
        <div style="padding:14px;margin-top:12px;border:1px solid #d8b65e;border-radius:12px">
          <h3 style="color:#f5d77a">🍀 உங்கள் எண்கள்</h3>
          <p style="font-size:22px;font-weight:bold">${luckyNumbers.join(' • ')}</p>
          <p>பெயர் எண் மொத்தம்: ${nameTotal}</p>
        </div>
        <p style="font-size:12px;margin-top:12px">இவை பாரம்பரிய எண் கணித முறைகளின் அடிப்படையிலான நம்பிக்கை சார்ந்த விளக்கங்கள் மட்டுமே.</p>
      `;
    });
  }


  if (index === 9) {
    const monthInput = page.querySelector('#panchakaMonth');
    const searchButton = page.querySelector('#panchakaSearch');
    const results = page.querySelector('#panchakaResults');

    const now = new Date();
    monthInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    searchButton.addEventListener('click', () => {
      const [year, month] = monthInput.value.split('-').map(Number);

      if (!year || !month || !Number.isFinite(d.latitude) || !Number.isFinite(d.longitude)) {
        results.innerHTML = '<p>சரியான மாதம் அல்லது இட விவரம் கிடைக்கவில்லை.</p>';
        return;
      }

      const observer = new Observer(d.latitude, d.longitude, 6);
      const targetNames = [
        'Dhanishta',
        'Shatabhisha',
        'PurvaBhadrapada',
        'UttaraBhadrapada',
        'Revati'
      ];

      const found = new Map();
      const daysInMonth = new Date(year, month, 0).getDate();

      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month - 1, day, 12, 0, 0);
        const panchangam = getPanchangam(date, observer, { timezoneOffset: 330 });

        for (const item of panchangam.nakshatras || []) {
          if (!targetNames.includes(item.name)) continue;

          const start = new Date(item.startTime);
          const end = new Date(item.endTime);
          const key = `${item.name}-${start.getTime()}`;

          if (!found.has(key)) {
            found.set(key, { name: item.name, start, end });
          }
        }
      }

      const entries = [...found.values()].sort((a, b) => a.start - b.start);

      const formatDateTime = date => date.toLocaleString('ta-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata'
      });

      if (!entries.length) {
        results.innerHTML = '<p>இந்த மாதத்திற்கான நட்சத்திரத் தகவல் கிடைக்கவில்லை.</p>';
        return;
      }

      results.innerHTML = `
        <h3 style="color:#f5d77a">🌙 ${year} - ${String(month).padStart(2, '0')} மாத நட்சத்திரக் காலங்கள்</h3>
        ${entries.map(item => `
          <div style="padding:14px;margin:10px 0;border:1px solid #d8b65e;border-radius:12px;background:#174a37;color:white;line-height:1.8">
            <h3 style="color:#f5d77a">${tamilNakshatra[item.name] || item.name}</h3>
            <p>தொடக்கம்: ${formatDateTime(item.start)}</p>
            <p>முடிவு: ${formatDateTime(item.end)}</p>
          </div>
        `).join('')}
        <p style="font-size:12px">குறிப்பு: பஞ்சாங்கக் கணக்கீட்டின் அடிப்படையிலான நட்சத்திர நேரங்கள். உள்ளூர் மரபு மற்றும் சடங்கு முடிவுகளுக்கு பஞ்சாங்கத்தைச் சரிபார்க்கவும்.</p>
      `;
    });
  }

  page.querySelector('#spiritualHomeButton').addEventListener('click', () => page.remove());
});
