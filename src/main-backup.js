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
import { getPanchangam, Observer } from '@ishubhamx/panchangam-js'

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

function showCalendar(lat, lon, place) {
  try {
    const p = getPanchangam(
      new Date(),
      new Observer(lat, lon, 6),
      { timezoneOffset: 330 }
    )

    const currentTithi = p.tithis[0]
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

    app.innerHTML = `
      <header>
        <div class="brand">🪔 தமிழ் ஜோதிடம் 365</div>
        <div class="sub">உங்கள் தினசரி ஆன்மிக வழிகாட்டி</div>
      </header>
      <main>
        <section class="hero">
          <p>இன்றைய நாள்</p>
          <h1 id="today"></h1>
          <div>தமிழ் பஞ்சாங்கம்</div>
          <p>📍 ${place}</p>
          <button id="gpsButton">📍 இருப்பிடத்தைப் புதுப்பிக்க</button>
        </section>
        <h2>🌞 தினசரி பஞ்சாங்கம்</h2>
        <section class="grid">
          ${[
            ['தமிழ் மாதம்', tamilMasa[p.masa.index]],
            ['திதி', tamilTithi[currentTithi.name] || currentTithi.name],
            ['நட்சத்திரம்', tamilNakshatra[currentNakshatra.name] || currentNakshatra.name],
            ['பட்சம்', p.paksha === 'Shukla' ? 'சுக்ல பட்சம்' : 'கிருஷ்ண பட்சம்'],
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
          ].map(([name,value])=>`
          <article><small>${name}</small><h3>${value}</h3></article>`).join('')}
        </section>
        <h2>⏰ தினசரி நேரங்கள்</h2>
        <section class="grid">
          ${['சூரிய உதயம்','சூரிய அஸ்தமனம்','சந்திர உதயம்','சந்திர அஸ்தமனம்','நல்ல நேரம்','ராகு காலம்','எமகண்டம்','குளிகை'].map(x=>`
          <article><small>${x}</small><h3>${times[x] || 'கணக்கீடு தேவை'}</h3></article>`).join('')}
        </section>
        <h2>🔱 இன்றைய சிறப்புகள்</h2>
        <article>விரதம் • பண்டிகை • அமாவாசை • பௌர்ணமி • பிரதோஷம் • ஏகாதசி</article>
        <h2>♈ 12 ராசி பலன்கள்</h2>
        <section class="grid">
          ${['மேஷம்','ரிஷபம்','மிதுனம்','கடகம்','சிம்மம்','கன்னி','துலாம்','விருச்சிகம்','தனுசு','மகரம்','கும்பம்','மீனம்'].map((x,i)=>`
          <article class="rasi" onclick="alert('${x} ராசி பலன் தரவு இணைக்கப்பட வேண்டும்')">
          <h3>${['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'][i]} ${x}</h3>
          <small>தினசரி ராசி பலன் பார்க்க</small></article>`).join('')}
        </section>
      </main>
      <footer>தமிழ் ஜோதிடம் 365 • தினமும் புதுப்பிக்கப்படும்</footer>
    `

    document.querySelector('#today').textContent =
      new Intl.DateTimeFormat('ta-IN', {
        dateStyle: 'full',
        timeZone: 'Asia/Kolkata'
      }).format(new Date())

    document.querySelector('#gpsButton').onclick = getGPS

  } catch (error) {
    console.error(error)
    alert('பஞ்சாங்க கணக்கீட்டில் பிழை ஏற்பட்டது')
  }
}

function getGPS() {
  if (!navigator.geolocation) {
    alert('GPS வசதி கிடைக்கவில்லை. சென்னை இருப்பிடம் பயன்படுத்தப்படுகிறது.')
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
      alert('GPS அனுமதி கிடைக்கவில்லை. சென்னை இருப்பிடம் பயன்படுத்தப்படுகிறது.')
      showCalendar(13.0827, 80.2707, 'சென்னை (Default)')
    },
    { enableHighAccuracy: true, timeout: 15000 }
  )
}

showCalendar(13.0827, 80.2707, 'சென்னை (Default)')
