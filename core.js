// Shared helpers, clock and weather. No key lives in any file: the Worker key is saved in this browser only after redeeming the 4-digit pairing PIN.
var WORKER='https://tesla-fleet.smithfleet.workers.dev', WK_KEY='tesla_worker_key', CAR='1492';
var HOME='1474 Lakeview Dr, Tarpon Springs, FL 34689';
var NAV_HOME='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(HOME)+'&travelmode=driving';
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function key(){try{return localStorage.getItem(WK_KEY)||'';}catch(e){return '';}}
function api(p){return fetch(WORKER+p,{headers:key()?{'X-Access-Key':key()}:{},cache:'no-store'}).then(function(r){
 if(r.status===401){try{localStorage.removeItem(WK_KEY);}catch(e){}}if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});}
function apiPost(p,body,signal){var headers={'Content-Type':'application/json'};if(key())headers['X-Access-Key']=key();
 var opt={method:'POST',headers:headers,body:JSON.stringify(body==null?{}:body),cache:'no-store'};if(signal)opt.signal=signal;
 return fetch(WORKER+p,opt).then(function(r){
  if(r.status===401){try{localStorage.removeItem(WK_KEY);}catch(e){}}
  return r.json().catch(function(){return {};}).then(function(j){j.ok=!!(r.ok&&j.ok);j.status=r.status;return j;});});}
function hm(d){return d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});}
function rel(iso){if(!iso)return '';var m=Math.round((Date.now()-Date.parse(iso))/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':new Date(iso).toLocaleDateString('en-US',{month:'short',day:'numeric'});}
function vis(){return !document.hidden;}

/* One-time pairing from a #k= link (same idea as Smith Robotaxi HQ).
   The value is stored only in this browser and the hash is removed immediately.
   No key is ever written into a file. */
(function(){
  try{
    var raw=(location.hash||'').replace(/^#/,''), h=new URLSearchParams(raw);
    if(!h.has('k')&&!h.has('unpair'))return;
    if(h.has('unpair')){try{localStorage.removeItem(WK_KEY);}catch(e){}}
    else if(h.has('k')&&h.get('k')){try{localStorage.setItem(WK_KEY,h.get('k'));}catch(e){}}
    history.replaceState(null,'',location.pathname+location.search);
  }catch(e){}
})();

function tick(){var d=new Date();$('time').textContent=hm(d).replace(/\s?[AP]M$/,'');
 $('date').innerHTML=d.toLocaleDateString('en-US',{weekday:'long'})+'<br>'+d.toLocaleDateString('en-US',{month:'short',day:'numeric'})+' · '+(d.getHours()<12?'AM':'PM');}

var WMO={0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Cloudy',45:'Fog',48:'Fog',51:'Drizzle',53:'Drizzle',55:'Drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',80:'Showers',81:'Showers',82:'Heavy showers',95:'Thunderstorms',96:'Thunderstorms',99:'Thunderstorms'};
function wx(){
 /* Weather for Tarpon Springs + East Lake (Open-Meteo, no key).
    Weston's rule: a day's low is the night that FOLLOWS it, so "Tonight low" is the
    lowest hour between this evening and tomorrow's sunrise, never this morning's low. */
 var url='https://api.open-meteo.com/v1/forecast?latitude=28.146,28.1133&longitude=-82.757,-82.6937&current=temperature_2m,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&daily=temperature_2m_max,sunrise,sunset&past_days=1&forecast_days=3&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FNew_York';
 fetch(url).then(function(r){return r.json();}).then(function(j){
  var L=Array.isArray(j)?j:[j], T=L[0], E=L[1]||L[0], c=T.current, d=T.daily, H=T.hourly;
  var nowS=c.time, today=nowS.slice(0,10), di=d.time.indexOf(today); if(di<1)di=1;
  function idx(t){return H.time.indexOf(t.slice(0,13)+':00');}
  var beforeDawn = nowS < d.sunrise[di];
  /* Before dawn the night in progress runs from last evening to this morning's sunrise; otherwise tonight to tomorrow's sunrise. */
  var nStart = beforeDawn ? d.sunset[di-1] : d.sunset[di], nEnd = beforeDawn ? d.sunrise[di] : d.sunrise[di+1];
  var a=idx(nStart), b=idx(nEnd), low=null;
  if(a>=0&&b>a){low=Math.min.apply(null,H.temperature_2m.slice(a,b+1));}
  var hi = beforeDawn ? null : d.temperature_2m_max[di];
  var k=Math.max(0,idx(nowS)), rain=Math.max.apply(null,(H.precipitation_probability||[]).slice(k,k+3).concat([0]));
  var hl=(hi!=null?'<b>High '+Math.round(hi)+'°</b>':'')+(low!=null?'<b>'+(beforeDawn?'Low this morning ':'Tonight low ')+Math.round(low)+'°</b>':'');
  var el = E.current ? ' · East Lake '+Math.round(E.current.temperature_2m)+'°' : '';
  $('wx').innerHTML='<div class="t">'+Math.round(c.temperature_2m)+'°</div><div class="c">'+(WMO[c.weather_code]||'—')+' · wind '+Math.round(c.wind_speed_10m)+' mph<br>'+(rain>=30?'Rain '+rain+'% next 3h':'Dry next 3h')+' · Tarpon Springs'+el+'</div>'
   +'<div class="hl">'+hl+'</div>';
 }).catch(function(){});}
