/* sv-weather.js - Weather service for Scent Viking v3.1.309 */
(function(){
var CACHE_KEY = 'sv_weather_cache';
var CACHE_TTL = 15 * 60 * 1000;
var WEATHER_TIMEOUT = 6500;
var FALLBACK_LOCATION = { name: 'Njarðvík', lat: 63.9809, lon: -22.5145 };
var weatherCache = null;

function logDebug(prefix, data) {
  var ts = new Date().toISOString();
  try {
    console.log('[SV Weather ' + ts + '] ' + prefix, JSON.stringify(data || {}));
  } catch(e) {
    console.log('[SV Weather ' + ts + '] ' + prefix);
  }
}

function readCache() {
  if (weatherCache) return weatherCache;
  try {
    var raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.ts && (Date.now() - parsed.ts < CACHE_TTL)) {
        weatherCache = parsed;
        return weatherCache;
      }
    }
  } catch(e) {}
  return null;
}

function writeCache(data) {
  data.ts = Date.now();
  weatherCache = data;
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch(e) {}
}

function weatherCodeInfo(code) {
  var map = {
    0: ['Clear', 'clear sky'],
    1: ['Clouds', 'mainly clear'],
    2: ['Clouds', 'partly cloudy'],
    3: ['Clouds', 'overcast clouds'],
    45: ['Fog', 'fog'],
    48: ['Fog', 'depositing rime fog'],
    51: ['Drizzle', 'light drizzle'],
    53: ['Drizzle', 'moderate drizzle'],
    55: ['Drizzle', 'dense drizzle'],
    61: ['Rain', 'slight rain'],
    63: ['Rain', 'moderate rain'],
    65: ['Rain', 'heavy rain'],
    71: ['Snow', 'slight snow'],
    73: ['Snow', 'moderate snow'],
    75: ['Snow', 'heavy snow'],
    80: ['Rain', 'slight rain showers'],
    81: ['Rain', 'moderate rain showers'],
    82: ['Rain', 'violent rain showers'],
    95: ['Thunderstorm', 'thunderstorm']
  };
  var item = map[Number(code)] || ['Unknown', 'current weather'];
  return { condition: item[0], description: item[1] };
}

