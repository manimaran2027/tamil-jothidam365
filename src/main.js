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
  'Purva Phalguni':'பூரம்',
  'Uttara Phalguni':'உத்திரம்',
  'Purva Ashadha':'பூராடம்',
  'Uttara Ashadha':'உத்திராடம்',
  'Purva Bhadrapada':'பூரட்டாதி',
  'Uttara Bhadrapada':'உத்திரட்டாதி',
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
import { AdMob, AdmobConsentStatus, BannerAdSize, BannerAdPosition, BannerAdPluginEvents } from '@capacitor-community/admob'
import { nakshatraOrder, rasiNames, calculateMarriagePorutham } from './marriageMatching.js'
import { dailyTimes2027, weeklyTimePatterns2027 } from './dailyTimes2027.js'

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

    console.log('PANCHANGAM TIME CHECK:', {
      date: selectedDate,
      sunrise: p.sunrise,
      sunset: p.sunset,
      rahuStart: p.rahuKalamStart,
      rahuEnd: p.rahuKalamEnd,
      yamaganda: p.yamagandaKalam,
      gulika: p.gulikaKalam
    })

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
      return `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    }).join(' - ')
    times['நல்ல நேரம்'] =
      `காலை ${normalTime(todayGoodTime[0])} | மாலை ${(todayGoodTime[1] ? normalTime(todayGoodTime[1]) : '----')}`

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
      return slots.map(([a, b]) => {
        const startDate = new Date(sunriseMs + a * segment)
        const endDate = new Date(sunriseMs + b * segment)
        const fmt = d => d.toLocaleTimeString('en-IN', {hour:'2-digit', minute:'2-digit', hour12:true, timeZone:'Asia/Kolkata'}).toUpperCase()
        const start = fmt(startDate)
        const end = fmt(endDate)
        const startPeriod = start.slice(-2)
        const endPeriod = end.slice(-2)
        return startPeriod === endPeriod
          ? `${start.slice(0,-3).trim()} - ${end}`
          : `${start} - ${end}`
      })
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

    const localDateKey = d =>
      Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())

    const monthStarts = sankrantis.map(s => {
      const ingressLocal = new Date(
        s.exactTime.getTime() + 330 * 60000
      )

      const ingressDayDate = new Date(
        ingressLocal.getUTCFullYear(),
        ingressLocal.getUTCMonth(),
        ingressLocal.getUTCDate(),
        12
      )

      const ingressDayPanchangam = getPanchangam(
        ingressDayDate,
        new Observer(lat, lon, 6),
        { timezoneOffset: 330 }
      )

      const ingressSunset = new Date(ingressDayPanchangam.sunset)

      let startKey = Date.UTC(
        ingressLocal.getUTCFullYear(),
        ingressLocal.getUTCMonth(),
        ingressLocal.getUTCDate()
      )

      if (s.exactTime > ingressSunset) {
        startKey += 86400000
      }

      return { rashi: s.rashi, startKey }
    })

    const selectedKey = localDateKey(selectedDate)

    const currentSankranti = monthStarts
      .filter(s => s.startKey <= selectedKey)
      .sort((a, b) => a.startKey - b.startKey)
      .at(-1)

    if (!currentSankranti) {
      throw new Error('தமிழ் மாதத் தொடக்கத் தகவல் கிடைக்கவில்லை')
    }

    const tamilDateNumber = Math.floor(
      (selectedKey - currentSankranti.startKey) / 86400000
    ) + 1

    const tamilMonthName = tamilSolarMasa[currentSankranti.rashi]


const selectedYear = selectedDate.getFullYear()
const weekdayIndex = new Date(`${dateValue}T12:00:00`).getDay()
const dailyOverride = selectedYear === 2027
  ? weeklyTimePatterns2027[weekdayIndex]
  : dailyTimes2027[dateValue]

if (dailyOverride) {
  const displayRange = range =>
    range.split('-').map(t => t.trim()).join(' - ')

  const displayPeriodRange = range => range.split('-').map(t => {
    const [h, m] = t.trim().split(':').map(Number)
    const period = h < 12 ? 'AM' : 'PM'
    const hour = h % 12 || 12
    return `${String(hour).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`
  }).join(' - ')

  if (dailyOverride.rahuKalam) {
    times['ராகு காலம்'] = displayPeriodRange(dailyOverride.rahuKalam.join('-'))
  }

  if (dailyOverride.yamagandam) {
    times['எமகண்டம்'] = displayPeriodRange(dailyOverride.yamagandam.join('-'))
  }

  if (dailyOverride.kuligai) {
    times['குளிகை'] = displayPeriodRange(dailyOverride.kuligai.join('-'))
  }

  if (dailyOverride.nallaNeram?.length === 2) {
    const morning = dailyOverride.nallaNeram[0]
    const evening = dailyOverride.nallaNeram[1]

    todayGoodTime[0] = morning.replace('-', ' - ')
    todayGoodTime[1] = evening ? evening.replace('-', ' - ') : ''

    times['நல்ல நேரம்'] = evening
      ? `காலை ${displayRange(morning)} | மாலை ${displayRange(evening)}`
      : `காலை ${displayRange(morning)}`
  }

  if (dailyOverride.gowriNallaNeram?.length === 2) {
    gowriGoodTimes.splice(
      0, 2,
      ...dailyOverride.gowriNallaNeram.map(displayRange)
    )
  }
}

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
      <header class="home-header">
<div class="brand"><span class="brand-lamp"><img src="/assets/spiritual-icons/natchathira-diya-logo.png" alt="தீப லோகோ"></span><span class="brand-name">நட்சத்திரா காலண்டர்</span></div>
<nav class="home-header-actions">
<button type="button" aria-label="தேடல்">⌕</button>
<button type="button" aria-label="நினைவூட்டல்">◷</button>
<button type="button" aria-label="அறிவிப்புகள்">♧</button>
<button type="button" aria-label="சுயவிவரம்">♙</button>
</nav>
</header>
      <main>
        <section class="hero" data-open-page="dailyPanchangPage">
          <h1 id="today" style="cursor:pointer"></h1>
          <div id="todayTamilDate" style="display:block!important;visibility:visible!important;opacity:1!important;color:#fff2bd;font-size:21px;font-weight:800;margin-top:12px;text-align:center;text-shadow:0 2px 5px #173522"></div>
          <p>📍 ${place}</p>
          <button id="gpsButton">📍 இருப்பிடத்தைப் புதுப்பிக்க</button>

        </section>
        




<section id="monthlyCalendarOption" style="margin:22px auto;text-align:center">
<button id="monthlyCalendarToggle" style="padding:15px 28px;background:linear-gradient(135deg,#174d35,#071f16);border:1px solid #e5c66b;border-radius:18px;color:#ffe28a;font-size:16px;font-weight:bold;box-shadow:0 6px 18px #123b2b55">📅 மாத காலண்டர்</button>
</section>
<section id="monthlyCalendarPage" style="display:none;margin:12px 0;padding:17px;background:linear-gradient(155deg,#123e2b,#061b13);border:1px solid #d8b65e;border-radius:24px;color:#fff;box-shadow:0 12px 30px #071b1280">
  <div style="text-align:center;margin:-17px -17px 14px;padding:19px 10px;background:linear-gradient(135deg,#1764a0,#07365f);border-radius:23px 23px 0 0">
    <div style="font-size:11px;letter-spacing:2px;color:#d9efff">✦ NAKSHATRA CALENDAR ✦</div>
    <h2 style="margin:6px 0;color:#fff;font-size:23px">தமிழ் மாத காலண்டர்</h2>
    <div id="monthTamilHeading" style="font-size:15px;color:#ffe8a5;font-weight:bold"></div>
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



<section id="spiritualServices" class="main-services">

<div class="main-service-grid">
<button data-spiritual-page="0"><span><img src="/assets/spiritual-icons/today-calendar-rectangle.png" alt=""></span><b>நாள் காட்டி</b></button>
<button id="homeMonthButton" onclick="document.getElementById('monthlyCalendarToggle').click()"><span><img src="/assets/spiritual-icons/monthly-calendar-rectangle.png" alt=""></span><b>மாத காலண்டர்</b></button>
<button data-open-page="rasiPage"><span><img src="/assets/spiritual-icons/rasi-palangal-rectangle.png" alt=""></span><b>ராசி பலன்கள்</b></button>
<button data-spiritual-page="4"><span><img src="/assets/spiritual-icons/mukkiya-dhinangal-rectangle.png" alt=""></span><b>முக்கிய தினங்கள்</b></button>
<button data-open-page="marriagePage"><span><img src="/assets/spiritual-icons/marriage-matching-rectangle.png" alt=""></span><b>திருமணப் பொருத்தம்</b></button>

<button data-open-page="kundliPage"><span><img src="/assets/spiritual-icons/jathagam-rectangle.png" alt=""></span><b>ஜாதகம் கணிக்க</b></button>
<button data-open-page="vastuDaysPage"><span><img src="/assets/spiritual-icons/vastu-rectangle.png" alt=""></span><b>வாஸ்து பூமி</b></button>
<button data-spiritual-page="12"><span><img src="/assets/spiritual-icons/numerology-rectangle.png" alt=""></span><b>எண் கணிதம்</b></button>
</div>
</section>

<section id="oldSpiritualServices" class="main-services">
  <h2 class="section-heading">🙏 ஆன்மிகத் தகவல்கள்</h2>
  <div class="main-service-grid">
    <button data-spiritual-page="0"><span><img src="/assets/spiritual-icons/today-panchangam-final.png" alt=""></span><b>இன்றைய பஞ்சாங்கம்</b></button>
    <button data-spiritual-page="1"><span><img src="/assets/spiritual-icons/rahu-kuligai-yamagandam-3d.png" alt=""></span><b>ராகு, குளிகை, எமகண்டம்</b></button>
    <button data-spiritual-page="2"><span><img src="/assets/spiritual-icons/gowri-panchangam-3d.png" alt=""></span><b>கௌரி பஞ்சாங்கம்</b></button>
    <button data-spiritual-page="3"><span><img src="/assets/spiritual-icons/planetary-hora-3d.png" alt=""></span><b>கிரக ஓரைகள்</b></button>
    <button data-spiritual-page="13"><span><img src="/assets/spiritual-icons/kari-days-3d.png" alt=""></span><b>கரி நாட்கள், அஷ்டமி, நவமி மற்றும் தசமி</b></button>
    <button data-spiritual-page="5"><span><img src="/assets/spiritual-icons/manaiyadi-shastram-3d.png" alt="மனையடி சாஸ்திரம்"></span><b>மனையடி சாஸ்திரம்</b></button>
    <button data-spiritual-page="6"><span><img src="/assets/spiritual-icons/subha-muhurtham-new.png" alt=""></span><b>சுப முகூர்த்தம்</b></button>
    <button data-spiritual-page="7"><span><img src="/assets/spiritual-icons/pancha-pakshi-3d.png" alt=""></span><b>பஞ்ச பட்சி சாஸ்திரம்</b></button>
    <button data-spiritual-page="8"><span><img src="/assets/spiritual-icons/palli-fall.png" alt=""></span><b>பல்லி விழும் பலன்</b></button>
    <button data-spiritual-page="9"><span><img src="/assets/spiritual-icons/dhanishta-panchami-3d.png" alt=""></span><b>தனிஷ்டா பஞ்சமி</b></button>
    <button data-spiritual-page="10"><span><img src="/assets/spiritual-icons/stories-articles-3d.png" alt=""></span><b>ஆன்மிகக் கதைகள்</b></button>
    <button data-spiritual-page="11"><span><img src="/assets/spiritual-icons/astrologer-posts-3d.png" alt=""></span><b>ஜோதிடர் பதிவுகள்</b></button>
  </div>
</section>


<section id="agathiyarLibrary" class="main-services" style="margin-top:24px;padding:16px;background:linear-gradient(145deg,#173522,#24563d);border:1px solid #d8b65e;border-radius:18px;color:#fff">
  <h2 style="text-align:center;color:#f5d77a;margin:5px 0 14px;line-height:1.5">
  <span style="display:block;font-size:30px;font-weight:900">அகத்தியர்</span>
  <span style="display:block;font-size:19px;font-weight:400">ஆன்மீக நூலகம்</span>
</h2>
  

  <div id="agathiyarBookList" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px"></div>
</section>
\n<section id="tamilTemplesHistory" class="main-services" style="margin-top:24px;padding:16px;background:linear-gradient(145deg,#173522,#24563d);border:1px solid #d8b65e;border-radius:18px;color:#fff">
  <h2 style="text-align:center;color:#f5d77a;margin:5px 0 18px">தமிழ்நாட்டுத் திருத்தலங்கள் – வரலாறு</h2>

  <div style="display:grid;gap:12px">
    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">மதுரை மீனாட்சி சுந்தரேஸ்வரர் திருக்கோயில் – மதுரை</summary>
      <img src="/assets/temples/meenakshi-madurai.jpg" alt="மதுரை மீனாட்சி அம்மன் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்:</b> சுந்தரேஸ்வரர். <b>அம்மன்:</b> மீனாட்சி அம்மன்.</p>
      <p>மதுரையின் அடையாளமாக விளங்கும் இத்திருத்தலம் பாண்டியர் காலத்திலிருந்தே சிறப்புப் பெற்றது. மீனாட்சி அம்மன் தடாதகைப் பிராட்டியாக அவதரித்ததாகவும், பின்னர் சுந்தரேஸ்வரரைத் திருமணம் செய்ததாகவும் தலபுராணம் கூறுகிறது. இந்தத் திருக்கல்யாண நிகழ்வு இன்றும் சித்திரைத் திருவிழாவின் முக்கிய நிகழ்வாகக் கொண்டாடப்படுகிறது.</p>
      <p>உயர்ந்த கோபுரங்கள், சிற்பங்கள், பொற்றாமரைக் குளம், ஆயிரங்கால் மண்டபம் ஆகியவை இக்கோயிலின் சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">பெருவுடையார் திருக்கோயில் – தஞ்சாவூர்</summary>
      <img src="/assets/temples/thanjavur-periya-kovil.jpg" alt="தஞ்சைப் பெருவுடையார் கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்:</b> பிரகதீஸ்வரர் / பெருவுடையார்.</p>
      <p>சோழப் பேரரசர் முதலாம் இராஜராஜ சோழனால் கி.பி. 11ஆம் நூற்றாண்டின் தொடக்கத்தில் கட்டப்பட்ட மாபெரும் சிவாலயம் இது. இராஜராஜேச்சரம் என்றும் தஞ்சைப் பெரிய கோயில் என்றும் அழைக்கப்படுகிறது. சோழர்களின் ஆட்சித்திறன், கலைநயம், கட்டிடப் பொறியியல் திறன் ஆகியவற்றை எடுத்துக்காட்டும் வரலாற்றுச் சின்னமாக விளங்குகிறது.</p>
      <p>கருங்கல்லால் அமைந்த உயரமான விமானம், பெரிய நந்தி, கல்வெட்டுகள் மற்றும் சோழர் கால ஓவியங்கள் இதன் சிறப்புகள். யுனெஸ்கோவின் பெரிய வாழும் சோழர் கோயில்கள் உலகப் பாரம்பரியத் தொகுப்பில் இடம்பெற்றுள்ளது.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">இராமநாதசுவாமி திருக்கோயில் – இராமேஸ்வரம்</summary>
      <img src="/assets/temples/rameswaram-ramanathaswamy.jpg" alt="இராமேஸ்வரம் இராமநாதசுவாமி திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்:</b> இராமநாதசுவாமி. <b>அம்மன்:</b> பர்வதவர்த்தினி.</p>
      <p>இராமாயண மரபுடன் தொடர்புடைய புனிதத் தலமாக இராமேஸ்வரம் போற்றப்படுகிறது. இராவணனை வென்ற பின்னர் இராமர் சிவபெருமானை வழிபட்டதாகத் தலபுராண மரபு கூறுகிறது. இத்தலம் பன்னிரண்டு ஜோதிர்லிங்கத் தலங்களில் ஒன்றாகவும் போற்றப்படுகிறது.</p>
      <p>தற்போதைய கோயில் அமைப்பு பல நூற்றாண்டுகளாகப் பாண்டியர் மற்றும் சேதுபதி மன்னர்களின் திருப்பணிகளால் வளர்ந்தது. நீண்ட அழகிய தூண்மண்டபங்கள், 22 தீர்த்தக் கிணறுகள் ஆகியவை இத்தலத்தின் சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">தில்லை நடராஜர் திருக்கோயில் – சிதம்பரம்</summary>
      <img src="/assets/temples/chidambaram-nataraja.jpg" alt="சிதம்பரம் தில்லை நடராஜர் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்:</b> நடராஜர். <b>அம்மன்:</b> சிவகாமசுந்தரி.</p>
      <p>சிவபெருமான் ஆனந்தத் தாண்டவம் ஆடும் தலமாகச் சிதம்பரம் போற்றப்படுகிறது. தில்லை வனத்தில் முனிவர்களின் ஆணவத்தை நீக்குவதற்காகச் சிவபெருமான் நடனமாடியதாகத் தலபுராணம் கூறுகிறது. இத்தலம் பஞ்சபூதத் தலங்களில் ஆகாயத் தலமாக விளங்குகிறது.</p>
      <p>சபைகள், நடராஜரின் திருவுருவம், சிதம்பர ரகசியம், சிற்பங்கள் மற்றும் சைவத் திருமுறைகளுடன் கொண்டுள்ள தொடர்பு ஆகியவை இக்கோயிலின் சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">அருள்மிகு அரங்கநாதசுவாமி திருக்கோயில் – ஸ்ரீரங்கம்</summary>
      <img src="/assets/temples/srirangam-ranganathaswamy.jpg" alt="ஸ்ரீரங்கம் அரங்கநாதசுவாமி திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்:</b> அரங்கநாதர். <b>தாயார்:</b> ரங்கநாயகி.</p>
      <p>காவிரி மற்றும் கொள்ளிடம் ஆறுகளுக்கு இடையில் அமைந்துள்ள ஸ்ரீரங்கம், வைணவ மரபில் மிக முக்கியமான திருத்தலமாகும். 108 திவ்ய தேசங்களில் முதன்மையானதாகப் போற்றப்படும் இத்தலத்தில் திருமால் ஆதிசேஷன் மீது பள்ளிகொண்ட கோலத்தில் அருள்பாலிக்கிறார்.</p>
      <p>சோழர், பாண்டியர், ஹொய்சாளர், விஜயநகர மன்னர்கள் உள்ளிட்ட பல அரச மரபுகளின் திருப்பணிகளால் கோயில் வளர்ச்சி பெற்றது. பல பிரகாரங்கள், ராஜகோபுரம், சிற்ப மண்டபங்கள் மற்றும் வைகுண்ட ஏகாதசி விழா ஆகியவை சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">கடற்கரைக் கோயில் – மாமல்லபுரம்</summary>
      <img src="/assets/temples/mahabalipuram.jpg" alt="மாமல்லபுரம் கடற்கரைக் கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>தெய்வங்கள்:</b> சிவபெருமான் மற்றும் திருமால் தொடர்புடைய சன்னதிகள்.</p>
      <p>பல்லவர் காலக் கட்டிடக்கலைக்குச் சிறந்த எடுத்துக்காட்டாக விளங்கும் கடற்கரைக் கோயில் கி.பி. 7–8ஆம் நூற்றாண்டைச் சேர்ந்தது. இரண்டாம் நரசிம்மவர்மன் எனப்படும் ராஜசிம்ம பல்லவன் காலத்துடன் இக்கோயில் தொடர்புபடுத்தப்படுகிறது.</p>
      <p>கடற்கரையை ஒட்டி அமைந்துள்ள கற்கோயில், பல்லவர் சிற்பக்கலை, கற்சிற்பங்கள் மற்றும் கடல் பின்னணியிலான கட்டிட அமைப்பு ஆகியவற்றால் புகழ்பெற்றது. மாமல்லபுரத்தின் நினைவுச் சின்னங்கள் யுனெஸ்கோ உலகப் பாரம்பரியப் பட்டியலில் இடம்பெற்றுள்ளன.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">காஞ்சி ஏகாம்பரநாதர் திருக்கோயில் – காஞ்சிபுரம்</summary>
      <img src="/assets/temples/kanchipuram-ekambareswarar.jpg" alt="காஞ்சி ஏகாம்பரநாதர் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்:</b> ஏகாம்பரநாதர். <b>அம்மன்:</b> ஏலவார்குழலி.</p>
      <p>காஞ்சிபுரத்தின் புகழ்பெற்ற சிவத்தலங்களில் ஒன்றான இக்கோயில் பஞ்சபூதத் தலங்களில் நிலத்திற்குரிய தலமாகப் போற்றப்படுகிறது. பார்வதி தேவி மண்ணால் சிவலிங்கம் அமைத்து வழிபட்டதாகத் தலபுராணம் கூறுகிறது. கம்பை ஆற்றின் வெள்ளத்திலிருந்து அந்த லிங்கத்தைத் தழுவிப் பாதுகாத்ததாகவும் ஐதீகம் உள்ளது.</p>
      <p>பல்லவர், சோழர், விஜயநகர மன்னர்கள் காலங்களில் கோயில் விரிவாக்கம் மற்றும் திருப்பணிகள் நடைபெற்றன. பழமையான மாமரமும் உயரமான ராஜகோபுரமும் இத்தலத்தின் சிறப்புகளாகும்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">அருணாசலேஸ்வரர் திருக்கோயில் – திருவண்ணாமலை</summary>
      <img src="/assets/temples/thiruvannamalai-arunachaleswarar.jpg" alt="திருவண்ணாமலை அருணாசலேஸ்வரர் திருக்கோயில் ராஜகோபுரம்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்:</b> அருணாசலேஸ்வரர். <b>அம்மன்:</b> உண்ணாமுலை அம்மன்.</p>
      <p>பஞ்சபூதத் தலங்களில் அக்னித் தலமாக விளங்கும் திருவண்ணாமலை, சிவபெருமான் ஜோதி வடிவில் தோன்றிய தலமாகத் தலபுராணத்தில் போற்றப்படுகிறது. பிரம்மாவுக்கும் திருமாலுக்கும் தமது அடிமுடியைக் காண முடியாதபடி சிவபெருமான் ஜோதி ஸ்தம்பமாக நின்றதாகப் புராண மரபு கூறுகிறது.</p>
      <p>அண்ணாமலையார் கோயில் பல அரச மரபுகளின் திருப்பணிகளால் வளர்ந்தது. கார்த்திகை தீபத் திருவிழா, மலை உச்சியில் ஏற்றப்படும் மகாதீபம் மற்றும் கிரிவலம் ஆகியவை இத்தலத்தின் முக்கியச் சிறப்புகளாகும்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">தண்டாயுதபாணி சுவாமி திருக்கோயில் – பழனி</summary>
      <img src="/assets/temples/palani-murugan.jpg" alt="பழனி தண்டாயுதபாணி சுவாமி திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்:</b> தண்டாயுதபாணி சுவாமி.</p>
      <p>முருகப்பெருமானின் அறுபடை வீடுகளில் மூன்றாவது படைவீடாகப் பழனி போற்றப்படுகிறது. ஞானப்பழம் தொடர்பான புராண நிகழ்வுக்குப் பின்னர் முருகப்பெருமான் பழனி மலையில் ஆண்டியாகக் குடிகொண்டதாக மரபு கூறுகிறது. அவ்வையாருடன் தொடர்புடைய ஞான மரபுகளும் இத்தலத்தின் கதைகளில் இடம்பெறுகின்றன.</p>
      <p>போகர் சித்தர் நவபாஷாணத்தால் முருகன் திருவுருவத்தை உருவாக்கியதாகப் பாரம்பரிய நம்பிக்கை உள்ளது. தைப்பூசம், பங்குனி உத்திரம், கந்த சஷ்டி ஆகிய விழாக்கள் சிறப்பாகக் கொண்டாடப்படுகின்றன.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">சுப்பிரமணிய சுவாமி திருக்கோயில் – திருச்செந்தூர்</summary>
      <img src="/assets/temples/thiruchendur-murugan.jpg" alt="திருச்செந்தூர் சுப்பிரமணிய சுவாமி திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்:</b> சுப்பிரமணிய சுவாமி.</p>
      <p>முருகப்பெருமானின் அறுபடை வீடுகளில் இரண்டாவது படைவீடாகத் திருச்செந்தூர் விளங்குகிறது. சூரபத்மனை வென்று தேவர்களைக் காத்த பின்னர் முருகப்பெருமான் இத்தலத்தில் அருள்பாலித்ததாகக் கந்தபுராண மரபு கூறுகிறது. இதனால் இத்தலம் செந்திலாண்டவர் திருத்தலம் என்றும் அழைக்கப்படுகிறது.</p>
      <p>கடற்கரையை ஒட்டி அமைந்துள்ள கோயில், சூரசம்ஹாரத் திருவிழா, கந்த சஷ்டி விரதம் மற்றும் நாழிக்கிணறு தீர்த்தம் ஆகியவற்றால் புகழ்பெற்றது.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">ஜம்புகேஸ்வரர் அகிலாண்டேஸ்வரி திருக்கோயில் – திருவானைக்காவல்</summary>
      <img src="/assets/temples/thiruvanaikaval-jambukeswarar.jpg" alt="திருவானைக்காவல் ஜம்புகேஸ்வரர் அகிலாண்டேஸ்வரி திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: ஜம்புகேஸ்வரர். அம்மன்: அகிலாண்டேஸ்வரி.</b></p>
      <p>பஞ்சபூதத் தலங்களில் நீருக்குரிய தலமாகத் திருவானைக்காவல் போற்றப்படுகிறது. இங்குள்ள சிவலிங்கத்தின் அடிப்பகுதியில் நீர் ஊறிக்கொண்டிருப்பது இத்தலத்தின் தனிச்சிறப்பு. ஜம்பு மரத்தின் அடியில் சிவபெருமான் அருள்பாலித்ததாகத் தலபுராணம் கூறுகிறது. கோச்செங்கட் சோழனுடன் தொடர்புடைய பழமையான திருப்பணிகளும் இக்கோயிலின் வரலாற்றில் இடம்பெறுகின்றன.</p>
      <p>ஐந்து பிரகாரங்கள், அகிலாண்டேஸ்வரி சன்னதி மற்றும் பங்குனி மாதத் திருவிழா ஆகியவை சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">ஆதிகும்பேஸ்வரர் திருக்கோயில் – கும்பகோணம்</summary>
      <img src="/assets/temples/kumbakonam-adikumbeswarar.jpg" alt="கும்பகோணம் ஆதிகும்பேஸ்வரர் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: ஆதிகும்பேஸ்வரர். அம்மன்: மங்களாம்பிகை.</b></p>
      <p>பிரளய காலத்தில் பிரம்மதேவர் பாதுகாத்த அமுதம் நிறைந்த கும்பம் இப்பகுதியில் தங்கியதாகவும், சிவபெருமான் அதனை அம்பால் உடைத்து உலக உயிர்கள் மீண்டும் தோன்ற அருளியதாகவும் தலபுராணம் கூறுகிறது. அந்தக் கும்பத்தின் அடிப்படையில் கும்பகோணம் என்ற பெயர் உருவானதாகப் பாரம்பரிய மரபு விளக்குகிறது.</p>
      <p>மாசி மகாமகம், பெரிய கோபுரம், பல மண்டபங்கள் மற்றும் சைவத் திருமுறைப் பெருமை ஆகியவை இத்தலத்தின் சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">ஐராவதேஸ்வரர் திருக்கோயில் – தாராசுரம்</summary>
      <img src="/assets/temples/darasuram-airavateswarar.jpg" alt="தாராசுரம் ஐராவதேஸ்வரர் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: ஐராவதேஸ்வரர். அம்மன்: பெரியநாயகி.</b></p>
      <p>இக்கோயில் இரண்டாம் இராஜராஜ சோழனால் 12ஆம் நூற்றாண்டில் கட்டப்பட்டது. இந்திரனின் வெள்ளை யானையான ஐராவதம் சிவபெருமானை வழிபட்டதாகப் புராண மரபு கூறுவதால் ஐராவதேஸ்வரர் என்ற பெயர் வழங்கப்படுகிறது.</p>
      <p>தேரைப் போன்ற கட்டிட அமைப்பு, நுணுக்கமான கற்சிற்பங்கள், இசை எழுப்பும் படிக்கட்டுகள் ஆகியவை புகழ்பெற்றவை. பெரிய வாழும் சோழர் கோயில்கள் என்ற யுனெஸ்கோ உலகப் பாரம்பரியத் தொகுப்பில் இடம்பெற்றுள்ளது.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">கங்கைகொண்ட சோழீஸ்வரர் திருக்கோயில் – கங்கைகொண்ட சோழபுரம்</summary>
      <img src="/assets/temples/gangaikonda-cholapuram.jpg" alt="கங்கைகொண்ட சோழீஸ்வரர் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: கங்கைகொண்ட சோழீஸ்வரர்.</b></p>
      <p>முதலாம் இராஜேந்திர சோழன் வடஇந்தியப் படையெடுப்பில் பெற்ற வெற்றியை நினைவுகூர்ந்து கங்கைகொண்ட சோழபுரத்தைத் தலைநகரமாக அமைத்தார். கங்கை நீரைக் கொண்டுவந்து புதிய தலைநகரின் பெருமையை நிலைநாட்டியதாக வரலாற்று மரபு கூறுகிறது. அங்கு அவர் இந்தப் பிரம்மாண்ட சிவாலயத்தைக் கட்டினார்.</p>
      <p>சோழர் கட்டிடக்கலையின் சிறந்த எடுத்துக்காட்டான இக்கோயிலின் விமானம், சிற்பங்கள், கல்வெட்டுகள் மற்றும் சிறப்பான நந்தி ஆகியவை முக்கிய அம்சங்கள். பெரிய வாழும் சோழர் கோயில்கள் உலகப் பாரம்பரியத் தொகுப்பில் இடம்பெற்றுள்ளது.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">ஸ்தாணுமாலயன் திருக்கோயில் – சுசீந்திரம்</summary>
      <img src="/assets/temples/suchindram-thanumalayan.jpg" alt="சுசீந்திரம் ஸ்தாணுமாலயன் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: ஸ்தாணுமாலயன் – சிவன், விஷ்ணு, பிரம்மா ஆகிய மும்மூர்த்திகளின் ஒருங்கிணைந்த வடிவம்.</b></p>
      <p>சுசீந்திரம் கன்னியாகுமரி மாவட்டத்தின் பழமையான திருத்தலங்களில் ஒன்றாகும். அனுசுயா தேவியின் கற்பின் பெருமையைச் சோதிக்க மும்மூர்த்திகள் வந்ததாகவும், பின்னர் அவர்கள் ஒரே வடிவில் அருள்பாலித்ததாகவும் தலபுராண மரபு கூறுகிறது.</p>
      <p>உயரமான கோபுரம், இசைத்தூண்கள், 18 அடி உயர ஆஞ்சநேயர் சிலை மற்றும் சிற்பக்கலைப் பொக்கிஷங்கள் இக்கோயிலின் சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">பகவதி அம்மன் திருக்கோயில் – கன்னியாகுமரி</summary>
      <img src="/assets/temples/kanyakumari-bhagavathy.jpg" alt="கன்னியாகுமரி பகவதி அம்மன் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: பகவதி அம்மன்.</b></p>
      <p>இந்தியத் துணைக்கண்டத்தின் தென்கோடியில் அமைந்துள்ள பழமையான சக்தித் திருத்தலமாகக் கன்னியாகுமரி போற்றப்படுகிறது. பாணாசுரனை அழிக்கத் தவமிருந்த கன்னியாகுமரி தேவியின் புராண வரலாறு இத்தலத்துடன் தொடர்புடையது. தேவி கன்னி வடிவில் அருள்பாலிப்பதால் கன்னியாகுமரி என்ற பெயர் வழங்கப்படுகிறது.</p>
      <p>முக்கடல் சங்கமம், கடற்கரை அமைப்பு, நவராத்திரி விழா மற்றும் அம்மனின் வைர மூக்குத்தி பற்றிய பாரம்பரியக் கதைகள் இத்தலத்தின் சிறப்புகளாகும்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">ஆண்டாள் திருக்கோயில் – ஸ்ரீவில்லிபுத்தூர்</summary>
      <img src="/assets/temples/srivilliputhur-andal.jpg" alt="ஸ்ரீவில்லிபுத்தூர் ஆண்டாள் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: வடபத்திரசாயி பெருமாள். ஆண்டாள் தனிச் சிறப்புடன் அருள்பாலிக்கிறார்.</b></p>
      <p>பெரியாழ்வார் துளசி தோட்டத்தில் குழந்தையாகக் கண்டெடுத்து வளர்த்தவரே கோதை நாச்சியார் எனப்படும் ஆண்டாள் என்று வைணவ மரபு கூறுகிறது. ஆண்டாள் திருமாலை மணக்க விரும்பி திருப்பாவை, நாச்சியார் திருமொழி ஆகிய பாசுரங்களைப் பாடினார். இறுதியில் ஸ்ரீரங்கநாதருடன் ஐக்கியமானதாகப் பக்தி மரபு போற்றுகிறது.</p>
      <p>ஆண்டாள் அவதாரத் தலம், திருப்பாவை மரபு, அழகிய ராஜகோபுரம் மற்றும் ஆடிப்பூரத் திருவிழா ஆகியவை சிறப்புகள். ஸ்ரீவில்லிபுத்தூர் கோபுரம் தமிழ்நாடு அரசின் சின்னத்திலும் இடம்பெற்றுள்ளது.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">கபாலீஸ்வரர் திருக்கோயில் – மயிலாப்பூர், சென்னை</summary>
      <img src="/assets/temples/kapaleeswarar-mylapore.jpg" alt="மயிலாப்பூர் கபாலீஸ்வரர் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: கபாலீஸ்வரர். அம்மன்: கற்பகாம்பாள்.</b></p>
      <p>மயிலாப்பூர் பழமையான சைவத் திருத்தலமாகப் போற்றப்படுகிறது. பார்வதி தேவி மயில் வடிவம் ஏற்று சிவபெருமானை வழிபட்டதாகத் தலபுராணம் கூறுகிறது. திருஞானசம்பந்தர் பாடிய தேவாரப் பதிகங்களுடன் இத்தலம் தொடர்புடையது.</p>
      <p>திராவிடக் கட்டிடக்கலை, உயரமான ராஜகோபுரம், தெப்பக்குளம், பங்குனிப் பெருவிழா மற்றும் அறுபத்து மூவர் திருவிழா ஆகியவை இக்கோயிலின் சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">மாரியம்மன் திருக்கோயில் – சமயபுரம்</summary>
      <img src="/assets/temples/samayapuram-mariamman.jpg" alt="சமயபுரம் மாரியம்மன் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: மாரியம்மன்.</b></p>
      <p>திருச்சிராப்பள்ளி அருகிலுள்ள சமயபுரம் மாரியம்மன் திருக்கோயில் சக்தி வழிபாட்டில் புகழ்பெற்றது. அம்மை நோய் உள்ளிட்ட நோய்களிலிருந்து மக்களைக் காக்கும் தெய்வமாக மாரியம்மனை பக்தர்கள் வழிபடுகின்றனர். அம்மனின் திருவுருவம் மற்றும் வழிபாட்டு மரபுகள் பல தலைமுறைகளாகப் பக்தர்களால் போற்றப்பட்டு வருகின்றன.</p>
      <p>சித்திரைத் தேர்த்திருவிழா, பூச்சொரிதல் விழா, மாவிளக்கு வழிபாடு மற்றும் வேண்டுதல் நிறைவேற்றும் நேர்த்திக்கடன்கள் இத்தலத்தின் முக்கியச் சிறப்புகளாகும்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">கள்ளழகர் திருக்கோயில் – அழகர்கோவில், மதுரை</summary>
      <img src="/assets/temples/kallazhagar-azhagarkovil.jpg" alt="அழகர்கோவில் கள்ளழகர் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: கள்ளழகர் / சுந்தரராஜப் பெருமாள். தாயார்: கல்யாண சுந்தரவல்லி.</b></p>
      <p>மதுரைக்கு அருகிலுள்ள அழகர்மலையில் அமைந்துள்ள இத்தலம் 108 திவ்ய தேசங்களில் ஒன்றாகப் போற்றப்படுகிறது. திருமால் அழகர் வடிவில் இங்கு அருள்பாலிக்கிறார். சித்திரைத் திருவிழாவின்போது கள்ளழகர் வைகை ஆற்றில் இறங்கும் நிகழ்வு மதுரையின் புகழ்பெற்ற திருவிழா மரபாகும்.</p>
      <p>மலைச் சூழல், பழமையான கோயில் அமைப்பு, நூபுரகங்கை தீர்த்தம் மற்றும் சித்திரைத் திருவிழா ஆகியவை இத்தலத்தின் சிறப்புகள்.</p>
    </details>
  </div>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">வரதராஜப் பெருமாள் திருக்கோயில் – காஞ்சிபுரம்</summary>
      <img src="/assets/temples/kanchipuram-varadaraja-perumal.jpg" alt="காஞ்சிபுரம் வரதராஜப் பெருமாள் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: வரதராஜப் பெருமாள். தாயார்: பெருந்தேவி.</b></p>
      <p>காஞ்சிபுரத்தின் விஷ்ணு காஞ்சி பகுதியில் அமைந்துள்ள இக்கோயில் 108 திவ்ய தேசங்களில் ஒன்றாகும். அத்தி வரதர் மரபால் இத்தலம் மிகவும் புகழ்பெற்றது. சோழர் காலம் முதல் விஜயநகர மன்னர்கள் காலம் வரை பல அரச மரபுகளின் திருப்பணிகளால் கோயில் விரிவடைந்தது.</p>
      <p>நூற்றுக்கால் மண்டபம், அழகிய சிற்பங்கள், வைகாசி பிரம்மோற்சவம் மற்றும் 40 ஆண்டுகளுக்கு ஒருமுறை நடைபெறும் அத்தி வரதர் தரிசன மரபு ஆகியவை சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">காமாட்சி அம்மன் திருக்கோயில் – காஞ்சிபுரம்</summary>
      <img src="/assets/temples/kanchipuram-kamakshi-amman.jpg" alt="காஞ்சிபுரம் காமாட்சி அம்மன் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: காமாட்சி அம்மன்.</b></p>
      <p>காஞ்சிபுரத்தின் முக்கிய சக்தித் திருத்தலமாக விளங்கும் இக்கோயில், சக்தி வழிபாட்டில் பெரும் சிறப்புடையது. பார்வதி தேவி காமாட்சி வடிவில் தவமிருந்து சிவபெருமானை அடைந்ததாகத் தலபுராண மரபு கூறுகிறது. ஸ்ரீசக்கர வழிபாட்டுடனும் இத்தலம் தொடர்புடையது.</p>
      <p>அம்மன் பத்மாசனத்தில் அமர்ந்த திருக்கோலம், பங்குனி உத்திரத் திருவிழா, நவராத்திரி மற்றும் காஞ்சியின் சக்தி வழிபாட்டு மரபு ஆகியவை சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">கைலாசநாதர் திருக்கோயில் – காஞ்சிபுரம்</summary>
      <img src="/assets/temples/kanchipuram-kailasanathar.jpg" alt="காஞ்சிபுரம் கைலாசநாதர் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: கைலாசநாதர். அம்மன்: பார்வதி.</b></p>
      <p>பல்லவ மன்னர் இரண்டாம் நரசிம்மவர்மன் எனப்படும் ராஜசிம்மன் காலத்தில், கி.பி. 8ஆம் நூற்றாண்டில் கட்டப்பட்ட பழமையான கற்கோயில்களில் இதுவும் ஒன்று. பல்லவர் கட்டிடக்கலையின் வளர்ச்சியை எடுத்துக்காட்டும் வரலாற்றுச் சின்னமாக விளங்குகிறது.</p>
      <p>மணற்கல் சிற்பங்கள், சிறிய சன்னதிகள், சோமாஸ்கந்தர் சிற்பங்கள் மற்றும் பழமையான கட்டிட அமைப்பு ஆகியவை இதன் தனிச்சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">வைத்தியநாத சுவாமி திருக்கோயில் – வைத்தீஸ்வரன்கோயில்</summary>
      <img src="/assets/temples/vaitheeswaran-koil-vaidyanathar.jpg" alt="வைத்தீஸ்வரன்கோயில் வைத்தியநாத சுவாமி திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: வைத்தியநாத சுவாமி. அம்மன்: தையல்நாயகி.</b></p>
      <p>சிவபெருமான் வைத்தியராக அருள்பாலிப்பதாகப் போற்றப்படும் இத்தலம் நவக்கிரகத் தலங்களில் செவ்வாய்க்குரிய தலமாக அறியப்படுகிறது. முருகப்பெருமான் சூரபத்மனுடன் போரிட்டபோது ஏற்பட்ட காயங்களை சிவபெருமான் குணப்படுத்தியதாகப் புராண மரபு கூறுகிறது.</p>
      <p>செவ்வாய் தோஷப் பரிகார வழிபாடு, சித்தாமிர்த தீர்த்தம், தையல்நாயகி அம்மன் சன்னதி மற்றும் மருத்துவ அருள் வேண்டி நடைபெறும் வழிபாடுகள் சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">சட்டநாதர் திருக்கோயில் – சீர்காழி</summary>
      <img src="/assets/temples/sirkazhi-sattainathar.jpg" alt="சீர்காழி சட்டநாதர் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: பிரம்மபுரீஸ்வரர், சட்டநாதர். அம்மன்: திருநிலைநாயகி.</b></p>
      <p>சைவ சமயக் குரவர்களில் முதன்மையான திருஞானசம்பந்தர் அவதரித்த தலமாகச் சீர்காழி போற்றப்படுகிறது. குழந்தையான சம்பந்தருக்கு உமையம்மை ஞானப்பால் அளித்ததாகப் பெரியபுராணமும் சைவ மரபும் கூறுகின்றன. அதன்பின்னர் அவர் தேவாரப் பதிகங்களைப் பாடத் தொடங்கினார்.</p>
      <p>மூன்று நிலைகளைக் கொண்ட கோயில் அமைப்பு, தோணியப்பர் சன்னதி, சட்டநாதர் வழிபாடு மற்றும் திருஞானசம்பந்தர் அவதார விழா ஆகியவை சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">பூவராக சுவாமி திருக்கோயில் – ஸ்ரீமுஷ்ணம்</summary>
      <img src="/assets/temples/srimushnam-bhuvaraha.jpg" alt="ஸ்ரீமுஷ்ணம் பூவராக சுவாமி திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: பூவராகப் பெருமாள். தாயார்: அம்புஜவல்லி.</b></p>
      <p>மகாவிஷ்ணுவின் வராக அவதாரத்திற்குச் சிறப்புடைய பழமையான வைணவத் திருத்தலம் இது. பூமாதேவியை இரண்யாட்சன் என்ற அசுரனிடமிருந்து மீட்ட வராகப் பெருமான் இங்கு அருள்பாலிப்பதாகப் புராண மரபு கூறுகிறது.</p>
      <p>வராகப் பெருமாளின் தனித்துவமான திருக்கோலம், பழமையான கோயில் அமைப்பு மற்றும் மாசி மகத் திருவிழா ஆகியவை இத்தலத்தின் சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">சுப்பிரமணிய சுவாமி திருக்கோயில் – திருப்பரங்குன்றம்</summary>
      <img src="/assets/temples/thiruparankundram-murugan.jpg" alt="திருப்பரங்குன்றம் முருகன் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: சுப்பிரமணிய சுவாமி. தெய்வானை தனிச் சிறப்புடன் வழிபடப்படுகிறார்.</b></p>
      <p>முருகப்பெருமானின் அறுபடை வீடுகளில் முதலாவது படைவீடாகத் திருப்பரங்குன்றம் போற்றப்படுகிறது. சூரபத்மனை வென்ற பின்னர் இந்திரனின் மகளான தெய்வானையை முருகப்பெருமான் இத்தலத்தில் திருமணம் செய்துகொண்டதாகக் கந்தபுராண மரபு கூறுகிறது.</p>
      <p>மலையைக் குடைந்து அமைக்கப்பட்ட குடைவரைக் கோயில், பாறைச் சிற்பங்கள், திருமணக் கோலம் மற்றும் கந்த சஷ்டி விழா ஆகியவை சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">சோலைமலை முருகன் திருக்கோயில் – பழமுதிர்ச்சோலை</summary>
      <img src="/assets/temples/pazhamudircholai-murugan.jpg" alt="பழமுதிர்ச்சோலை சோலைமலை முருகன் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: சுப்பிரமணியர்.</b></p>
      <p>முருகப்பெருமானின் அறுபடை வீடுகளில் ஒன்றாகப் பழமுதிர்ச்சோலை போற்றப்படுகிறது. அழகர்மலையின் இயற்கைச் சூழலில் அமைந்துள்ள இத்தலம், அவ்வையாருக்கு முருகப்பெருமான் சுட்ட பழம் மற்றும் சுடாத பழம் பற்றிக் கேட்டு ஞானத்தை உணர்த்திய கதையுடன் தொடர்புடையது.</p>
      <p>இயற்கைச் சோலை, நூபுரகங்கை தீர்த்தம், அழகர்மலைச் சூழல் மற்றும் கந்த சஷ்டி வழிபாடு ஆகியவை சிறப்புகள்.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">நாச்சியார் கோயில் – திருநறையூர்</summary>
      <img src="/assets/temples/nachiyar-koil.jpg" alt="திருநறையூர் நாச்சியார் கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: சீனிவாசப் பெருமாள். தாயார்: வஞ்சுளவல்லி நாச்சியார்.</b></p>
      <p>கும்பகோணம் அருகிலுள்ள திருநறையூரில் அமைந்துள்ள இக்கோயில் 108 திவ்ய தேசங்களில் ஒன்றாகும். திருமால் வஞ்சுளவல்லி நாச்சியாரை மணந்த தலமாக வைணவ மரபில் போற்றப்படுகிறது. இங்கு தாயாருக்கு முக்கியத்துவம் அளிக்கப்படும் வழிபாட்டு மரபு சிறப்புடையது.</p>
      <p>கல் கருடன் சன்னதி இக்கோயிலின் தனிச்சிறப்பு. கருட சேவை விழாவில் கருடனின் எடை அதிகரிப்பதாக பக்தர்களிடையே பாரம்பரிய நம்பிக்கை உள்ளது.</p>
    </details>

    <details style="padding:14px;background:#fff9e8;color:#173522;border:1px solid #d8b65e;border-radius:12px">
      <summary style="font-weight:bold;cursor:pointer">புண்டரீகாட்சப் பெருமாள் திருக்கோயில் – திருவெள்ளறை</summary>
      <img src="/assets/temples/thiruvellarai-pundarikakshan.jpg" alt="திருவெள்ளறை புண்டரீகாட்சப் பெருமாள் திருக்கோயில்" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-top:12px">
      <p><b>மூலவர்: புண்டரீகாட்சப் பெருமாள். தாயார்: செண்பகவல்லி.</b></p>
      <p>திருச்சி அருகே அமைந்துள்ள இப்பழமையான வைணவத் திருத்தலம் 108 திவ்ய தேசங்களில் ஒன்றாகும். வெள்ளை நிறப் பாறை மேட்டில் அமைந்துள்ளதால் திருவெள்ளறை எனப் பெயர் பெற்றதாகக் கூறப்படுகிறது. திருமால் இங்கு நின்ற திருக்கோலத்தில் அருள்பாலிக்கிறார்.</p>
      <p>பழமையான கட்டிட அமைப்பு, பலிபீடம், சிறப்பான நுழைவுவாயில்கள் மற்றும் ஆழ்வார்களின் மங்களாசாசனப் பெருமை ஆகியவை இத்தலத்தின் சிறப்புகள்.</p>
    </details>
  <p style="font-size:11px;color:#f5e6b2;margin:14px 2px 2px">குறிப்பு: புராண மரபுகள் தலபுராண நம்பிக்கைகளாகவும், கட்டுமானக் காலம் மற்றும் மன்னர் தொடர்பான செய்திகள் வரலாற்று ஆதாரங்களின் அடிப்படையிலும் குறிப்பிடப்பட்டுள்ளன.</p>
  <div style="text-align:center;margin:28px 0 12px;padding:18px 10px;border-top:1px solid #d8b65e">
    <p style="margin:0;color:#f5d77a;font-size:clamp(17px,5vw,25px);font-weight:900;letter-spacing:1px;text-shadow:0 2px 5px #102719;text-align:center;white-space:nowrap">🙏 வாழ்க வளமுடன் 🙏</p>
  </div>
</section>

<section id="dailyPanchangPage" class="daily-panchang-page" style="display:none">
<div class="daily-date-card">
  <div class="daily-date-month">${tamilMonthName} - ${new Intl.DateTimeFormat('ta-IN',{weekday:'long'}).format(selectedDate)}</div>
  <div class="daily-date-main">
    <button id="prevDate" aria-label="முந்தைய நாள்">❮</button>
    <span id="dailyToday"></span>
    <button id="nextDate" aria-label="அடுத்த நாள்">❯</button>
  </div>
  <div class="daily-date-tamil">${tamilMonthName} - ${tamilDateNumber}</div>

</div>
<h2 class="section-heading">🌸 நல்ல நேரம்</h2>
<section class="daily-time-list">
  <article class="time-card"><small>🌅 காலை</small><h3>${normalTime(todayGoodTime[0])}</h3></article>
  <article class="time-card"><small>🌇 மாலை</small><h3>${todayGoodTime[1] ? normalTime(todayGoodTime[1]) : "----"}</h3></article>
</section>
<h2 class="section-heading">🌼 கௌரி நல்ல நேரம்</h2>
<section class="daily-time-list">
  <article class="time-card"><small>🌅 காலை</small><h3>${gowriGoodTimes[0]}</h3></article>
  <article class="time-card"><small>🌇 மாலை</small><h3>${gowriGoodTimes[1]}</h3></article>
</section>
<h2 class="section-heading timing-heading">⏰ ராகு காலம் • குளிகை • எமகண்டம்</h2>
<section class="daily-time-list">
  <article class="time-card"><small>🔴 ராகு காலம்</small><h3>${times['ராகு காலம்']}</h3></article>
  <article class="time-card"><small>🟡 குளிகை</small><h3>${times['குளிகை']}</h3></article>
  <article class="time-card"><small>🔵 எமகண்டம்</small><h3>${times['எமகண்டம்']}</h3></article>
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
  ].map(([name,value]) => {
    const icons = {
      'தமிழ் மாதம்':'tamil-month.png','திதி':'tithi.png',
      'பிறை':'paksha.png','நட்சத்திரம்':'nakshatra.png',
      'யோகம்':'yogam.png','கரணம்':'karanam.png',
      'சந்திர ராசி':'moon-rasi.png','சூரிய ராசி':'sun-rasi.png'
    };
    return `<article class="panchang-card">
      <div class="panchang-icon"><img src="/assets/panchangam-icons/${icons[name]}" alt="${name}" style="width:60px;height:60px;object-fit:contain;border-radius:14px"></div>
      <small>${name}</small><h3>${value}</h3>
    </article>`;
  }).join('')}
</section>
<h2 class="section-heading timing-heading">⏰ தினசரி நேரங்கள்</h2>
<section class="grid">
  ${Object.entries({'சூரிய உதயம்':'sunrise.png','சூரிய அஸ்தமனம்':'sunset.png','சந்திர உதயம்':'moonrise.png','சந்திர அஸ்தமனம்':'moonset.png','ராகு காலம்':'rahu-kalam.png','எமகண்டம்':'yamagandam.png','குளிகை':'kuligai.png'}).map(([x,icon],i)=>`
    <article class="time-card time-${i}">
      <div class="time-icon"><img src="/assets/panchangam-icons/${icon}" alt="${x}" style="width:76px;height:76px;object-fit:contain;border-radius:14px"></div>
      <small>${translateFestival(x)}</small><h3>${times[x] || 'கணக்கீடு தேவை'}</h3>
    </article>`).join('')}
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

      



<button data-home-page style="width:100%;padding:13px;margin:18px 0;background:#d8b65e;color:#173522;border:0;border-radius:12px;font-weight:bold">← முகப்புக்குத் திரும்பு</button></section><section id="marriagePage" class="marriage-entry" style="display:none;margin:20px 0;padding:18px;background:#103d2b;color:#fff;border:1px solid #d8b65e;border-radius:14px">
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

<section id="vastuDaysPage" style="display:none;margin:20px 0;padding:18px;background:linear-gradient(145deg,#07301f,#092719);color:#fff;border:2px solid #c9ad58;border-radius:20px">
  <h2 style="text-align:center;color:#f5d779;font-size:28px;margin:20px 0 30px">🗓️ 2026–2027 வாஸ்து நாட்கள்</h2>
  <div style="background:#174b39;border-bottom:1px solid #c9ad58;padding:18px;margin-bottom:25px;font-size:22px;line-height:1.7">
    பூமி பூஜை மற்றும் கட்டுமானத் தொடக்கத்திற்கான பாரம்பரிய வாஸ்து நாட்கள்.
  </div>
  <h2 style="color:#f5d779;font-size:25px">ஆண்டைத் தேர்வு செய்யவும்</h2>
  <select id="vastuYearSelect" style="width:100%;padding:18px;background:#174b39;color:#fff;border:2px solid #c9ad58;border-radius:15px;font-size:21px;margin:0 0 10px">
    <option value="2026">2026</option><option value="2027">2027</option>
  </select>
  <div id="vastuDaysList">

        <article data-vastu-year="2026" style="display:block;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:19px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">1. 26 ஜனவரி 2026</h3>
          <div>தமிழ் தேதி: தை 12</div>
          <div>கிழமை: திங்கள்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 10:41 – 11:17</div>
        </article>

        <article data-vastu-year="2026" style="display:block;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">2. 6 மார்ச் 2026</h3>
          <div>தமிழ் தேதி: மாசி 22</div>
          <div>கிழமை: வெள்ளி</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 10:32 – 11:08</div>
        </article>

        <article data-vastu-year="2026" style="display:block;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">3. 23 ஏப்ரல் 2026</h3>
          <div>தமிழ் தேதி: சித்திரை 10</div>
          <div>கிழமை: வியாழன்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 08:54 – 09:30</div>
        </article>

        <article data-vastu-year="2026" style="display:block;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">4. 4 ஜூன் 2026</h3>
          <div>தமிழ் தேதி: வைகாசி 21</div>
          <div>கிழமை: வியாழன்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 09:58 – 10:34</div>
        </article>

        <article data-vastu-year="2026" style="display:block;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">5. 27 ஜூலை 2026</h3>
          <div>தமிழ் தேதி: ஆடி 11</div>
          <div>கிழமை: திங்கள்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 07:44 – 08:20</div>
        </article>

        <article data-vastu-year="2026" style="display:block;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">6. 23 ஆகஸ்ட் 2026</h3>
          <div>தமிழ் தேதி: ஆவணி 6</div>
          <div>கிழமை: ஞாயிறு</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 07:23 – 07:59</div>
        </article>

        <article data-vastu-year="2026" style="display:block;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">7. 28 அக்டோபர் 2026</h3>
          <div>தமிழ் தேதி: ஐப்பசி 11</div>
          <div>கிழமை: புதன்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 07:44 – 08:20</div>
        </article>

        <article data-vastu-year="2026" style="display:block;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">8. 24 நவம்பர் 2026</h3>
          <div>தமிழ் தேதி: கார்த்திகை 8</div>
          <div>கிழமை: செவ்வாய்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 11:29 – 12:05</div>
        </article>

        <article data-vastu-year="2027" style="display:none;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">1. 26 ஜனவரி 2027</h3>
          <div>தமிழ் தேதி: தை 12</div>
          <div>கிழமை: செவ்வாய்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 10:41 – 11:17</div>
        </article>

        <article data-vastu-year="2027" style="display:none;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">2. 6 மார்ச் 2027</h3>
          <div>தமிழ் தேதி: மாசி 22</div>
          <div>கிழமை: சனி</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 10:32 – 11:08</div>
        </article>

        <article data-vastu-year="2027" style="display:none;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">3. 23 ஏப்ரல் 2027</h3>
          <div>தமிழ் தேதி: சித்திரை 10</div>
          <div>கிழமை: வெள்ளி</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 08:54 – 09:30</div>
        </article>

        <article data-vastu-year="2027" style="display:none;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">4. 4 ஜூன் 2027</h3>
          <div>தமிழ் தேதி: வைகாசி 21</div>
          <div>கிழமை: வெள்ளி</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 09:58 – 10:34</div>
        </article>

        <article data-vastu-year="2027" style="display:none;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">5. 27 ஜூலை 2027</h3>
          <div>தமிழ் தேதி: ஆடி 11</div>
          <div>கிழமை: செவ்வாய்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 07:44 – 08:20</div>
        </article>

        <article data-vastu-year="2027" style="display:none;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">6. 23 ஆகஸ்ட் 2027</h3>
          <div>தமிழ் தேதி: ஆவணி 6</div>
          <div>கிழமை: திங்கள்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 07:23 – 07:59</div>
        </article>

        <article data-vastu-year="2027" style="display:none;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">7. 28 அக்டோபர் 2027</h3>
          <div>தமிழ் தேதி: ஐப்பசி 11</div>
          <div>கிழமை: வியாழன்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 07:44 – 08:20</div>
        </article>

        <article data-vastu-year="2027" style="display:none;background:#174b39;border:2px solid #c9ad58;border-radius:20px;padding:20px 22px;margin:18px 0;color:#fff;font-size:20px;line-height:1.8">
          <h3 style="color:#f5d779;font-size:23px;margin:0 0 12px">8. 24 நவம்பர் 2027</h3>
          <div>தமிழ் தேதி: கார்த்திகை 8</div>
          <div>கிழமை: புதன்</div>
          <div style="color:#f5d779;font-weight:bold">வாஸ்து நேரம்: 11:29 – 12:05</div>
        </article>
  </div>
  <div style="background:#17445a;padding:18px;margin-top:20px;font-size:18px;line-height:1.7;font-weight:bold">
    குறிப்பு: இவை பாரம்பரிய பஞ்சாங்கத் தகவல்கள். ஊர் மற்றும் பஞ்சாங்க மரபுக்கு ஏற்ப நேரத்தை உறுதிப்படுத்தவும்.
  </div>
  <button data-home-page style="width:100%;padding:18px;margin:28px 0 8px;background:linear-gradient(145deg,#fff0b5,#c79a37);color:#173522;border:0;border-radius:15px;font-size:22px;font-weight:bold">← முகப்புக்குத் திரும்பு</button>
</section>

</main>
      <nav class="bottom-nav">
<button onclick="location.reload()">🏠<span>முகப்பு</span></button>
<button onclick="document.getElementById('monthlyCalendarToggle').click()">📅<span>காலண்டர்</span></button>
<button data-spiritual-page="11">🔱<span>ஜோதிடம்</span></button>
<button onclick="document.getElementById('today').click()">🌞<span>பஞ்சாங்கம்</span></button>
</nav>
<footer>நட்சத்திரா காலண்டர் • தினமும் புதுப்பிக்கப்படும்</footer>
    `

    
const vastuYearSelect = document.querySelector('#vastuYearSelect');
if (vastuYearSelect) {
  vastuYearSelect.addEventListener('change', () => {
    document.querySelectorAll('[data-vastu-year]').forEach(card => {
      card.style.display = card.dataset.vastuYear === vastuYearSelect.value ? 'block' : 'none';
    });
  });
}

document.querySelector('#today').textContent =
      new Intl.DateTimeFormat('ta-IN', {
        day: 'numeric', month: 'long', year: 'numeric',
        timeZone: 'Asia/Kolkata'
      }).format(selectedDate);
    document.querySelector('#dailyToday').textContent =
      new Intl.DateTimeFormat('en-GB', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        timeZone: 'Asia/Kolkata'
      }).format(selectedDate).replaceAll('/', '-');

    document.querySelector('#todayTamilDate').textContent =
      `${tamilMonthName} ${tamilDateNumber} – ${
        new Intl.DateTimeFormat('ta-IN', {
          weekday: 'long', timeZone: 'Asia/Kolkata'
        }).format(selectedDate)
      }`;

    document.querySelector('#gpsButton').onclick = getGPS

    function changeDate(days) {
      const d = new Date(selectedDate)
      d.setDate(d.getDate() + days)
      showCalendar(lat, lon, place, d)
      document.querySelectorAll('main > *').forEach(el => {
        el.style.display = 'none'
      })
      const page = document.getElementById('dailyPanchangPage')
      if (page) {
        page.style.display = 'block'
        page.scrollIntoView({ behavior: 'instant', block: 'start' })
      }
    }

    const prevDateButton = document.querySelector('#prevDate')
