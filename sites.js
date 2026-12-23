// Link bar + Sites page: the same destinations as Weston's car-dash hub, minus Waze.
// Big Prev/Next buttons page the tile grid so the car screen doesn't need swipe scrolling.
(function () {
  var CD = 'https://westonwhite.github.io/car-dash/';
  var LINKS = [
    {g:'Hub', n:'Dash', s:'Weston\'s car dash', h:CD},
    {g:'Hub', n:'Mission Control', s:'Miracle Whip hub', h:CD+'hub.html'},
    {g:'Hub', n:'Drive', s:'TeslaNav + radar', h:CD+'drive.html'},
    {g:'Hub', n:'Tessie', s:'Car status & controls', h:'https://my.tessie.com/'},
    {g:'Hub', n:'Comanche', s:'N7236P page', h:CD+'comanche.html'},
    {g:'Hub', n:'Video', s:'Tesla Video Player', h:'https://is.gd/westv'},
    {g:'Hub', n:'X', s:'Recent posts', h:CD+'x.html'},
    {g:'Hub', n:'Deal finds', s:'Deal Hunter · newest first', h:CD+'deals.html'},
    {g:'Hub', n:'Fleet HQ', s:'Smith Robotaxi HQ', h:'https://westonwhite.github.io/smith-fleet-hq/'},
    {g:'Hub', n:'Hub UI Simulator', s:'Now vs Proposed display preview', h:'https://westonwhite.github.io/hub-ui-simulator/'},
    {g:'Aviation', n:'Flight Brief', s:'VFR briefing', h:'https://westonwhite.github.io/flight-brief/'},
    {g:'Aviation', n:'SkyVector', s:'Sectional charts', h:'https://skyvector.com/?chart=301'},
    {g:'Aviation', n:'METARs', s:'KCLW · KPIE · KTPA', h:'https://aviationweather.gov/data/metar/?ids=KCLW,KPIE,KTPA&hours=0&decoded=yes'},
    {g:'Aviation', n:'GFA', s:'Graphical forecasts', h:'https://aviationweather.gov/gfa/'},
    {g:'Aviation', n:'Fall trip', s:'Comanche fall 2026', h:'https://westonwhite.github.io/smiths-comanche-fall-trip-2026/'},
    {g:'Weather', n:'Klystron 9 Radar', s:'Bay News 9 · Tampa Bay', h:'https://baynews9.com/fl/tampa/weather/radar'},
    {g:'Weather', n:'Windy Radar', s:'Tampa Bay', h:'https://www.windy.com/-Weather-radar-radar?radar,27.95,-82.6,9'},
    {g:'Weather', n:'NWS Radar', s:'KTBW Tampa Bay', h:'https://radar.weather.gov/station/KTBW/standard'},
    {g:'Road', n:'Traffic Home', s:'Clearwater → Tarpon', h:'https://www.google.com/maps/dir/Clearwater,+FL/Tarpon+Springs,+FL/data=!5m1!1e1'},
    {g:'Road', n:'ABRP', s:'Route + charging plan', h:'https://abetterrouteplanner.com/'},
    {g:'Tesla', n:'Not a Tesla App', s:'Software & features', h:'https://www.notateslaapp.com/'},
    {g:'Tesla', n:'Teslarati', s:'Tesla news', h:'https://www.teslarati.com/'},
    {g:'News', n:'Google News', s:'Headlines', h:'https://news.google.com/'},
    {g:'News', n:'AP', s:'Associated Press', h:'https://apnews.com/'},
    {g:'News', n:'CNBC', s:'Markets', h:'https://www.cnbc.com/markets/'},
    {g:'More', n:'Grok', s:'grok.com', h:'https://grok.com/'},
    {g:'More', n:'YouTube', s:'Full YouTube site', h:'https://www.youtube.com/'},
    {g:'More', n:'YouTube Music', s:'Library', h:'https://music.youtube.com/'},
    {g:'More', n:'Whole Mars', s:'YouTube channel', h:'https://www.youtube.com/@WholeMars'},
    {g:'More', n:'Whole Mars House', s:'YT Music search', h:'https://music.youtube.com/search?q=whole+mars+catalog+house+music'}
  ];
  var page = 0;

  function per() {
    var w = innerWidth, h = innerHeight;
    if (w <= 520) return 6;
    if (w >= 1600 && h >= 1000) return LINKS.length;
    if (h <= 700) return 8;
    return 12;
  }
  function pages() { return Math.max(1, Math.ceil(LINKS.length / per())); }
  function render() {
    var grid = document.getElementById('sitesgrid');
    if (!grid) return;
    var n = per(), pmax = pages();
    if (page >= pmax) page = pmax - 1;
    if (page < 0) page = 0;
    var slice = LINKS.slice(page * n, page * n + n);
    grid.innerHTML = slice.map(function (L) {
      return '<a class="stile" href="'+L.h+'" target="_blank" rel="noopener"><span class="sg">'+L.g+'</span><span class="sn">'+L.n+'</span><span class="ss">'+L.s+'</span></a>';
    }).join('');
    var lab = document.getElementById('sitespn');
    if (lab) lab.textContent = (page + 1) + ' / ' + pmax;
    var up = document.getElementById('sitesup'), dn = document.getElementById('sitesdn');
    if (up) up.disabled = page <= 0;
    if (dn) dn.disabled = page >= pmax - 1;
    var pg = document.querySelector('#sitespage .sitespg');
    if (pg) pg.hidden = pmax <= 1;
  }
  function show(on) {
    var el = document.getElementById('sitespage');
    if (!el) return;
    if (on) { page = 0; el.hidden = false; render(); }
    else el.hidden = true;
  }

  var bar = document.getElementById('sitesbar');
  if (bar && !bar.children.length) {
    var quick = [
      {n:'Dash', h:CD},
      {n:'Mission Control', h:CD+'hub.html'},
      {n:'Drive', h:CD+'drive.html'},
      {n:'Tessie', h:'https://my.tessie.com/'},
      {n:'Comanche', h:CD+'comanche.html'},
      {n:'Video', h:'https://is.gd/westv'},
      {n:'X', h:CD+'x.html'},
      {n:'Fleet HQ', h:'https://westonwhite.github.io/smith-fleet-hq/'},
      {n:'Brief', h:'https://westonwhite.github.io/flight-brief/'},
      {n:'YouTube', h:'https://www.youtube.com/'}
    ];
    bar.innerHTML = quick.map(function (L) {
      return '<a class="hbtn" href="'+L.h+'">'+L.n+'</a>';
    }).join('') + '<button type="button" class="hbtn" id="sitesMore">All sites</button><a class="hbtn" href="javascript:location.reload()">Refresh</a>';
  }

  var cars = document.getElementById('carsbtn');
  if (cars) cars.addEventListener('click', function () { show(false); if (window.cmShow) cmShow(); });
  var open = document.getElementById('sitesopen');
  if (open) open.addEventListener('click', function () { show(true); });
  var more = document.getElementById('sitesMore');
  if (more) more.addEventListener('click', function () { show(true); });
  var x = document.getElementById('sitesx');
  if (x) x.addEventListener('click', function () { show(false); });
  var up = document.getElementById('sitesup');
  var dn = document.getElementById('sitesdn');
  if (up) up.addEventListener('click', function () { page--; render(); });
  if (dn) dn.addEventListener('click', function () { page++; render(); });
  var radar = document.getElementById('cmradar');
  if (radar) radar.addEventListener('click', function () { if (window.cmRadarToggle) cmRadarToggle(); });
  addEventListener('resize', function () { if (document.getElementById('sitespage') && !document.getElementById('sitespage').hidden) render(); });

  function parkAsk() {
    var btn = document.getElementById('askOpen');
    var slot = document.getElementById('askslot');
    if (btn && slot && btn.parentNode !== slot) slot.appendChild(btn);
  }
  parkAsk();
  if (window.MutationObserver) new MutationObserver(parkAsk).observe(document.body, { childList: true, subtree: true });

})();