function distanceKm(aLat, aLon, bLat, bLon) {
  var r = 6371;
  var dLat = (bLat - aLat) * Math.PI / 180;
  var dLon = (bLon - aLon) * Math.PI / 180;
  var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(aLat * Math.PI / 180) * Math.cos(bLat * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return r * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function formatLocationName(lat, lon) {
  var places = [
    { name: 'Njarðvík', lat: 63.9809, lon: -22.5145 },
    { name: 'Keflavík', lat: 64.0049, lon: -22.5624 },
    { name: 'Reykjavík', lat: 64.1466, lon: -21.9426 },
    { name: 'Akureyri', lat: 65.6885, lon: -18.1262 }
  ];
  var best = places.map(function(p){
    return { name: p.name, km: distanceKm(lat, lon, p.lat, p.lon) };
  }).sort(function(a, b){ return a.km - b.km; })[0];
  if (best && best.km < 60) return best.name;
  return Number(lat).toFixed(3) + ', ' + Number(lon).toFixed(3);
}

function svWeatherFetch(lat, lon, options) {
  options = options || {};
  var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(lat) +
    '&longitude=' + encodeURIComponent(lon) +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m' +
    '&wind_speed_unit=ms&timezone=auto';
  logDebug('fetch_start', { provider: 'Open-Meteo', lat:lat, lon:lon, url: url });
  return fetch(url)
    .then(function(r){
      logDebug('fetch_response', { provider: 'Open-Meteo', status: r.status, ok: r.ok });
      if (!r.ok) throw new Error('Weather fetch failed: ' + r.status);
      return r.json();
    })
    .then(function(data){
      var current = data && data.current;
      if (!current) throw new Error('Weather response missing current data');
      var info = weatherCodeInfo(current.weather_code);
      var w = {
        temp: Number(current.temperature_2m),
        feelsLike: Number(current.apparent_temperature),
        humidity: Number(current.relative_humidity_2m),
        windSpeed: Number(current.wind_speed_10m) || 0,
        windGust: Number(current.wind_gusts_10m) || 0,
        windDeg: Number(current.wind_direction_10m) || 0,
        condition: info.condition,
        description: info.description,
        icon: '',
        stationName: options.stationName || formatLocationName(Number(lat), Number(lon)),
        country: '',
        lat: lat,
        lon: lon,
        provider: 'Open-Meteo',
        timestamp: Date.now(),
        providerTime: current.time || '',
        fallbackLocation: !!options.fallbackLocation
      };
      logDebug('success', {
        lat: w.lat, lon: w.lon, provider: w.provider, station: w.stationName,
        rawWind: current.wind_speed_10m, rawGust: current.wind_gusts_10m,
        displayWind: w.windSpeed, displayGust: w.windGust,
        unit: 'm/s', temp: w.temp, condition: w.condition, ts: w.timestamp, providerTime: w.providerTime
      });
      writeCache(w);
      return w;
    })
    .catch(function(err){
      logDebug('fetch_catch', { error: err.message });
      var cached = readCache();
      if (cached) { logDebug('stale_cache_used', { ts: cached.ts, age: Date.now() - cached.ts }); return cached; }
      return null;
    });
}

function svWeatherFetchFallback(reason) {
  logDebug('fallback_location_used', {
    reason: reason || 'unknown',
    station: FALLBACK_LOCATION.name,
    lat: FALLBACK_LOCATION.lat,
    lon: FALLBACK_LOCATION.lon
  });
  return svWeatherFetch(FALLBACK_LOCATION.lat, FALLBACK_LOCATION.lon, {
    stationName: FALLBACK_LOCATION.name,
    fallbackLocation: true
  });
}

function svWeatherGetLocation() {
  return new Promise(function(resolve, reject){
    if (!navigator.geolocation) {
      logDebug('geolocation_unavailable', {});
      reject(new Error('Geolocation not available'));
      return;
    }
    logDebug('gps_request', { secureContext: window.isSecureContext, href: location.href });
    navigator.geolocation.getCurrentPosition(
      function(pos){
        logDebug('gps_ok', { lat: pos.coords.latitude, lon: pos.coords.longitude });
        resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      function(err){
        logDebug('gps_error', { code: err.code, message: err.message });
        reject(err);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 300000 }
    );
  });
}

function svWeatherLoad() {
  logDebug('weather_init_start', {});
  var cached = readCache();
  if (cached && cached.stationName) {
    logDebug('cache_hit', { station: cached.stationName, age: Date.now() - cached.ts });
    renderWeatherCard(cached);
    renderBestPicks(cached);
    return;
  }
  logDebug('no_cache', {});
  renderWeatherLoading();
  var finished = false;
  var timeout = setTimeout(function(){
    if (finished) return;
    logDebug('fallback_used', { reason: 'weather_timeout', timeoutMs: WEATHER_TIMEOUT });
    renderWeatherFallback('weather_timeout');
    renderFallbackPicks();
  }, WEATHER_TIMEOUT);
  svWeatherGetLocation()
    .then(function(coords){
      return svWeatherFetch(coords.lat, coords.lon);
    })
    .then(function(weather){
      finished = true;
      clearTimeout(timeout);
      if (weather) {
        renderWeatherCard(weather);
        renderBestPicks(weather);
      } else {
        renderWeatherFallback('empty_weather');
        renderFallbackPicks();
      }
    })
    .catch(function(err){
      logDebug('location_fail', { error: err && err.message ? err.message : 'unknown' });
      svWeatherFetchFallback(err && err.message ? err.message : 'location_fail')
        .then(function(weather){
          finished = true;
          clearTimeout(timeout);
          if (weather) {
            renderWeatherCard(weather);
            renderBestPicks(weather);
          } else {
            renderWeatherFallback('fallback_weather_failed');
            renderFallbackPicks();
          }
        })
        .catch(function(fallbackErr){
          finished = true;
          clearTimeout(timeout);
          logDebug('load_fail', { error: fallbackErr && fallbackErr.message ? fallbackErr.message : 'unknown' });
          renderWeatherFallback(fallbackErr && fallbackErr.message ? fallbackErr.message : 'load_fail');
          renderFallbackPicks();
        });
    });
}

window.svWeatherRefresh = function() {
  weatherCache = null;
  try { localStorage.removeItem(CACHE_KEY); } catch(e) {}
  renderWeatherLoading();
  var finished = false;
  var timeout = setTimeout(function(){
    if (finished) return;
    logDebug('fallback_used', { reason: 'refresh_timeout', timeoutMs: WEATHER_TIMEOUT });
    renderWeatherFallback('refresh_timeout');
    renderFallbackPicks();
  }, WEATHER_TIMEOUT);
  svWeatherGetLocation()
    .then(function(coords){ return svWeatherFetch(coords.lat, coords.lon); })
    .then(function(weather){
      finished = true;
      clearTimeout(timeout);
      if (weather) { renderWeatherCard(weather); renderBestPicks(weather); }
      else { renderWeatherFallback('empty_weather'); renderFallbackPicks(); }
    })
    .catch(function(err){
      logDebug('refresh_location_fail', { error: err && err.message ? err.message : 'unknown' });
      svWeatherFetchFallback(err && err.message ? err.message : 'refresh_location_fail')
        .then(function(weather){
          finished = true;
          clearTimeout(timeout);
          if (weather) { renderWeatherCard(weather); renderBestPicks(weather); }
          else { renderWeatherFallback('fallback_weather_failed'); renderFallbackPicks(); }
        })
        .catch(function(fallbackErr){
          finished = true;
          clearTimeout(timeout);
          logDebug('refresh_fail', { error: fallbackErr && fallbackErr.message ? fallbackErr.message : 'unknown' });
          renderWeatherFallback(fallbackErr && fallbackErr.message ? fallbackErr.message : 'refresh_fail');
          renderFallbackPicks();
        });
    });
};

function renderWeatherLoading() {
  var el = document.getElementById('svWeatherCard');
  if (!el) return;
  el.style.display = 'block';
  el.innerHTML =
    '<div class="svWtTop">' +
      '<div class="svWtPlace svWtDim">Finding local weather</div>' +
    '</div>' +
    '<div class="svWtMain">' +
      '<div class="svWtTemp svWtDim">--\u00b0</div>' +
      '<div class="svWtDesc svWtDim">Checking location...</div>' +
    '</div>';
}

function renderWeatherCard(w) {
  var el = document.getElementById('svWeatherCard');
  if (!el) return;
  if (!w) { renderWeatherFallback('empty_weather'); return; }
  logDebug('render_start', {
    lat: w.lat, lon: w.lon, provider: w.provider, station: w.stationName,
    rawWind: w.windSpeed, rawGust: w.windGust, displayedSpeed: w.windSpeed,
    timestamp: w.timestamp, providerTime: w.providerTime || '', fallbackLocation: !!w.fallbackLocation
  });
  var iconUrl = w.icon ? 'https://openweathermap.org/img/wn/' + w.icon + '@2x.png' : '';
  var chips = svWeatherReasonChips(w);
  var chipHtml = chips.length ? chips.map(function(c){ return '<span class="svWtChip">' + c + '</span>'; }).join('') : '';
  el.style.display = 'block';
  el.innerHTML =
    '<div class="svWtTop">' +
      '<div class="svWtPlace">' + esc(w.stationName) + '</div>' +
      '<button class="svWtRefresh" onclick="svWeatherRefresh()" aria-label="Refresh weather">\u21bb</button>' +
    '</div>' +
    '<div class="svWtMain">' +
      (iconUrl ? '<img class="svWtIcon" src="' + iconUrl + '" alt="' + esc(w.description) + '" loading="lazy">' : '') +
      '<div class="svWtTemp">' + Math.round(w.temp) + '\u00b0</div>' +
      '<div class="svWtDesc">' + esc(w.description) + '</div>' +
    '</div>' +
    '<div class="svWtMeta">' +
      '<span class="svWtMetaItem">\ud83d\udca8 ' + Number(w.windSpeed || 0).toFixed(1) + ' m/s</span>' +
      '<span class="svWtMetaItem">\ud83d\udca7 ' + Number(w.humidity || 0) + '%</span>' +
    '</div>' +
    (chipHtml ? '<div class="svWtChips">' + chipHtml + '</div>' : '');
}

function renderWeatherFallback(reason) {
  logDebug('fallback_used', { reason: reason || 'unknown' });
  var el = document.getElementById('svWeatherCard');
  if (!el) return;
  el.style.display = 'block';
  el.innerHTML =
    '<div class="svWtTop">' +
      '<div class="svWtPlace svWtDim">Weather unavailable</div>' +
      '<button class="svWtRefresh" onclick="svWeatherRefresh()" aria-label="Retry">\u21bb</button>' +
    '</div>' +
    '<div class="svWtMain">' +
      '<div class="svWtTemp svWtDim">--\u00b0</div>' +
      '<div class="svWtDesc svWtDim">Tap to retry</div>' +
    '</div>';
}

function findPerfumeByName(name) {
  try {
    var db = (typeof perfumes !== 'undefined' && perfumes) || window.perfumes || [];
    return db.find(function(p){ return p.name === name || p.shortName === name; }) || null;
  } catch(e) { return null; }
}

function getOwnedNames() {
  if (typeof window.readOwnedFast === 'function') {
    try { var list = window.readOwnedFast(); if (Array.isArray(list) && list.length) return list; } catch(e) {}
  }
  try {
    var raw = localStorage.getItem('sv_collection_v3');
    if (raw) { var parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; }
  } catch(e) {}
  return [];
}

function getOwnedPerfumes() {
  var names = getOwnedNames();
  return names.map(function(n){ return findPerfumeByName(n); }).filter(Boolean);
}

function svWeatherScoreFragrance(p, w) {
  if (!p || !w) return 50;
  var h = ((p.name || '') + ' ' + (p.notes || []).join(' ')).toLowerCase();
  var s = Number(p.strength) || 7;
  var temp = w.temp;
  var condition = (w.condition || '').toLowerCase();
  var score = 65;

  // Temperature preferences
  if (temp < 5) {
    // Cold - favor warm, spicy, woody, gourmand
    if (/vanilla|amber|woody|spicy|oud|leather|tobacco|incense|patchouli|cinnamon|benzoin|labdanum|saffron|nutmeg|cashmeran/i.test(h)) score += 12;
    if (/citrus|aquatic|ozonic|marine|fresh|calone|melon|cucumber/i.test(h)) score -= 8;
  } else if (temp < 12) {
    // Cool
    if (/vanilla|amber|woody|spicy|oud|leather|tobacco|incense|patchouli|cinnamon/i.test(h)) score += 8;
    if (/aquatic|ozonic|marine|calone/i.test(h)) score -= 4;
  } else if (temp < 20) {
    // Mild - versatile
    score += 3;
  } else {
    // Warm - favor fresh, citrus, aquatic
    if (/citrus|aquatic|ozonic|marine|fresh|bergamot|grapefruit|lemon|lime|mandarin|orange|neroli|calone|cucumber|melon|water/i.test(h)) score += 12;
    if (/vanilla|amber|oud|leather|tobacco|incense|cinnamon|benzoin|labdanum/i.test(h)) score -= 6;
  }

  // Rain
  if (/rain|drizzle|thunderstorm|drizle/i.test(condition)) {
    if (/fresh|citrus|aquatic|ozonic|marine|clean|linen|cotton/i.test(h)) score += 6;
  }

  // Wind
  if (w.windSpeed > 8) {
    if (s >= 8) score += 6;
    else score -= 4;
  }

  // Humidity
  if (w.humidity > 75) {
    if (/fresh|citrus|aquatic|ozonic|marine/iu.test(h)) score += 5;
    if (/gourmand|vanilla|sugar|caramel|honey/iu.test(h)) score -= 5;
  }

  // Snow
  if (/snow|sleet|ice/i.test(condition)) {
    if (/warm|amber|woody|spicy|vanilla|cashmeran/iu.test(h)) score += 8;
  }

  // Clear / Sunny
  if (/clear|sunny/i.test(condition)) {
    if (/citrus|fresh|aquatic|neroli|bergamot/iu.test(h)) score += 5;
  }

  return Math.max(40, Math.min(98, Math.round(score)));
}

function svWeatherReasonChips(w) {
  var chips = [];
  if (!w) return chips;
  var temp = w.temp;
  var condition = (w.condition || '').toLowerCase();

  if (temp < 0) chips.push('Freezing cold');
  else if (temp < 5) chips.push('Very cold');
  else if (temp < 10) chips.push('Cool weather');
  else if (temp < 15) chips.push('Mild weather');
  else if (temp < 22) chips.push('Warm weather');
  else chips.push('Hot weather');

  if (/rain|drizzle|thunderstorm/i.test(condition)) chips.push('Rain-friendly');
  if (/snow|sleet|ice/i.test(condition)) chips.push('Snowy scent');
  if (/clear|sunny/i.test(condition)) chips.push('Sunny day');
  if (/clouds|overcast|cloudy/i.test(condition)) chips.push('Cloudy day');
  if (/fog|mist|haze/i.test(condition)) chips.push('Misty conditions');

  if (w.windSpeed > 10) chips.push('Very windy');
  else if (w.windSpeed > 6) chips.push('Windy conditions');

  if (w.humidity > 80) chips.push('High humidity');
  else if (w.humidity < 30) chips.push('Low humidity');

  var hour = new Date().getHours();
  if (hour < 12) chips.push('Morning wear');
  else if (hour >= 18) chips.push('Evening wear');

  return chips.slice(0, 6);
}

function esc(s) {
  if (s == null) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function svOccasionReasonChips() {
  if (!svOccasionPref) return [];
  var m = { "gym":"Gym-friendly","office":"Office-safe","beach":"Beach-ready","wedding":"Wedding-appropriate","date":"Date night","nightout":"Night out","casual":"Casual wear","travel":"Travel-friendly" };
  return m[svOccasionPref] ? [m[svOccasionPref]] : [];
}

function renderOccasionChips(w) {
  var el = document.getElementById('svOccasionChips');
  if (!el) return;
  var CHIPS = [
    { k: "", label: "Auto" },
    { k: "gym", label: "Gym" },
    { k: "office", label: "Office" },
    { k: "beach", label: "Beach" },
    { k: "wedding", label: "Wedding" },
    { k: "date", label: "Date Night" },
    { k: "nightout", label: "Night Out" },
    { k: "casual", label: "Casual" },
    { k: "travel", label: "Travel" }
  ];
  el.style.display = 'block';
  el.innerHTML =
    '<div class="svWtSectionLabel">What are you wearing fragrance for?</div>' +
    '<div class="svWtOccasionWrap">' +
      CHIPS.map(function(o) {
        return '<button class="svWtOccasion' + (svOccasionPref === o.k ? ' active' : '') + '" data-sv-occasion="' + o.k + '">' + o.label + '</button>';
      }).join('') +
    '</div>';
  el.querySelectorAll('[data-sv-occasion]').forEach(function(btn){
    btn.addEventListener('click', function() {
      svSetOccasion(this.getAttribute('data-sv-occasion'));
    });
  });
}

function renderBestPicks(w) {
  renderBestFragranceToday(w);
  renderBestLayerToday(w);
  renderOccasionChips(w);
  renderWearToday(w);
}

function renderBestFragranceToday(w, preserveSuggestions) {
  var el = document.getElementById('svBestFragranceToday');
  if (!el) return;
  var owned = getOwnedPerfumes();

  if (owned.length < 1) {
    el.style.display = 'block';
    el.innerHTML =
      '<div class="svWtSectionLabel">\ud83c\udf3f Best Fragrance Today</div>' +
      '<div class="svWtEmpty">Add your first fragrance to My Collection to get a weather-matched pick.</div>' +
      '<button class="svWtAddBtn" onclick="svAddOpen()">+ Add Fragrance</button>';
    return;
  }

  if (!w) {
    el.style.display = 'block';
    if (!preserveSuggestions) svBuildFragSuggestions(owned, null);
    var sug = svFragSuggestions[svFragSuggestionIdx];
    if (!sug) { svBuildFragSuggestions(owned, null); sug = svFragSuggestions[0]; }
    var total = Math.min(5, svFragSuggestions.length);
    var counter = svFragSuggestionIdx + 1;
    var moreLeft = svFragSuggestionIdx < svFragSuggestions.length - 1;
    el.innerHTML =
      '<div class="svWtSectionLabel">\ud83c\udf3f Best Fragrance Today</div>' +
      '<div class="svWtPickCard">' +
        '<div class="svWtPickScore">' + sug.score + '</div>' +
        '<div class="svWtPickBody">' +
        '<div class="svWtPickName">' + esc(sug.p.name) + '</div>' +
        '<div class="svWtPickMeta">' + esc(sug.p.brand) + ' \u00b7 Strength ' + (sug.p.strength || 7) + '/10</div>' +
      '</div>' +
      '<div class="svWtPickSide"><button class="svWtRefreshBtn" onclick="svNextFragSuggestion()">\u21bb</button><div class="svWtRefreshCount">' + counter + ' of ' + total + '</div></div>' +
    '</div>' +
    '<button class="svWtWoreBtn" onclick="svTrackWoreFragrance(\'' + esc(sug.p.name) + '\')">Wore it</button>';
    return;
  }

  if (!preserveSuggestions) svBuildFragSuggestions(owned, w);
  var sug = svFragSuggestions[svFragSuggestionIdx];
  if (!sug) { svBuildFragSuggestions(owned, w); sug = svFragSuggestions[0]; }

  var chips = svWeatherReasonChips(w);
  var occChips = svOccasionReasonChips();
  var allChips = chips.concat(occChips);
  var chipHtml = allChips.length ? allChips.map(function(c){ return '<span class="svWtChip">' + c + '</span>'; }).join('') : '';
  var total = Math.min(5, svFragSuggestions.length);
  var counter = svFragSuggestionIdx + 1;

  el.style.display = 'block';
  el.innerHTML =
    '<div class="svWtSectionLabel">\ud83c\udf3f Best Fragrance Today</div>' +
    '<div class="svWtPickCard">' +
      '<div class="svWtPickScore">' + sug.score + '</div>' +
      '<div class="svWtPickBody">' +
        '<div class="svWtPickName">' + esc(sug.p.name) + '</div>' +
        '<div class="svWtPickMeta">' + esc(sug.p.brand) + ' \u00b7 Strength ' + (sug.p.strength || 7) + '/10</div>' +
        '<div class="svWtPickChips">' + chipHtml + '</div>' +
      '</div>' +
      '<div class="svWtPickSide"><button class="svWtRefreshBtn" onclick="svNextFragSuggestion()">\u21bb</button><div class="svWtRefreshCount">' + counter + ' of ' + total + '</div></div>' +
    '</div>' +
    '<button class="svWtWoreBtn" onclick="svTrackWoreFragrance(\'' + esc(sug.p.name) + '\')">Wore it</button>';
}

function svWeatherDnaPenalty(a, b) {
  if (!a || !b) return 0;
  if (typeof window.svIsDuplicate === "function" && window.svIsDuplicate(a, b)) return -98;
  if (a.brand !== b.brand) return 0;
  var norm = typeof window.svNormalizeName === "function" ? window.svNormalizeName : function(n){ return String(n||"").toLowerCase().replace(/\b(edp|eau de parfum|parfum|toilette|intense|ml|\d+ml|pure perfume)\b/g,'').replace(/\s+/g,' ').trim(); };
  var nameA = norm(a.shortName || a.name || '');
  var nameB = norm(b.shortName || b.name || '');
  if (nameA && nameB && a.name !== b.name && (nameA.indexOf(nameB) >= 0 || nameB.indexOf(nameA) >= 0)) return -30;
  return 0;
}

function svWeatherScorePair(a, b, w) {
  if (!a || !b) return 25;
  if ((typeof window.svIsDuplicate === "function" && window.svIsDuplicate(a, b)) || (a.name === b.name)) return 20;
  if (!w) return 50;
  var scoreA = svWeatherScoreFragrance(a, w);
  var scoreB = svWeatherScoreFragrance(b, w);
  var weatherAvg = Math.round((scoreA + scoreB) / 2);

  var notesA = (a.notes || []).map(function(n){ return n.toLowerCase(); });
  var notesB = (b.notes || []).map(function(n){ return n.toLowerCase(); });
  var shared = 0;
  notesA.forEach(function(n){ if (notesB.indexOf(n) >= 0) shared++; });
  var maxNotes = Math.max(notesA.length, notesB.length);
  var sharedRatio = maxNotes > 0 ? shared / maxNotes : 0;

  var strengthGap = Math.abs((a.strength || 7) - (b.strength || 7));
  var layerScore = 60;
  if (sharedRatio > 0.3) layerScore += 15;
  else if (sharedRatio > 0.15) layerScore += 8;
  else layerScore += 4;
  if (strengthGap <= 1) layerScore += 5;
  else if (strengthGap >= 4) layerScore -= 5;
  layerScore = Math.max(40, Math.min(95, layerScore));

  var finalScore = Math.round((weatherAvg * 0.55) + (layerScore * 0.45)) + svWeatherDnaPenalty(a, b);
  return Math.max(20, Math.min(98, finalScore));
}

function renderBestLayerToday(w, preserveSuggestions) {
  var el = document.getElementById('svBestLayerToday');
  if (!el) return;
  var owned = getOwnedPerfumes();

  if (owned.length < 2) {
    el.style.display = 'block';
    el.innerHTML =
      '<div class="svWtSectionLabel">\ud83e\udde4 Best Layer Today</div>' +
      '<div class="svWtEmpty">Need at least 2 fragrances in My Collection to suggest a layer.</div>' +
      '<button class="svWtAddBtn" onclick="svAddOpen()">+ Add Fragrances</button>';
    return;
  }

  if (!w) {
    el.style.display = 'block';
    if (!preserveSuggestions) svBuildLayerSuggestions(owned, null);
    var sug = svLayerSuggestions[svLayerSuggestionIdx];
    if (!sug) { svBuildLayerSuggestions(owned, null); sug = svLayerSuggestions[0]; }
    var total = Math.min(5, svLayerSuggestions.length);
    var counter = svLayerSuggestionIdx + 1;
    el.innerHTML =
      '<div class="svWtSectionLabel">\ud83e\udde4 Best Layer Today</div>' +
      '<div class="svWtPickCard">' +
        '<div class="svWtPickScore">' + sug.score + '</div>' +
        '<div class="svWtPickBody">' +
          '<div class="svWtPickName">' + esc(sug.a.name) + ' + ' + esc(sug.b.name) + '</div>' +
          '<div class="svWtPickMeta">' + (typeof svSprayRatio === 'function' ? svSprayRatio(sug.a, sug.b, sug.score) : 'Spray 1:1') + ' \u00b7 ' + esc(sug.a.brand) + ' &amp; ' + esc(sug.b.brand) + '</div>' +
        '</div>' +
        '<div class="svWtPickSide"><button class="svWtRefreshBtn" onclick="svNextLayerSuggestion()">\u21bb</button><div class="svWtRefreshCount">' + counter + ' of ' + total + '</div></div>' +
      '</div>' +
      '<button class="svWtWoreBtn" onclick="svTrackWoreLayer(\'' + esc(sug.a.name) + '\',\'' + esc(sug.b.name) + '\')">Wore it</button>';
    return;
  }

  if (!preserveSuggestions) svBuildLayerSuggestions(owned, w);
  var sug = svLayerSuggestions[svLayerSuggestionIdx];
  if (!sug) { svBuildLayerSuggestions(owned, w); sug = svLayerSuggestions[0]; }
  var hasStrong = false;
  if (sug.a && sug.b) {
    var snA = (sug.a.notes || []).map(function(n){ return n.toLowerCase(); });
    var snB = (sug.b.notes || []).map(function(n){ return n.toLowerCase(); });
    snA.concat(snB).forEach(function(n){ if (['vanilla','amber','oud','patchouli','leather','tobacco','incense'].indexOf(n) >= 0) hasStrong = true; });
  }

  var chips = svWeatherReasonChips(w);
  var occChips = svOccasionReasonChips();
  var allChips = chips.concat(occChips);
  var chipHtml = allChips.length ? allChips.map(function(c){ return '<span class="svWtChip">' + c + '</span>'; }).join('') : '';
  var ratio = typeof svSprayRatio === 'function' ? svSprayRatio(sug.a, sug.b, sug.score) : (hasStrong ? 'Stronger 1, softer 2' : 'Try 1:1');
  var placement = hasStrong ? 'Apply stronger first, then layer softer on top' : 'Spray both equally';
  var placementIcon = hasStrong ? '\u2b06\ufe0f' : '\u2696\ufe0f';
  var total = Math.min(5, svLayerSuggestions.length);
  var counter = svLayerSuggestionIdx + 1;

  el.style.display = 'block';
  el.innerHTML =
    '<div class="svWtSectionLabel">\ud83e\udde4 Best Layer Today</div>' +
    '<div class="svWtPickCard">' +
      '<div class="svWtPickScore">' + sug.score + '</div>' +
      '<div class="svWtPickBody">' +
        '<div class="svWtPickName">' + esc(sug.a.name) + ' + ' + esc(sug.b.name) + '</div>' +
        '<div class="svWtPickMeta">' + esc(sug.a.brand) + ' &amp; ' + esc(sug.b.brand) + '</div>' +
        '<div class="svWtPickRatio">' + ratio + '</div>' +
        '<div class="svWtPickChips">' + chipHtml + '</div>' +
        '<div class="svWtPickPlacement">' + placementIcon + ' ' + placement + '</div>' +
      '</div>' +
      '<div class="svWtPickSide"><button class="svWtRefreshBtn" onclick="svNextLayerSuggestion()">\u21bb</button><div class="svWtRefreshCount">' + counter + ' of ' + total + '</div></div>' +
    '</div>' +
    '<button class="svWtWoreBtn" onclick="svTrackWoreLayer(\'' + esc(sug.a.name) + '\',\'' + esc(sug.b.name) + '\')">Wore it</button>';
}

var svOccasionPref = "";
var svRecHistory = [];
try { var saved = localStorage.getItem("sv_occasion_pref"); if (saved) svOccasionPref = saved; } catch(e) {}
try { var hist = localStorage.getItem("sv_rec_history"); if (hist) svRecHistory = JSON.parse(hist); } catch(e) {}
if (!Array.isArray(svRecHistory)) svRecHistory = [];

var svFragSuggestions = [];
var svFragSuggestionIdx = 0;
var svLayerSuggestions = [];
var svLayerSuggestionIdx = 0;

function svBuildFragSuggestions(owned, w) {
  if (owned.length < 1) { svFragSuggestions = []; svFragSuggestionIdx = 0; return; }
  var scored;
  if (w) {
    scored = owned.map(function(p){ var base=svWeatherScoreFragrance(p,w); if(svOccasionPref&&typeof window.svOccasionScore==="function"){try{var occ=window.svOccasionScore(p,p,svOccasionPref);if(occ)base+=occ.score;}catch(e){}} return {p:p,score:base}; });
  } else {
    scored = owned.map(function(p){ return {p:p,score:Math.max(40,Math.min(95,60+((p.strength||7)-7)*3))}; });
  }
  scored.sort(function(a,b){ return b.score-a.score; });
  svFragSuggestions = scored;
  svFragSuggestionIdx = 0;
}

function svBuildLayerSuggestions(owned, w) {
  if (owned.length < 2) { svLayerSuggestions = []; svLayerSuggestionIdx = 0; return; }
  var limit = Math.min(owned.length, 15), pairs = [];
  for (var i = 0; i < limit; i++) {
    for (var j = i + 1; j < limit; j++) {
      var a = owned[i], b = owned[j];
      var score = w ? svWeatherScorePair(a,b,w) : 50;
      if(svOccasionPref&&typeof window.svOccasionScore==="function"){try{var occ2=window.svOccasionScore(a,b,svOccasionPref);if(occ2)score+=occ2.score;}catch(e){}}
      pairs.push({a:a,b:b,score:score});
    }
  }
  pairs.sort(function(x,y){ return y.score-x.score; });
  var used = {}, filtered = [];
  for (var pi = 0; pi < pairs.length && filtered.length < 5; pi++) {
    var pr = pairs[pi];
    if (used[pr.a.name] || used[pr.b.name]) continue;
    used[pr.a.name] = 1; used[pr.b.name] = 1;
    filtered.push(pr);
  }
  if (filtered.length === 0 && pairs.length > 0) filtered = [pairs[0]];
  svLayerSuggestions = filtered;
  svLayerSuggestionIdx = 0;
}

function svNextFragSuggestion() {
  if (svFragSuggestions.length === 0) return;
  if (svFragSuggestionIdx < svFragSuggestions.length - 1) { svFragSuggestionIdx++; } else { svFragSuggestionIdx = 0; }
  try { if (typeof window.svTrackEvent === "function") window.svTrackEvent("recommendation_refreshed", { type: "fragrance" }); } catch(e) {}
  var cached = null; try { var raw = localStorage.getItem("sv_weather_cache"); if (raw) cached = JSON.parse(raw); } catch(e) {}
  renderBestFragranceToday(cached, true);
}

function svNextLayerSuggestion() {
  if (svLayerSuggestions.length === 0) return;
  if (svLayerSuggestionIdx < svLayerSuggestions.length - 1) { svLayerSuggestionIdx++; } else { svLayerSuggestionIdx = 0; }
  try { if (typeof window.svTrackEvent === "function") window.svTrackEvent("recommendation_refreshed", { type: "layer" }); } catch(e) {}
  var cached = null; try { var raw = localStorage.getItem("sv_weather_cache"); if (raw) cached = JSON.parse(raw); } catch(e) {}
  renderBestLayerToday(cached, true);
}

window.svTrackWoreFragrance = function(name) {
  try { if (typeof window.svTrackEvent === "function") window.svTrackEvent("fragrance_worn", { name: name }); } catch(e) {}
};

window.svTrackWoreLayer = function(a, b) {
  try { if (typeof window.svTrackEvent === "function") window.svTrackEvent("layer_worn", { a: a, b: b }); } catch(e) {}
};

function svSetOccasion(key) {
  svOccasionPref = key || "";
  try { localStorage.setItem("sv_occasion_pref", key || ""); } catch(e) {}
  try { if (typeof window.svTrackEvent === "function") window.svTrackEvent("occasion_selected", { occasion: key || "auto" }); } catch(e) {}
  var cached = null;
  try {
    var raw = localStorage.getItem("sv_weather_cache");
    if (raw) cached = JSON.parse(raw);
  } catch(e) {}
  renderOccasionChips(cached);
  renderBestFragranceToday(cached);
  renderBestLayerToday(cached);
  renderWearToday(cached);
}

function svTrackRec(name) {
  svRecHistory.push({ name: name, ts: Date.now() });
  if (svRecHistory.length > 50) svRecHistory = svRecHistory.slice(-50);
  try { localStorage.setItem("sv_rec_history", JSON.stringify(svRecHistory)); } catch(e) {}
}

function svRecCooldown(name) {
  var cutoff = Date.now() - 86400000;
  var recent = svRecHistory.filter(function(r){ return r.ts > cutoff && r.name === name; });
  return recent.length >= 2 ? -15 : recent.length >= 1 ? -5 : 0;
}

function renderWearToday(w) {
  var el = document.getElementById('svWearToday');
  if (!el) return;
  var owned = getOwnedPerfumes();

  if (owned.length < 1) {
    el.style.display = 'block';
    el.innerHTML = '<div class="svWtSectionLabel">\ud83d\udc40 What Should I Wear Today</div><div class="svWtEmpty">Add fragrances to My Collection for a recommendation.</div><button class="svWtAddBtn" onclick="svAddOpen()">+ Add Fragrance</button>';
    return;
  }
  if (owned.length === 1) {
    var p = owned[0];
    var score = w ? svWeatherScoreFragrance(p, w) : (60 + Math.min(14, (p.strength || 7)));
    el.style.display = 'block';
    el.innerHTML = '<div class="svWtSectionLabel">\ud83d\udc40 What Should I Wear Today</div><div class="svWtPickCard"><div class="svWtPickScore">' + score + '</div><div class="svWtPickBody"><div class="svWtPickName">' + esc(p.name) + '</div><div class="svWtPickMeta">' + esc(p.brand) + ' \u00b7 Single scent</div></div></div>';
    return;
  }
  if (!w) {
    el.style.display = 'none';
    return;
  }
  var scored = owned.map(function(p){
    var base = svWeatherScoreFragrance(p, w);
    var occPenalty = svOccasionPref ? 0 : 0;
    if (svOccasionPref && typeof window.svOccasionScore === "function") {
      try {
        var occ = window.svOccasionScore(p, p, svOccasionPref);
        if (occ) base += occ.score;
      } catch(e) {}
    }
    var cd = svRecCooldown(p.name);
    return { p: p, score: base + cd };
  });
  scored.sort(function(a,b){ return b.score - a.score; });
  var top = scored[0];
  var bestPair = null, bestPairScore = 0;
  for (var i = 0; i < Math.min(owned.length, 12); i++) {
    for (var j = i + 1; j < Math.min(owned.length, 12); j++) {
      var ps = svWeatherScorePair(owned[i], owned[j], w);
      if (svOccasionPref && typeof window.svOccasionScore === "function") {
        try {
          var occ2 = window.svOccasionScore(owned[i], owned[j], svOccasionPref);
          if (occ2) ps += occ2.score;
        } catch(e) {}
      }
      var cdA = svRecCooldown(owned[i].name);
      var cdB = svRecCooldown(owned[j].name);
      if (ps > bestPairScore) { bestPairScore = ps + cdA + cdB; bestPair = { a: owned[i], b: owned[j] }; }
    }
  }
  if (!bestPair) bestPairScore = top.score;
  el.style.display = 'block';
  var showPair = bestPair && bestPairScore >= top.score && bestPair.a && bestPair.b;
  var chips = svWeatherReasonChips(w);
  var occChips = svOccasionReasonChips();
  var allChips = chips.concat(occChips);
  var chipHtml = allChips.length ? allChips.map(function(c){ return '<span class="svWtChip">' + c + '</span>'; }).join('') : '';
  var body = '';
  if (showPair) {
    body = '<div class="svWtPickCard"><div class="svWtPickScore">' + bestPairScore + '</div><div class="svWtPickBody"><div class="svWtPickName">' + esc(bestPair.a.name) + ' + ' + esc(bestPair.b.name) + '</div><div class="svWtPickMeta">' + esc(bestPair.a.brand) + ' &amp; ' + esc(bestPair.b.brand) + '</div><div class="svWtPickChips">' + chipHtml + '</div></div></div>';
    svTrackRec(bestPair.a.name);
    svTrackRec(bestPair.b.name);
  } else {
    body = '<div class="svWtPickCard"><div class="svWtPickScore">' + top.score + '</div><div class="svWtPickBody"><div class="svWtPickName">' + esc(top.p.name) + '</div><div class="svWtPickMeta">' + esc(top.p.brand) + ' \u00b7 Single scent</div><div class="svWtPickChips">' + chipHtml + '</div></div></div>';
    svTrackRec(top.p.name);
  }
  el.innerHTML = '<div class="svWtSectionLabel">\ud83d\udc40 What Should I Wear Today</div>' + body;
}

function renderFallbackPicks() {
  renderBestFragranceToday(null);
  renderBestLayerToday(null);
  renderOccasionChips(null);
  renderWearToday(null);
}

window.svWeatherLoad = svWeatherLoad;
window.svWeatherReasonChips = svWeatherReasonChips;
window.svWeatherRefresh = window.svWeatherRefresh;
window.svSetOccasion = svSetOccasion;
window.svOccasionReasonChips = svOccasionReasonChips;
window.svNextFragSuggestion = svNextFragSuggestion;
window.svNextLayerSuggestion = svNextLayerSuggestion;

// Auto-init when script loads: wait for core to be ready, then load weather
function autoInit() {
  console.log('BOOT 8');
  var homeEl = document.getElementById('home');
  if (homeEl && homeEl.classList.contains('active')) {
    setTimeout(function(){ console.log('BOOT 9'); try { svWeatherLoad(); } catch(e) { console.error('SV Weather auto:', e); } }, 600);
  }
}
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  setTimeout(autoInit, 400);
} else {
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(autoInit, 400); });
}

})();