const nextDateButton = document.querySelector('#nextDate')
const datePicker = document.querySelector('#datePicker')
if (prevDateButton) prevDateButton.onclick = () => changeDate(-1)
if (nextDateButton) nextDateButton.onclick = () => changeDate(1)
if (datePicker) {
  datePicker.onchange = (e) => {
    const [y, m, d] = e.target.value.split('-').map(Number)
    showCalendar(lat, lon, place, new Date(y, m - 1, d, 12, 0, 0))
  }
}




    let displayedMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    const monthPage = document.querySelector('#monthlyCalendarPage');

    // தினசரி மற்றும் மாத காலண்டருக்கான ஒரே தமிழ் சூரிய மாதக் கணக்கீடு
    const getTamilSolarDate = date => {
      const start = new Date(date);
      start.setDate(start.getDate() - 40);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);

      const entries = findSankrantisInRange(start, end).map(item => {
        const ingress = new Date(item.exactTime.getTime() + 330 * 60000);
        const ingressDay = new Date(
          ingress.getUTCFullYear(),
          ingress.getUTCMonth(),
          ingress.getUTCDate(),
          12
        );

        const ingressPanchangam = getPanchangam(
          ingressDay,
          new Observer(lat, lon, 6),
          { timezoneOffset: 330 }
        );

        let startKey = Date.UTC(
          ingress.getUTCFullYear(),
          ingress.getUTCMonth(),
          ingress.getUTCDate()
        );

        if (item.exactTime > new Date(ingressPanchangam.sunset)) {
          startKey += 86400000;
        }

        return { rashi: item.rashi, startKey };
      });

      const dateKey = Date.UTC(
        date.getFullYear(), date.getMonth(), date.getDate()
      );

      const current = entries
        .filter(item => item.startKey <= dateKey)
        .sort((a, b) => a.startKey - b.startKey)
        .at(-1);

      if (!current) return { month: 'தகவல் இல்லை', day: '—' };

      return {
        month: tamilSolarMasa[current.rashi],
        day: Math.floor((dateKey - current.startKey) / 86400000) + 1
      };
    };

    const renderMonth = () => {
      const y = displayedMonth.getFullYear(), m = displayedMonth.getMonth();
      document.querySelector('#monthTitle').textContent =
        new Intl.DateTimeFormat('en-IN', {month:'long', year:'numeric'}).format(displayedMonth);

      const monthHeading = document.querySelector('#monthTamilHeading');
      if (monthHeading) {
        monthHeading.textContent = getTamilSolarDate(new Date(y, m, 15, 12)).month;
      }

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
        const solarDate = getTamilSolarDate(date);
const tamilDay = new Intl.NumberFormat('ta-IN').format(solarDate.day);
        const tithiText = t ? getTamilTithi(t) : '';
        const nakItem = dp.nakshatras?.[0];
        const nakText = nakItem
          ? (tamilNakshatra[nakItem.name] || nakItem.tamilName || nakItem.name || '')
          : '';

        grid.innerHTML += `<button data-month-day="${day}" style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:3px;min-width:0;min-height:0;height:95px;min-height:95px;aspect-ratio:auto;padding:5px 2px;justify-content:flex-start;gap:4px;border:1px solid ${chosen?'#d7a52c':today?'#2874b9':'#d7dce5'};border-radius:6px;background:${chosen?'linear-gradient(145deg,#fff0bd,#e8bd55)':today?'#e7f3ff':'#fff'};color:#173653;font-weight:bold;box-shadow:${chosen?'0 0 0 2px #d7a52c55':'0 1px 3px #102b4610'};overflow:hidden">
          <span style="font-size:20px;line-height:1">${day}</span>
          <span style="font-size:11px;color:#a06b19;line-height:1.1">${tamilDay}</span>
          ${solarDate.day === 1 ? '<span style="font-size:8px;color:#1764a0;font-weight:800">' + solarDate.month + '</span>' : ''}
          <span style="font-size:8px;font-weight:700;line-height:1.2;max-width:100%;height:25px;overflow:hidden;overflow-wrap:anywhere;word-break:break-word;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;color:#8b3026">${tithiText}</span>
          <span style="font-size:8px;font-weight:600;line-height:1.2;max-width:100%;height:25px;overflow:hidden;overflow-wrap:anywhere;word-break:break-word;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;color:#245c43">${nakText}</span>
          ${mark ? `<span style="position:absolute;top:1px;right:2px;font-size:11px">${mark}</span>` : ''}
        </button>`;
      }

      grid.querySelectorAll('[data-month-day]').forEach(btn => btn.onclick = () => {
        const date = new Date(y,m,Number(btn.dataset.monthDay),12);
        const data = getPanchangam(date, new Observer(lat,lon,6), {timezoneOffset:330});
        const tamilName = (arr, translate) => {
          const item = arr?.[0];
          return item ? translate(item) : 'தகவல் இல்லை';
        };
        const solarDate = getTamilSolarDate(date);
        const tamilSolarDate = `${solarDate.month} ${solarDate.day}`;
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

  if (!window.history.state?.rasiPopup) {
    window.history.pushState({ rasiPopup: true }, '', window.location.href);
  }

  document.getElementById('closeRasi').onclick = () => {
    popup.remove();
    if (window.history.state?.rasiPopup) {
      window.history.back();
    }
  };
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

// தினசரி காலை 6 மணி பஞ்சாங்க அறிவிப்புகள்
async function setupDailyPanchangamNotifications() {
  if (!Capacitor.isNativePlatform()) return;

  try {
    let permission = await LocalNotifications.checkPermissions();

    if (permission.display !== 'granted') {
      permission = await LocalNotifications.requestPermissions();
    }

    if (permission.display !== 'granted') {
      console.warn('Notification permission not granted');
      return;
    }

    await LocalNotifications.createChannel({
      id: 'daily-panchangam',
      name: 'தினசரி பஞ்சாங்க அறிவிப்பு',
      description: 'தினமும் காலை 6 மணிக்கு தமிழ் பஞ்சாங்கம்',
      importance: 4,
      vibration: true
    });

    const lat = window.spiritualCalendarData?.latitude ?? 11.9401;
    const lon = window.spiritualCalendarData?.longitude ?? 79.4861;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const rangeStart = new Date(today);
    rangeStart.setDate(rangeStart.getDate() - 40);

    const rangeEnd = new Date(today);
    rangeEnd.setDate(rangeEnd.getDate() + 31);

    const sankrantis = findSankrantisInRange(rangeStart, rangeEnd);

    const monthNames = [
      'சித்திரை', 'வைகாசி', 'ஆனி', 'ஆடி',
      'ஆவணி', 'புரட்டாசி', 'ஐப்பசி', 'கார்த்திகை',
      'மார்கழி', 'தை', 'மாசி', 'பங்குனி'
    ];

    const monthStarts = sankrantis.map(item => {
      const local = new Date(item.exactTime.getTime() + 330 * 60000);

      const ingressDate = new Date(
        local.getUTCFullYear(),
        local.getUTCMonth(),
        local.getUTCDate(),
        12
      );

      const ingressP = getPanchangam(
        ingressDate,
        new Observer(lat, lon, 6),
        { timezoneOffset: 330 }
      );

      let startKey = Date.UTC(
        local.getUTCFullYear(),
        local.getUTCMonth(),
        local.getUTCDate()
      );

      if (item.exactTime > new Date(ingressP.sunset)) {
        startKey += 86400000;
      }

      return { rashi: item.rashi, startKey };
    });

    const notifications = [];

    for (let i = 0; i < 30; i++) {
      const day = new Date(today);
      day.setDate(day.getDate() + i);

      const at = new Date(day);
      at.setHours(6, 0, 0, 0);

      if (at <= new Date()) continue;

      const p = getPanchangam(
        day,
        new Observer(lat, lon, 6),
        { timezoneOffset: 330 }
      );

      const checkTime = new Date(day);
      checkTime.setHours(6, 0, 0, 0);

      const tithi = p.tithis.find(item =>
        item.startTime.getTime() <= checkTime.getTime() &&
        checkTime.getTime() < item.endTime.getTime()
      ) || p.tithis[0];

      const nakshatra = p.nakshatras.find(item =>
        item.startTime.getTime() <= checkTime.getTime() &&
        checkTime.getTime() < item.endTime.getTime()
      ) || p.nakshatras[0];

      const dayKey = Date.UTC(
        day.getFullYear(),
        day.getMonth(),
        day.getDate()
      );

      const currentMonth = monthStarts
        .filter(item => item.startKey <= dayKey)
        .sort((a, b) => a.startKey - b.startKey)
        .at(-1);

      if (!currentMonth || !tithi || !nakshatra) continue;

      const tamilDate = Math.floor(
        (dayKey - currentMonth.startKey) / 86400000
      ) + 1;

      const englishDate = day.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });

      const tamilTithi = getTamilTithi(tithi);
      const tamilStar =
        tamilNakshatra[nakshatra.name] || nakshatra.name;

      const body =
        `ஆங்கில தேதி: ${englishDate}\n` +
        `தமிழ் தேதி: ${monthNames[currentMonth.rashi]} ${tamilDate}\n` +
        `திதி: ${tamilTithi}\n` +
        `நட்சத்திரம்: ${tamilStar}\n\n` +
        `இன்றைய நாள் நல்ல நாளாக அமையட்டும் 🌸\n` +
        `மேலும் தகவல் தெரிய ஆப் open செய்க`;

      const dateId = Number(
        `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, '0')}${String(day.getDate()).padStart(2, '0')}`
      );

      notifications.push({
        id: (dateId % 2000000000) + 1,
        title: '🪔 நட்சத்திரா காலண்டர்',
        body,
        channelId: 'daily-panchangam',
        schedule: {
          at,
          allowWhileIdle: true
        },
        isExactNotification: true
      });
    }

    if (!notifications.length) return;

    const pending = await LocalNotifications.getPending();
    const newIds = new Set(notifications.map(item => item.id));

    const oldIds = (pending.notifications || [])
      .filter(item => newIds.has(item.id))
      .map(item => ({ id: item.id }));

    if (oldIds.length) {
      await LocalNotifications.cancel({ notifications: oldIds });
    }

    await LocalNotifications.schedule({ notifications });

    console.log(
      'Daily Panchangam notifications scheduled:',
      notifications.length
    );

  } catch (error) {
    console.error('Daily notification setup error:', error);
  }
}

