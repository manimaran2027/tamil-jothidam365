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

    const currentTithi = p.tithis[0]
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
        
<h2>🌞 தினசரி பஞ்சாங்கம்</h2>
        <section class="grid panchang-grid">
          ${[
            ['தமிழ் மாதம்', `${tamilMonthName}<br><small>${tamilDateNumber} ஆம் தேதி</small>`],
            ['திதி', tamilTithi[currentTithi.name] || currentTithi.name],
            ['பிறை', p.paksha === 'Shukla' ? '🌒 வளர்பிறை' : '🌘 தேய்பிறை'],
            ['நட்சத்திரம்', tamilNakshatra[currentNakshatra.name] || currentNakshatra.name],
            ['யோகம்', ({
              Variyana: 'வரியான்',
              Parigha: 'பரிகம்',
              Shiva: 'சிவம்',
              Siddha: 'சித்தம்'
            })[currentYoga.name] || currentYoga.name],
            ['கரணம்', ({
              Bava: 'பவம்',
              Balava: 'பாலவம்',
              Kaulava: 'கௌலவம்',
              Taitila: 'தைதுலம்',
              Gara: 'கரசை',
              Vanija: 'வணிசை',
              Vishti: 'பத்திரை',
              Shakuni: 'சகுனி',
              Chatushpada: 'சதுஷ்பாதம்',
              Naga: 'நாகம்',
              Kimstughna: 'கிம்ஸ்துக்னம்'
            })[p.karana] || p.karana],
            ['சந்திர ராசி', tamilRashi[p.moonRashi.index]],
            ['சூரிய ராசி', tamilRashi[p.sunRashi.index]]
          ].map(([name,value])=>{
            const icons = {
              'தமிழ் மாதம்':'🗓️',
              'திதி':'🌙',
              'பிறை':'🌘',
              'நட்சத்திரம்':'⭐',
              'பட்சம்':'☀️',
              'யோகம்':'🪷',
              'கரணம்':'🔱',
              'சந்திர ராசி':'🌜',
              'சூரிய ராசி':'☀️'
            };
            return `
          <article class="panchang-card">
            <div class="panchang-icon">${icons[name] || '✨'}</div>
            <small>${name}</small><h3>${value}</h3>
          </article>`
          }).join('')}
        </section>
        <h2>⏰ தினசரி நேரங்கள்</h2>
        <section class="grid">
          ${Object.entries({'சூரிய உதயம்':'🌅','சூரிய அஸ்தமனம்':'🌇','சந்திர உதயம்':'🌙','சந்திர அஸ்தமனம்':'🌜','நல்ல நேரம்':'✨','ராகு காலம்':'🐍','எமகண்டம்':'⏳','குளிகை':'🪔'}).map(([x,icon],i)=>`
          <article class="time-card time-${i}"><div class="time-icon">${icon}</div><small>${translateFestival(x)}</small><h3>${times[x] || 'கணக்கீடு தேவை'}</h3></article>`).join('')}
        </section>
        <h2>🌼 கௌரி நல்ல நேரம்</h2>
        <section class="grid">
          <article class="time-card">
            <div class="time-icon">🌼</div>
            <small>காலை • மாலை</small>
            <h3>${gowriGoodTimes.join('<br>')}</h3>
          </article>
        </section>
        <h2>🌙 12 ராசிகளுக்கான சந்திராஷ்டமம்</h2>
        <article>
          <small>தற்போதைய சந்திர ராசி: ${tamilRashi[p.moonRashi.index]}</small>
          <h3>சந்திராஷ்டமம் உள்ள ராசி: ${tamilRashi[(p.moonRashi.index + 5) % 12]}</h3>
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
              <h3>${tamilTithi[currentTithi.name] || currentTithi.name}</h3>
              <p>இன்றைக்கு இந்த நாளுக்கான தனிப்பட்ட பண்டிகைத் தகவல் இல்லை.</p>
            </article>`}
        </section>
        <h2>🙏 இன்றைய வழிபாடு</h2>
        <section class="grid">
          <article class="panchang-card" style="grid-column:1/-1;text-align:center;background:linear-gradient(135deg,#103d2b,#1d6848);color:white;">
            <div class="panchang-icon">🪔</div>
            <small style="color:#f5d76e;">இன்றைய கிழமை வழிபாடு</small>
            <h3 style="color:#f5d76e;">${dailyWorship[selectedDate.getDay()][0]}</h3>
            <p style="font-size:19px;font-weight:bold;">${dailyWorship[selectedDate.getDay()][1]}</p>
            <p>${dailyWorship[selectedDate.getDay()][2]}</p>
          </article>
        </section>
        <h2>♈ 12 ராசி பலன்கள்</h2>
        <section class="grid">
          ${['மேஷம்','ரிஷபம்','மிதுனம்','கடகம்','சிம்மம்','கன்னி','துலாம்','விருச்சிகம்','தனுசு','மகரம்','கும்பம்','மீனம்'].map((x,i)=>`
          <article class="rasi" onclick="showRasi(${i})">
          <h3>${['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'][i]} ${x}</h3><small>தினசரி ராசி பலன் பார்க்க</small></article>`).join('')}
        </section>
      

<section id="astrologyServices" style="margin:20px 0;padding:18px;background:#fffdf5;color:#173522;border-radius:18px;border:1px solid #d8b65e">
<h2 style="margin-bottom:18px">🔱 ஜோதிட சேவைகள்</h2>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px">
<button data-open-page="kundliPage" style="background:#263d75;color:white;border:0;border-radius:14px;padding:20px 8px;font-size:17px;font-weight:bold">
<div style="font-size:42px;margin-bottom:8px">🔱</div>ஜாதகம்
<small style="display:block;margin-top:6px">முழுமையான ஜாதகம்</small>
</button>
<button data-open-page="marriagePage" style="background:#a52d55;color:white;border:0;border-radius:14px;padding:20px 8px;font-size:17px;font-weight:bold">
<div style="font-size:42px;margin-bottom:8px">💞</div>திருமணப் பொருத்தம்
<small style="display:block;margin-top:6px">10 பொருத்தங்கள்</small>
</button>
</div>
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

    const nak = name =>
      tamilNakshatra[name] || name || '-';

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
      <div style="margin-top:18px;padding:14px;background:#fff;color:#183c29;border-radius:12px">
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
    document.querySelector('#astrologyServices').style.display = 'none';
    document.querySelector('#marriagePage').style.display = 'none';
    document.querySelector('#kundliPage').style.display = 'none';
    document.getElementById(openButton.dataset.openPage).style.display = 'block';
    return;
  }

  if (homeButton) {
    document.querySelector('#marriagePage').style.display = 'none';
    document.querySelector('#kundliPage').style.display = 'none';
    document.querySelector('#astrologyServices').style.display = 'block';
  }
});