// Notification-ஐத் தொட்டால் App திறக்கும்
LocalNotifications.addListener(
  'localNotificationActionPerformed',
  () => {
    window.location.reload();
  }
);

// App தொடங்கியதும் அனுமதி பெற்று அறிவிப்புகளை அமைத்தல்
setupDailyPanchangamNotifications();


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
    document.querySelectorAll('#marriagePage, #kundliPage, #rasiPage, #dailyPanchangPage, #vastuDaysPage, #monthlyCalendarPage').forEach(el => {
      el.style.display = 'none';
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
        </div>
<h3 class="panchang-detail-title">🌸 நல்ல நேரம்</h3>
<div class="panchang-detail-grid panchang-time-list">
  <article class="panchang-detail-card"><span class="panchang-detail-label">காலை</span><strong class="panchang-detail-value">${(d.times?.['நல்ல நேரம்'] || '').split('|')[0]?.replace('காலை','').trim() || '-'}</strong></article>
  <article class="panchang-detail-card"><span class="panchang-detail-label">மாலை</span><strong class="panchang-detail-value">${(d.times?.['நல்ல நேரம்'] || '').split('|')[1]?.replace('மாலை','').trim() || '-'}</strong></article>
</div>
<h3 class="panchang-detail-title">🌼 கௌரி நல்ல நேரம்</h3>
<div class="panchang-detail-grid panchang-time-list">
  ${(d.gowri || []).map((t,i) => `<article class="panchang-detail-card"><span class="panchang-detail-label">${i === 0 ? 'காலை' : 'மாலை'}</span><strong class="panchang-detail-value">${t}</strong></article>`).join('')}
</div>` },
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
      title: 'மனையடி சாஸ்திரம்',
      content: `<h3>🏠 மனையடி சாஸ்திர அட்டவணை</h3>
        <p>6 அடி முதல் 100 அடி வரையிலான அட்டவணை</p>
        <div style="overflow-x:auto;margin-top:14px">
          <table style="width:100%;border-collapse:collapse;background:#fff;color:#173522;font-size:15px">
            <thead><tr style="background:#174a37;color:#f5d77a">
              <th style="border:1px solid #d8b65e;padding:11px;width:75px">அடி</th>
              <th style="border:1px solid #d8b65e;padding:11px">அட்டவணை விவரம்</th>
            </tr></thead>
            <tbody>
              ${JSON.parse('[[6, "நன்மை உண்டாகும்."], [7, "துன்பம் ஏற்படும்."], [8, "காரிய அனுகூலம், லட்சுமி கடாட்சம் உண்டாகும்."], [9, "செல்வம் குறையும்."], [10, "பொன், பொருள் சேர்க்கை வீட்டில் எப்பொழுதும் உண்டாகும்."], [11, "தனம், பொருள் சேர்க்கையும், வாகன வசதிகளும் ஏற்படும்."], [12, "மக்கட்பேறு குறைபடுதல்."], [13, "ஆரோக்கியம் குறையும்."], [14, "அனைத்து பகையையும் சமாளிக்க நேரிடும்."], [15, "பொருளாதார சீர்குலைவு ஏற்படும்."], [16, "மிகுந்த செல்வம் உண்டாகும்."], [17, "சகலரையும் எதிர்த்து ஜெயிக்கும் நிலை உண்டாகும்."], [18, "செல்வம் குறைந்து போகும்."], [19, "தீய பலன்களே நேரிடும்."], [20, "ராஜயோகம் ஏற்படும்."], [21, "பசுக்களுடன் பால் பாக்கியம்."], [22, "மகிழ்ச்சி, எதிரியும் அஞ்சுவான்."], [23, "ஆரோக்கியம் குறைபடுதல்."], [24, "மத்திம பலன்கள்."], [25, "செல்வம் குறையும்."], [26, "சுகபோக, யோக வாழ்க்கை கிடைக்கும்."], [27, "மிகுந்த செல்வம் உண்டாகும்."], [28, "செளபாக்கியம் கிடைக்கும்."], [29, "உறவினர்களின் ஆதரவு கிடைக்கும்."], [30, "லட்சுமி கடாட்சம் பெற்று வாழ்வார்."], [31, "தெய்வ கடாட்சம் வீட்டில் உண்டு. சகல போக சுகங்களும் கிடைக்கும்."], [32, "மஹா விஷ்ணுவின் அருள் கிடைக்கப் பெறுவீர்கள்."], [33, "பொன், பொருள், யோகம் சித்தியாகும்."], [34, "வாழ்க்கை கசந்துவிடும்."], [35, "தெய்வீக கடாட்சம் உண்டாகும்."], [36, "அரசனுக்கு நிகரான வாழ்க்கை அமையும்."], [37, "சுகம் உண்டாகும்."], [38, "கெட்ட சக்திகளின் உறைவிடம்."], [39, "இன்பமும், செல்வமும் உண்டாகும்."], [40, "எதிரிகளால் தொல்லை ஏற்படும்."], [41, "செல்வம் பெருகும்."], [42, "லட்சுமி குடியிருப்பாள்."], [43, "தீங்கு ஏற்படும்."], [44, "துஷ்ட ஜந்துக்கள் மூலம் ஆபத்து நேரிடும்."], [45, "சிறப்பான புத்திர பாக்கியம் உண்டாகும்."], [46, "முன்னேற்றம் ஏற்படாது."], [47, "வறுமை உண்டாகும்."], [48, "நெருப்பால் ஆபத்து ஏற்படும்."], [49, "வறுமையும், நோயும் உண்டாகும்."], [50, "நற்பலன் உண்டாகும்."], [51, "வழக்கு விவகாரங்கள் தோன்றும்."], [52, "செல்வம் செழிக்கும்."], [53, "வீண் செலவு அதிகரிக்கும்."], [54, "லாபம் பெருகும்."], [55, "சுற்றத்தார் எதிரியாவார்."], [56, "நல்ல மக்கட்பேறு உண்டாகி சிறப்புடன் வாழும் யோகம் பிறக்கும்."], [57, "மக்கட் செல்வம் இல்லை."], [58, "விரோதம் உண்டாகும்."], [59, "மத்திம பலன்கள்."], [60, "செல்வம் சேரும், சிறப்பான வாழ்வு உண்டாகும்."], [61, "குடும்ப சீர்குலைவு ஏற்படும்."], [62, "வறுமை உண்டாகும்."], [63, "இருப்பு குறையும்."], [64, "அபிவிருத்தி உண்டாகும்."], [65, "பெண்களால் பிரச்சனை ஏற்படும்."], [66, "புத்திர பாக்கியம் உண்டாகும்."], [67, "மனதில் பய உணர்வு ஏற்படும்."], [68, "ஆயுதம், சுகம் சேர்க்கை உண்டாகும்."], [69, "ஆயுதம், அக்கினி, விஷம் இவற்றால் ஆபத்து."], [70, "அந்தியருக்கு பலன் தரும்."], [71, "கௌரவம் உயரும்."], [72, "பாக்கியம் உண்டாகும்."], [73, "அரசயோகம் உண்டாகும்."], [74, "அபிவிருத்தி ஏற்படும்."], [75, "சுகம் உண்டாகும்."], [76, "செல்வம் கரையும்."], [77, "எல்லாவிதமான வசதிகளும் அமையும்."], [78, "புத்திர பாக்கியம் குறைவு."], [79, "கால்நடைகள் அபிவிருத்தி உண்டாகும்."], [80, "லட்சுமி கடாட்சம் ஏற்படும்."], [81, "உரிமையாளர் எதிர்பாராத கண்டத்தை அடைவர்."], [82, "நெருப்பு மற்றும் இயற்கை பேரழிவுகளால் ஆபத்து நேரிடும்."], [83, "வாழ்க்கை சீர்குலையும், நிம்மதி போய்விடும்."], [84, "சகல பாக்கியம் கிடைக்கும்."], [85, "சகல ஐஸ்வர்யமும் பெற்று வாழ்வர்."], [86, "வறுமை, பிணி வந்தடையும்."], [87, "செல்வச் செழிப்பு உண்டாகும், புகழ் சேரும்."], [88, "செளபாக்கிய வாழ்க்கை அமையும்."], [89, "பொன், பொருள் போக வாழ்க்கை ஏற்படும்."], [90, "சகல வாழ்க்கை வசதிகளும் உண்டாகும்."], [91, "கல்விமானால் சிறப்படையலாம்."], [92, "அஷ்ட ஐஸ்வர்யங்கள் சேரும்."], [93, "பல தேசங்கள் சென்று வாழ்வார்கள்."], [94, "அந்நிய தேசம் போவார்."], [95, "வளமான வாழ்க்கை, மக்கட்பேறு கிடைக்கும்."], [96, "பிற தேசம் செல்வார்."], [97, "தொழில், உத்தியோக உயர்வு உண்டு."], [98, "பல தேசங்கள் செல்வர்."], [99, "அரச போகம் உண்டாகும்."], [100, "இறைவன் அருள் கிடைக்கும்."]]').map(([feet, detail]) => `
                <tr>
                  <td style="border:1px solid #b8a878;padding:10px;text-align:center;font-weight:bold">${feet} அடி</td>
                  <td style="border:1px solid #b8a878;padding:10px;line-height:1.7">${detail}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <p style="font-size:12px;color:#f5d77a;margin-top:14px">குறிப்பு: இது பாரம்பரிய மனையடி சாஸ்திர அட்டவணை.</p>`
    },
    {
      title: 'சுப முகூர்த்தம்',
      content: `
        <h3><img src="/assets/spiritual-icons/thiruneeru-thali.png" style="width:32px;height:32px;object-fit:contain;vertical-align:middle"> திருமண சுப முகூர்த்தம்</h3>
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
      title: 'பல்லி விழும் பலன்',
      content: `
      <h3>🦎 பல்லி விழும் பலன்</h3>
      <p>உடலில் பல்லி விழுந்த இடத்தைத் தேர்வு செய்து பாரம்பரிய நம்பிக்கை விளக்கத்தை அறியலாம்.</p>
      <label>உடல் பகுதி</label>
      <select id="palliBodyPart" style="width:100%;padding:13px;border:1px solid #d8b65e;border-radius:10px">
        ${["தலை","நெற்றி","கண்","காது","மூக்கு","முகம்","கழுத்து","தோள்","கை","மார்பு","வயிறு","முதுகு","இடுப்பு","தொடை","முழங்கால்","கால்","பாதம்"].map(x => `<option>${x}</option>`).join("")}
      </select>
      <label>உடலின் பக்கம்</label>
      <select id="palliSide" style="width:100%;padding:13px;border:1px solid #d8b65e;border-radius:10px">
        <option>வலது</option><option>இடது</option>
      </select>
      <label>பாலினம்</label>
      <select id="palliGender" style="width:100%;padding:13px;border:1px solid #d8b65e;border-radius:10px">
        <option>ஆண்</option><option>பெண்</option>
      </select>
      <button id="palliCalculate" style="width:100%;padding:14px;margin-top:18px;background:#d8b65e;color:#173522;border:0;border-radius:10px;font-weight:bold">பலன் காண்க</button>
      <div id="palliResults" style="margin-top:18px"></div>
      <p style="font-size:12px">குறிப்பு: இது பாரம்பரிய நம்பிக்கை மட்டுமே; அறிவியல் கணிப்பு அல்ல.</p>`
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
    ,
    {
      title: 'எண் கணிதம்',
      content: `
        <h3 style="text-align:center;color:#f5d77a">🔢 எண் கணிதக் கணிப்பான்</h3>
        <p>உங்கள் பிறந்த தேதியை உள்ளிட்டு பிறந்த எண் மற்றும் விதி எண்ணைக் கணக்கிடுங்கள்.</p>
        <label style="display:block;margin:16px 0 7px">பிறந்த தேதி</label>
        <input type="date" id="numerologyDob" style="width:100%;padding:14px;border:1px solid #d8b65e;border-radius:10px;font-size:16px">
        <button id="numerologyCalculate" style="width:100%;padding:14px;margin-top:16px;background:#d8b65e;color:#173522;border:0;border-radius:10px;font-weight:bold">எண் கணக்கிடுக</button>
        <div id="numerologyResults" style="margin-top:18px"></div>
        <p style="font-size:12px;margin-top:15px">குறிப்பு: எண் கணிதம் பாரம்பரிய நம்பிக்கையை அடிப்படையாகக் கொண்டது.</p>`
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
  ];

  if (index === 4) {
    const oldPage = document.getElementById('spiritualDetailPage');
    oldPage?.remove();

    const page = document.createElement('section');
    page.id = 'spiritualDetailPage';
    page.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow-y:auto;background:#fffdf5;color:#173522;padding:20px';
    page.innerHTML = `
      <h2 style="text-align:center;color:#173522;font-size:26px;font-weight:900">📅 முக்கிய தினங்கள்</h2>
      <div style="display:grid;gap:14px;margin-top:24px">
        ${[
          ['🏛️','அரசு விடுமுறை நாட்கள்','government'],
          ['🎉','பண்டிகை நாட்கள்','festival'],
          ['<img src="/assets/spiritual-icons/thiruneeru-thali.png" style="width:30px;height:30px;object-fit:contain;vertical-align:middle">','முகூர்த்த நாட்கள்','muhurtham'],
          ['🪔','விரத நாட்கள்','viratham']
        ].map(([icon,name,key]) => `
          <button type="button" data-important-day="${key}" style="width:100%;padding:20px;text-align:left;background:linear-gradient(90deg,#123e2c,#1c6345);color:#f5d77a;border:1px solid #d8b65e;border-radius:14px;font-size:19px;font-weight:bold">
            ${key === "muhurtham" ? '<img src="/assets/spiritual-icons/thiruneeru-thali.png" style="width:34px;height:34px;object-fit:contain;vertical-align:middle;margin-right:12px">' : icon}　${name}　　›
          </button>
        `).join('')}
      </div>
      <button id="spiritualHomeButton" style="width:100%;padding:14px;margin-top:24px;background:#d8b65e;color:#173522;border:0;border-radius:10px;font-weight:bold">← முகப்புக்குத் திரும்பு</button>
    `;
    document.body.appendChild(page);


    page.querySelector('#spiritualHomeButton').addEventListener('click', () => {
    page.remove();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
    page.querySelectorAll('[data-important-day]').forEach(button => {
      button.addEventListener('click', () => {
        const names = {
          government: 'அரசு விடுமுறை நாட்கள்',
          festival: 'பண்டிகை நாட்கள்',
          muhurtham: 'முகூர்த்த நாட்கள்',
          viratham: 'விரத நாட்கள்'
        };

        const key = button.dataset.importantDay;
        const months = ['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்'];
        const data = {
          government: {
            title:'அரசு விடுமுறை நாட்கள் – 2027',
            rows:[
              ['ஜனவரி','01','ஆங்கிலப் புத்தாண்டு'],['ஜனவரி','15','பொங்கல்'],['ஜனவரி','16','திருவள்ளுவர் நாள்'],['ஜனவரி','17','உழவர் திருநாள்'],['ஜனவரி','22','தைப்பூசம்'],['ஜனவரி','26','குடியரசு நாள்'],
              ['மார்ச்','10','ரம்ஜான்'],['மார்ச்','26','புனித வெள்ளி'],['ஏப்ரல்','01','வங்கிகள் ஆண்டு கணக்கு முடிவு'],['ஏப்ரல்','07','தெலுங்கு வருடப் பிறப்பு'],['ஏப்ரல்','14','தமிழ்ப் புத்தாண்டு / அம்பேத்கர் பிறந்த நாள்'],['ஏப்ரல்','19','மகாவீர் ஜெயந்தி'],
              ['மே','01','மே நாள்'],['மே','17','பக்ரீத்'],['ஜூன்','15','மொகரம்'],['ஆகஸ்ட்','15','சுதந்திர நாள் / மிலாதுன் நபி'],['ஆகஸ்ட்','25','கிருஷ்ண ஜெயந்தி'],['செப்டம்பர்','04','விநாயகர் சதுர்த்தி'],['அக்டோபர்','02','காந்தி ஜெயந்தி'],['அக்டோபர்','08','ஆயுத பூஜை'],['அக்டோபர்','09','விஜயதசமி'],['அக்டோபர்','28','தீபாவளி'],['டிசம்பர்','25','கிறிஸ்துமஸ்']
            ]
          },
          festival: {
            title:'பண்டிகை நாட்கள் – 2027',
            rows:[
              ['ஜனவரி','01','ஆங்கிலப் புத்தாண்டு'],['ஜனவரி','14','போகி'],['ஜனவரி','15','தைப்பொங்கல்'],['ஜனவரி','16','திருவள்ளுவர் நாள்'],['ஜனவரி','17','உழவர் திருநாள்'],['ஜனவரி','22','தைப்பூசம்'],
              ['பிப்ரவரி','06','தை அமாவாசை'],['மார்ச்','06','மகா சிவராத்திரி'],['மார்ச்','15','காரடையான் நோன்பு'],['ஏப்ரல்','14','தமிழ்ப் புத்தாண்டு'],['ஆகஸ்ட்','13','வரலட்சுமி விரதம்'],['ஆகஸ்ட்','25','கிருஷ்ண ஜெயந்தி'],['செப்டம்பர்','04','விநாயகர் சதுர்த்தி'],['செப்டம்பர்','30','நவராத்திரி தொடக்கம்'],['அக்டோபர்','08','ஆயுத பூஜை'],['அக்டோபர்','09','விஜயதசமி'],['அக்டோபர்','28','தீபாவளி'],['நவம்பர்','04','சூரசம்ஹாரம்'],['டிசம்பர்','11','கார்த்திகை தீபம்'],['டிசம்பர்','25','கிறிஸ்துமஸ்']
            ]
          },
          muhurtham: {
            title:'சுப முகூர்த்த நாட்கள் – 2027',
            rows:[
              ['ஜனவரி','20, 28','சுப முகூர்த்தம்'],['பிப்ரவரி','08, 10, 11, 12, 18, 25, 26','சுப முகூர்த்தம்'],
              ['மார்ச்','04, 10, 11, 12, 15, 17, 18, 24, 25','சுப முகூர்த்தம்'],
              ['ஏப்ரல்','01, 04, 08, 11, 12, 18, 23, 25, 26','சுப முகூர்த்தம்'],
              ['மே','03, 09, 12, 16, 17, 23, 26, 27, 28','சுப முகூர்த்தம்'],
              ['ஜூன்','07, 10, 13, 14, 23, 24, 25','சுப முகூர்த்தம்'],
              ['ஜூலை','05, 07, 09, 14, 16','சுப முகூர்த்தம்'],
              ['ஆகஸ்ட்','20, 22, 23, 27, 29','சுப முகூர்த்தம்'],
              ['செப்டம்பர்','03, 05, 12, 13','சுப முகூர்த்தம்'],
              ['அக்டோபர்','20, 22, 27','சுப முகூர்த்தம்'],
              ['நவம்பர்','01, 05, 08, 10, 11, 12, 15, 18, 25','சுப முகூர்த்தம்'],
              ['டிசம்பர்','02, 05, 08, 09, 10','சுப முகூர்த்தம்']
            ]
          },
          viratham: {
            title:'விரத நாட்கள் – 2027',
            rows:[
              ['ஜனவரி','13','சஷ்டி'],['ஜனவரி','05, 20','பிரதோஷம்'],['ஜனவரி','03, 18','ஏகாதசி'],['ஜனவரி','25','சங்கடஹர சதுர்த்தி'],['ஜனவரி','18','கார்த்திகை'],
              ['பிப்ரவரி','12','சஷ்டி'],['பிப்ரவரி','03, 18','பிரதோஷம்'],['பிப்ரவரி','02, 17','ஏகாதசி'],['பிப்ரவரி','24','சங்கடஹர சதுர்த்தி'],['பிப்ரவரி','14','கார்த்திகை'],
              ['மார்ச்','13','சஷ்டி'],['மார்ச்','05, 20','பிரதோஷம்'],['மார்ச்','04, 18','ஏகாதசி'],['மார்ச்','25','சங்கடஹர சதுர்த்தி'],['மார்ச்','13','கார்த்திகை'],
              ['ஏப்ரல்','12','சஷ்டி'],['ஏப்ரல்','04, 18','பிரதோஷம்'],['ஏப்ரல்','02, 17','ஏகாதசி'],['ஏப்ரல்','24','சங்கடஹர சதுர்த்தி'],['ஏப்ரல்','09','கார்த்திகை'],
              ['மே','11','சஷ்டி'],['மே','04, 17','பிரதோஷம்'],['மே','02, 16','ஏகாதசி'],['மே','23','சங்கடஹர சதுர்த்தி'],['மே','07','கார்த்திகை'],
              ['ஜூன்','09','சஷ்டி'],['ஜூன்','02, 16','பிரதோஷம்'],['ஜூன்','01, 14, 30','ஏகாதசி'],['ஜூன்','22','சங்கடஹர சதுர்த்தி'],['ஜூன்','03','கார்த்திகை'],
              ['ஜூலை','08','சஷ்டி'],['ஜூலை','01, 15, 31','பிரதோஷம்'],['ஜூலை','14, 29','ஏகாதசி'],['ஜூலை','22','சங்கடஹர சதுர்த்தி'],['ஜூலை','01, 28','கார்த்திகை'],
              ['ஆகஸ்ட்','07','சஷ்டி'],['ஆகஸ்ட்','14, 29','பிரதோஷம்'],['ஆகஸ்ட்','12, 28','ஏகாதசி'],['ஆகஸ்ட்','20','சங்கடஹர சதுர்த்தி'],['ஆகஸ்ட்','24','கார்த்திகை'],
              ['செப்டம்பர்','05','சஷ்டி'],['செப்டம்பர்','13, 27','பிரதோஷம்'],['செப்டம்பர்','11, 26','ஏகாதசி'],['செப்டம்பர்','19','சங்கடஹர சதுர்த்தி'],['செப்டம்பர்','21','கார்த்திகை'],
              ['அக்டோபர்','05','சஷ்டி'],['அக்டோபர்','12, 27','பிரதோஷம்'],['அக்டோபர்','11, 25','ஏகாதசி'],['அக்டோபர்','18','சங்கடஹர சதுர்த்தி'],['அக்டோபர்','18','கார்த்திகை'],
              ['நவம்பர்','04','சஷ்டி'],['நவம்பர்','11, 25','பிரதோஷம்'],['நவம்பர்','10, 24','ஏகாதசி'],['நவம்பர்','17','சங்கடஹர சதுர்த்தி'],['நவம்பர்','14','கார்த்திகை'],
              ['டிசம்பர்','03','சஷ்டி'],['டிசம்பர்','11, 25','பிரதோஷம்'],['டிசம்பர்','09, 23','ஏகாதசி'],['டிசம்பர்','16','சங்கடஹர சதுர்த்தி'],['டிசம்பர்','11','கார்த்திகை']
            ]
          }
        };
        const selected = data[key];
        if (!selected) return;
        const detail = document.createElement('div');
        detail.id = 'importantDayDetail';
        detail.style.cssText = 'position:fixed;inset:0;z-index:10000;overflow-y:auto;background:#062b1c;color:#f5d77a;padding:24px';
        detail.innerHTML = `
          <h2 style="text-align:center;font-size:25px;margin:12px 0 24px">${selected.title}</h2>
          <div style="display:grid;gap:12px">
            ${selected.rows.map(([month,dates,label]) => `
              <article style="padding:15px 18px;background:linear-gradient(90deg,#123e2c,#1c6345);border:1px solid #d8b65e;border-radius:12px;display:grid;grid-template-columns:105px 1fr;gap:10px;align-items:center">
                <strong style="font-size:17px">${month}</strong>
                <div style="color:#fff;font-size:16px"><b style="color:#f5d77a">${dates}</b><div style="font-size:13px;margin-top:4px">${label}</div></div>
              </article>
            `).join('')}
          </div>
          <p style="font-size:12px;line-height:1.7;margin-top:20px;color:#fff">குறிப்பு: 2027 வெளியிடப்பட்ட நாள்காட்டி / பஞ்சாங்கப் பட்டியல்களின் அடிப்படையில். உள்ளூர் மரபு, திதி நேரம் மற்றும் குடும்ப வழக்கத்தின்படி மாறுபாடுகள் இருக்கலாம்.</p>
          <button style="width:100%;padding:15px;margin-top:18px;background:linear-gradient(90deg,#f8e6a5,#c89b38);color:#173522;border:0;border-radius:12px;font-size:17px;font-weight:bold">← முக்கிய தினங்களுக்குத் திரும்பு</button>
        `;
        document.body.appendChild(detail);
        detail.querySelector('button').addEventListener('click', () => detail.remove());

      });
    });
    return;
  }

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

    if (index === 12) {
      const dobInput = page.querySelector('#numerologyDob');
      const calculateButton = page.querySelector('#numerologyCalculate');
      const results = page.querySelector('#numerologyResults');

      calculateButton.addEventListener('click', () => {
        if (!dobInput.value) {
          results.innerHTML = '<p style="color:#ffe28a">பிறந்த தேதியைத் தேர்வு செய்யவும்.</p>';
          return;
        }

        const reduceNumber = value => {
          while (value > 9) {
            value = String(value).split('').reduce((sum, digit) => sum + Number(digit), 0);
          }
          return value;
        };

        const [year, month, day] = dobInput.value.split('-').map(Number);
        const birthNumber = reduceNumber(day);
        const destinyNumber = reduceNumber(
          String(year).split('').concat(String(month).split(''), String(day).split(''))
            .reduce((sum, digit) => sum + Number(digit), 0)
        );

        const meanings = {
          1: 'தலைமைப் பண்பு, தன்னம்பிக்கை, சுய முயற்சி.',
          2: 'அன்பு, ஒத்துழைப்பு, கற்பனைத் திறன்.',
          3: 'படைப்பாற்றல், பேச்சுத் திறன், அறிவு.',
          4: 'ஒழுக்கம், திட்டமிடல், கடின உழைப்பு.',
          5: 'தகவல் தொடர்பு, மாற்றங்களை ஏற்கும் திறன்.',
          6: 'குடும்பப் பாசம், பொறுப்பு, கலை ரசனை.',
          7: 'ஆராய்ச்சி, ஆன்மிகச் சிந்தனை, ஆழ்ந்த அறிவு.',
          8: 'நிர்வாகம், பொறுமை, இலக்கை நோக்கிய உழைப்பு.',
          9: 'துணிவு, மனிதநேயம், சேவை மனப்பான்மை.'
        };

        results.innerHTML = `
          <div style="padding:16px;margin-top:12px;background:#174a37;border:1px solid #d8b65e;border-radius:12px;color:white">
            <h3 style="color:#f5d77a;text-align:center">✨ உங்கள் எண் கணிதப் பலன்</h3>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center;margin:15px 0">
              <div style="padding:15px;background:#103d2b;border-radius:10px">
                <small>பிறந்த எண்</small>
                <div style="font-size:35px;color:#f5d77a;font-weight:bold">${birthNumber}</div>
              </div>
              <div style="padding:15px;background:#103d2b;border-radius:10px">
                <small>விதி எண்</small>
                <div style="font-size:35px;color:#f5d77a;font-weight:bold">${destinyNumber}</div>
              </div>
            </div>
            <p><b style="color:#f5d77a">பிறந்த எண் ${birthNumber}:</b> ${meanings[birthNumber]}</p>
            <p><b style="color:#f5d77a">விதி எண் ${destinyNumber}:</b> ${meanings[destinyNumber]}</p>
          </div>`;
      });
    }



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

  if (index === 13) {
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
                  <strong style="color:#e77b28;font-size:20px"><img src="/assets/spiritual-icons/thiruneeru-thali.png" style="width:30px;height:30px;object-fit:contain;vertical-align:middle;margin-right:8px"> திருமண முகூர்த்த நாள்</strong>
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



  if (index === 8) {
    const partInput = page.querySelector("#palliBodyPart");
    const sideInput = page.querySelector("#palliSide");
    const genderInput = page.querySelector("#palliGender");
    const results = page.querySelector("#palliResults");

    const data = {
      "ஆண்": [
        ["கழுத்து","வலது","பகை அல்லது கருத்து வேறுபாடு ஏற்படலாம்."],
        ["கழுத்து","இடது","காரிய வெற்றி கிடைக்கும்."],
        ["தோள்","வலது","ஆரோக்கியம் உண்டாகும்."],
        ["தோள்","இடது","சத்ரு தொடர்பான சிக்கல் ஏற்படலாம்."],
        ["தலை","*","பிரச்சினைகள் ஏற்படலாம்."],
        ["உச்சந்தலை","*","மரண பயம் ஏற்படலாம்."],
        ["முகம்","*","எதிர்பாராத செல்வம் வந்து சேரும்."],
        ["கண்","இடது","நல்ல செய்தி கிடைக்கும்."],
        ["கண்","வலது","எடுத்த காரியம் தோல்வியடையலாம்."],
        ["நெற்றி","*","அன்புக்குரியவர்களிடமிருந்து பிரியும் நிலை ஏற்படலாம்."],
        ["கன்னம்","வலது","மோசமான செய்தியைக் கேட்கலாம்."],
        ["காது","இடது","பணம் கிடைக்கும் யோகம் உண்டு."],
        ["மேல் உதடு","*","சண்டை அல்லது வாக்குவாதம் ஏற்படலாம்."],
        ["கீழ் உதடு","*","பணவரவு ஏற்படலாம்."],
        ["இரு உதடுகள்","*","மரணச் செய்தி வரும் எனக் கூறப்படுகிறது."],
        ["வாய்","*","உடல்நலம் பாதிக்கப்படலாம்."],
        ["பின்புறம்","இடது","வெற்றி அல்லது ஆதாயம் கிடைக்கலாம்."],
        ["மணிக்கட்டு","*","வீட்டை மாற்றியமைக்கும் அல்லது அழகுபடுத்தும் பணி நடைபெறலாம்."],
        ["கை","*","பண இழப்பு ஏற்படலாம்."],
        ["விரல்கள்","*","பழைய நண்பர்களைச் சந்திக்கும் வாய்ப்பு உண்டு."],
        ["கை","வலது","சிக்கல்களைச் சந்திக்கலாம்."],
        ["கை","இடது","அவமானம் ஏற்படலாம்."],
        ["தொடை","*","ஆடைகளை இழக்க நேரிடலாம்."],
        ["மீசை","*","கடினமான காலங்களைக் கடக்கலாம்."],
        ["பாதம்","*","சவாலான காலகட்டத்தை எதிர்கொள்ளலாம்."],
        ["பாதத்தின் பின்புறம்","*","பயணத்திற்குத் தயாராகுங்கள்."],
        ["கால் விரல்கள்","*","உடல்நலக் குறைவு ஏற்படலாம்."]
      ],
      "பெண்": [
        ["கழுத்து","வலது","பகை அல்லது கருத்து வேறுபாடு ஏற்படலாம்."],
        ["கழுத்து","இடது","காரிய வெற்றி கிடைக்கும்."],
        ["தோள்","வலது","ஆரோக்கியம் உண்டாகும்."],
        ["தோள்","இடது","சத்ரு தொடர்பான சிக்கல் ஏற்படலாம்."],
        ["தலை","*","மரண பயம் ஏற்படலாம் எனக் கூறப்படுகிறது."],
        ["தலைமுடி பின்னல்","*","நோய் குறித்த குழப்பம் ஏற்படலாம்."],
        ["கண்","இடது","கணவர் அல்லது காதலர் அன்பு செலுத்துவர்."],
        ["கண்","வலது","மன அழுத்தம் ஏற்படலாம்."],
        ["கன்னம்","வலது","ஆண் குழந்தைப் பிறக்கும் எனக் கூறப்படுகிறது."],
        ["காது","வலது","பொருளாதார ரீதியான லாபம் கிடைக்கலாம்."],
        ["மேல் உதடு","*","வாக்குவாதம் அல்லது சச்சரவு ஏற்படலாம்."],
        ["கீழ் உதடு","*","புதிய பொருள்கள் கிடைக்கலாம்."],
        ["இரு உதடுகள்","*","வாக்குவாதம் அல்லது சச்சரவு ஏற்படலாம்."],
        ["முதுகு","*","மரணச் செய்தி கேட்க நேரிடலாம் எனக் கூறப்படுகிறது."],
        ["நகங்கள்","*","மோதல் அல்லது சச்சரவு ஏற்படலாம்."],
        ["கைகள்","*","பொருளாதார ஆதாயம் கிடைக்கலாம்."],
        ["கை","இடது","மன அழுத்தம் ஏற்படலாம்."],
        ["விரல்கள்","*","புதிய ஆபரணங்கள் கிடைக்கலாம்."],
        ["கை","வலது","மகிழ்ச்சியான தருணங்கள் அமையலாம்."],
        ["தோள்பட்டை","*","ஆபரணங்கள் கிடைக்கலாம்."],
        ["தொடை","*","காதல் சார்ந்த சூழல் அமையலாம்."],
        ["முழங்கால்","*","அன்பும் பாசமும் கிடைக்கலாம்."],
        ["கணுக்கால்","*","சிக்கல் அல்லது சிரமம் ஏற்படலாம்."],
        ["கெண்டைக்கால்","*","வீட்டிற்கு விருந்தினர்கள் வரலாம்."],
        ["கால்","வலது","தோல்வி அல்லது பின்னடைவு ஏற்படலாம்."],
        ["கால் விரல்கள்","*","ஆண் குழந்தை பிறக்கும் எனக் கூறப்படுகிறது."]
      ]
    };

    const updateParts = () => {
      const rows = data[genderInput.value];
      const selected = partInput.value;
      const names = [...new Set([...rows.map(row => row[0]), "கழுத்து", "தோள்"])];
      partInput.innerHTML = names.map(name =>
        `<option value="${name}">${name}</option>`
      ).join("");
      if (names.includes(selected)) partInput.value = selected;
      updateSides();
    };

    const updateSides = () => {
      sideInput.innerHTML = `
        <option value="வலது">வலது</option>
        <option value="இடது">இடது</option>
      `;
      sideInput.disabled = false;
    };

    genderInput.addEventListener("change", updateParts);
    partInput.addEventListener("change", updateSides);
    updateParts();

    page.querySelector("#palliCalculate").addEventListener("click", () => {
      const gender = genderInput.value;
      const part = partInput.value;
      const side = sideInput.value;
      const match = data[gender].find(row =>
        row[0] === part && (row[1] === side || row[1] === "*")
      );

      results.innerHTML = `
        <div style="padding:16px;border:1px solid #d8b65e;border-radius:12px;background:#174a37;color:white;line-height:1.9">
          <h3 style="color:#f5d77a">🦎 பாரம்பரிய பல்லி விழும் பலன்</h3>
          <p><b>பாலினம்:</b> ${gender}</p>
          <p><b>உடல் பகுதி:</b> ${part}</p>
          <p><b>பக்கம்:</b> ${side === "*" ? "பொதுவானது" : side}</p>
          <p style="font-size:18px;color:#f5d77a"><b>பலன்:</b> ${match ? match[2] : "இந்தத் தேர்வுக்கான தகவல் இல்லை."}</p>
          
        </div>`;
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

  page.querySelector('#spiritualHomeButton').addEventListener('click', () => {
    page.remove();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});



// Browser Back + Android Mobile Back Button மற்றும் Back Gesture Navigation
function handleAppBack() {
  const importantDetail = document.getElementById('importantDayDetail');
  if (importantDetail) {
    importantDetail.remove();
    return true;
  }

  const detail = document.getElementById('spiritualDetailPage');
  if (detail) {
    const home = detail.querySelector('#spiritualHomeButton');
    if (home) home.click();
    else detail.remove();
    return true;
  }

  const monthPage = document.getElementById('monthlyCalendarPage');
  if (monthPage && getComputedStyle(monthPage).display !== 'none') {
    document.getElementById('monthlyCalendarBack')?.click();
    return true;
  }

  const visiblePage = [...document.querySelectorAll(
    '#marriagePage, #kundliPage, #rasiPage, #dailyPanchangPage, #vastuDaysPage'
  )].find(el => getComputedStyle(el).display !== 'none');

  if (visiblePage) {
    document.querySelector('[data-home-page]')?.click();
    return true;
  }
  return false;
}

if (!window.history.state?.appHome) {
  window.history.replaceState({ appHome: true }, '', window.location.href);
}

document.addEventListener('click', event => {
  const openPage = event.target.closest(
    '[data-open-page], [data-spiritual-page], [data-important-day], #monthlyCalendarToggle'
  );
  if (!openPage) return;
  setTimeout(() => {
    window.history.pushState({ appPage: true }, '', window.location.href);
  }, 0);
});

window.addEventListener('popstate', () => {
  const pdfReader = document.getElementById('agathiyarPdfReader');
  if (pdfReader && pdfReader.style.display !== 'none') {
    pdfReader.style.display = 'none';
    return;
  }

  const rasiPopup = document.getElementById('rasiPopup');
  if (rasiPopup) {
    rasiPopup.remove();
    return;
  }
  handleAppBack();
});

import('@capacitor/app').then(({ App: CapacitorApp }) => {
  CapacitorApp.addListener('backButton', () => {
    const pdfReader = document.getElementById('agathiyarPdfReader');
    if (pdfReader && pdfReader.style.display !== 'none') {
      pdfReader.style.display = 'none';
      if (window.history.state?.agathiyarReader) window.history.back();
      return;
    }
    if (!handleAppBack()) CapacitorApp.exitApp();
  });
}).catch(error => console.warn('Android Back Handler:', error));

// அகத்தியர் ஆன்மீக நூலகம் - PDF.js வாசிப்பான்
(() => {
  const books = [
    "அகத்தியர் 2000 பாகம் 1.pdf",
    "அகத்தியர் 2000 பாகம் 2.pdf",
    "அகத்தியர் 2000 பாகம் 3.pdf",
    "அகத்தியர் அருளிய அறுபத்தி நாலு சித்துக்கள்.pdf",
    "அகத்தியர் தைல முறைகள்.pdf",
    
    "அகத்தியர்_அந்தரங்க_தீட்சா_விதி.pdf",
    
    "அகத்தியர்_கற்ப_தீட்சை.pdf",
    
    "அகத்தியர்_பன்னிருகாண்டம்_இருநூறு.pdf",
    "அகத்தியர்_பன்னீராயிரம்_தொகுப்பு.pdf",
    "அகத்தியர்_பரிபூரணம்.pdf",
    
    "அகத்தியர்_பூரண_சூத்திரம்_இருநூற்றிப்பதினாறு_வேறு_பதிப்பு.pdf",
    
    
    "ஏழு_நூற்றொகுதி_கோரக்கர்.pdf",
    "கோரக்கர் அருளிய ரவிமேகலை 75.pdf"
  ];

  let pdfjsPromise;
  const getPdfJs = async () => {
    if (!pdfjsPromise) {
      pdfjsPromise = Promise.all([
        import("pdfjs-dist"),
        import("pdfjs-dist/build/pdf.worker.min.mjs?url")
      ]).then(([pdfjs, worker]) => {
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        return pdfjs;
      });
    }
    return pdfjsPromise;
  };

  const renderLibrary = () => {
    const list = document.getElementById("agathiyarBookList");
    if (!list || list.dataset.ready) return;
    list.dataset.ready = "true";

    const draw = query => {
      const filtered = books.filter(file =>
        file.replaceAll("_", " ").toLowerCase().includes(query.toLowerCase())
      );
      list.innerHTML = filtered.length ? filtered.map(file => `
        <article style="padding:15px 10px;text-align:center;background:linear-gradient(145deg,#fff9e8,#f2dfae);border:1px solid #d8b65e;border-radius:13px;color:#173522;box-shadow:0 3px 8px #10271955">
          <div style="font-size:46px;margin-bottom:12px;filter:drop-shadow(0 4px 5px #8b6b25)">📚</div>
          <h3 style="font-size:14px;line-height:1.6;min-height:48px;margin:5px 0 10px">${file.replace(/\.pdf$/i,"").replaceAll("_"," ")}</h3>
          <button type="button" data-library-file="${encodeURIComponent(file)}" style="width:100%;padding:10px;background:#174a37;color:#f5d77a;border:1px solid #d8b65e;border-radius:9px;font-weight:bold">📖 படிக்க</button>
        </article>
      `).join("") : '<p style="grid-column:1/-1;text-align:center">புத்தகம் கிடைக்கவில்லை.</p>';
    };

    draw("");
  
  };

  const openReader = async encodedFile => {
    const file = decodeURIComponent(encodedFile);
    let viewer = document.getElementById("agathiyarPdfReader");

    if (!viewer) {
      viewer = document.createElement("div");
      viewer.id = "agathiyarPdfReader";
      viewer.style.cssText = "position:fixed;inset:0;z-index:100000;background:#102719;display:none;flex-direction:column;padding:8px;box-sizing:border-box";
      viewer.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px;color:#f5d77a">
          <strong>📚 நூல் வாசிப்பு</strong>
          <button type="button" id="closeAgathiyarReader" style="padding:9px 14px;background:#d8b65e;color:#173522;border:0;border-radius:8px;font-weight:bold">✕ மூடு</button>
        </div>
        <div style="display:flex;align-items:center;justify-content:center;gap:12px;padding:8px;background:#24563d;border-radius:8px">
          <button id="pdfPrev" style="padding:8px 13px">◀ முந்தைய</button>
          <span id="pdfPageInfo" style="color:white">பக்கம் -</span>
          <button id="pdfNext" style="padding:8px 13px">அடுத்தது ▶</button>
        </div>
        <div id="pdfStatus" style="color:#f5d77a;text-align:center;padding:8px">PDF ஏற்றப்படுகிறது...</div>
        <div id="pdfCanvasArea" style="flex:1;overflow:auto;text-align:center;background:#e8e8e8;border-radius:8px;padding:8px">
          <canvas id="agathiyarPdfCanvas" style="max-width:100%;height:auto;background:white;box-shadow:0 2px 8px #555"></canvas>
        </div>`;
      document.body.appendChild(viewer);

      viewer.querySelector("#closeAgathiyarReader").addEventListener("click", () => {
        viewer.style.display = "none";
        if (window.history.state?.agathiyarReader) {
          window.history.back();
        }
      });
    }

    viewer.style.display = "flex";

    if (!window.history.state?.agathiyarReader) {
      window.history.pushState({ agathiyarReader: true }, "", window.location.href);
    }

    const status = viewer.querySelector("#pdfStatus");
    const canvas = viewer.querySelector("#agathiyarPdfCanvas");
    const ctx = canvas.getContext("2d");
    const info = viewer.querySelector("#pdfPageInfo");
    const prev = viewer.querySelector("#pdfPrev");
    const next = viewer.querySelector("#pdfNext");

    status.textContent = "PDF ஏற்றப்படுகிறது...";
    info.textContent = "பக்கம் -";

    try {
      const pdfjs = await getPdfJs();
      const pdf = await pdfjs.getDocument({
        url: "/books/" + encodeURIComponent(file)
      }).promise;

      let currentPage = 1;
      let renderTask = null;

      const showPage = async () => {
        if (renderTask) {
          try { renderTask.cancel(); } catch (_) {}
          renderTask = null;
        }

        status.textContent = "பக்கம் ஏற்றப்படுகிறது...";
        const page = await pdf.getPage(currentPage);
        const base = page.getViewport({ scale: 1 });
        const area = viewer.querySelector("#pdfCanvasArea");
        const scale = Math.min((area.clientWidth - 20) / base.width, 2);
        const viewport = page.getViewport({ scale: Math.max(scale, 0.5) });
        const ratio = window.devicePixelRatio || 1;

        canvas.width = Math.floor(viewport.width * ratio);
        canvas.height = Math.floor(viewport.height * ratio);
        canvas.style.width = Math.floor(viewport.width) + "px";
        canvas.style.height = Math.floor(viewport.height) + "px";
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        renderTask = page.render({ canvasContext: ctx, viewport });
        await renderTask.promise;

        info.textContent = `பக்கம் ${currentPage} / ${pdf.numPages}`;
        status.textContent = "";
        prev.disabled = currentPage <= 1;
        next.disabled = currentPage >= pdf.numPages;
      };

      prev.onclick = async () => {
        if (currentPage > 1) {
          currentPage--;
          await showPage();
        }
      };
      next.onclick = async () => {
        if (currentPage < pdf.numPages) {
          currentPage++;
          await showPage();
        }
      };

      await showPage();
    } catch (error) {
      console.error("PDF reader error:", error);
      status.textContent = "PDF பிழை: " + (error?.message || String(error));
    }
  };

  document.addEventListener("click", e => {
    const button = e.target.closest("[data-library-file]");
    if (button) openReader(button.dataset.libraryFile);
  });

  renderLibrary();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderLibrary, { once: true });
  }
})();


// ADMOB_TEST_BANNER_INITIALIZATION
async function startAdMobTestBanner() {
  if (!Capacitor.isNativePlatform()) return;

  try {
    console.log('[ADMOB] Starting consent check');
    let consent = await AdMob.requestConsentInfo();
    console.log('[ADMOB] Consent info:', JSON.stringify(consent));

    if (
      consent.isConsentFormAvailable &&
      consent.status === AdmobConsentStatus.REQUIRED
    ) {
      consent = await AdMob.showConsentForm();
    }

    console.log('[ADMOB] Consent result:', JSON.stringify(consent));
    if (!consent.canRequestAds) {
      console.warn('[ADMOB] Consent does not allow ad requests.');
      return;
    }

    console.log('[ADMOB] Initializing SDK');
    await AdMob.initialize({ initializeForTesting: true });
    console.log('[ADMOB] SDK initialized');

    await AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
      console.log('[ADMOB] BANNER LOADED SUCCESSFULLY');
    });

    await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, (error) => {
      console.error('[ADMOB] BANNER FAILED TO LOAD:', JSON.stringify(error));
    });

    await AdMob.showBanner({
      adId: 'ca-app-pub-3940256099942544/6300978111',
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 70,
      isTesting: true
    });

    console.log('AdMob test banner requested.');
  } catch (error) {
    console.error('[ADMOB] Banner error:', error);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startAdMobTestBanner, { once: true });
} else {
  startAdMobTestBanner();
}
