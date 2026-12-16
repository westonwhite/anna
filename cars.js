// "Where are the cars" map tile: live spots of both Teslas from the Worker's /fleet, using the same key this
// screen saved when it was paired (no key in any file). Refreshes every 60 s while visible. Labels never show a street.
// RainViewer radar overlay uses the same method as Smith Robotaxi HQ (Muse): latest frame, maxNativeZoom 7, toggleable.
var CM={map:null,mk:{},home:{},t:0,cen:[28.146,-82.757],radarLayer:null,radarOn:false,radarTimer:0,last:null,live:false,userZoom:false,imgs:{}};
var CM_CACHE='anna_fleet_cache';
var CM_PHOTO={a:'cars/car_whip.png',w:'cars/car_miracle.png'};
function cmPreload(){['a','w'].forEach(function(k){if(CM.imgs[k])return;var im=new Image();im.src=CM_PHOTO[k];CM.imgs[k]=im;});}
function cmRot(c){var driving=c&&c.shift_state&&c.shift_state!=='P';var h=c&&c.heading;if(!driving||h==null||h==='')return 0;return Number(h)-90;}
function cmPhotoW(cls){var phone=matchMedia('(max-width:560px)').matches;if(cls==='b')return phone?48:56;return phone?64:72;}
function cmPhotoHtml(cls,rot){
 rot=rot||0;
 var w=cmPhotoW(cls);
 if(cls==='b')return '<div class="cmphotos both"><img class="cmphoto" src="'+CM_PHOTO.a+'" alt="Caroline\'s whip" width="'+w+'" style="width:'+w+'px;height:auto;display:block"><img class="cmphoto" src="'+CM_PHOTO.w+'" alt="Miracle Whip" width="'+w+'" style="width:'+w+'px;height:auto;display:block"></div>';
 var src=CM_PHOTO[cls]||CM_PHOTO.a;
 return '<div class="cmphotos" style="transform:rotate('+rot+'deg)"><img class="cmphoto" src="'+src+'" alt="" width="'+w+'" style="width:'+w+'px;height:auto;display:block"></div>';
}
function cmWho(c){return String(c.id)===CAR?{n:'Anna',cls:'a'}:{n:'Weston',cls:'w'};}
function cmPlace(){var phone=matchMedia('(max-width:560px)').matches,el=$('carsmap');if(!el)return;
 var want=phone?$('c3'):$('c1');if(el.parentNode!==want){if(phone)want.insertBefore(el,want.querySelector('.ac'));else want.appendChild(el);}}
function cmRadarPref(){try{var v=localStorage.getItem('anna_radar_on');if(v===null||v==='')return true;return v==='1';}catch(e){return true;}}
function cmRadarSave(){try{localStorage.setItem('anna_radar_on',CM.radarOn?'1':'0');}catch(e){}}
function cmPaintRadar(){var on=!!CM.radarOn,el=$('cmradar');
 if(el){el.className='cmrdr'+(on?' on':'');el.setAttribute('aria-pressed',on?'true':'false');}
 var btns=document.querySelectorAll('.cm-mapctl .cm-radar, .cm-radar');
 for(var i=0;i<btns.length;i++){if(btns[i].id==='cmradar')continue;btns[i].className='cm-radar cmrdr'+(on?' on active':'');btns[i].setAttribute('aria-pressed',on?'true':'false');btns[i].textContent=on?'Radar on':'Radar';}}
function cmToggleRadar(){CM.radarOn=!CM.radarOn;cmRadarSave();
 if(CM.radarLayer&&CM.map){if(CM.radarOn)CM.radarLayer.addTo(CM.map);else CM.map.removeLayer(CM.radarLayer);}
 if(CM.radarOn&&!CM.radarLayer)cmLoadRadar();cmPaintRadar();}
function cmLoadRadar(){if(!CM.map)return;
 fetch('https://api.rainviewer.com/public/weather-maps.json',{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){
  var past=(d.radar&&d.radar.past)||[];if(!past.length)return;
  var frame=past[past.length-1],url=d.host+frame.path+'/256/{z}/{x}/{y}/2/1_1.png';
  if(CM.radarLayer)CM.radarLayer.setUrl(url);
  else{
    /* RainViewer radar tiles only exist for zoom 0-7 (z8+ returns a
     * "zoom level not supported" tile). maxNativeZoom: 7 makes Leaflet
     * upscale the z7 tiles at closer zooms instead of requesting z8+. */
    CM.radarLayer=L.tileLayer(url,{opacity:0.45,pane:'radar',maxNativeZoom:7,zIndex:10,
      attribution:'Radar © <a href="https://www.rainviewer.com/">RainViewer</a>'});
    if(CM.radarOn)CM.radarLayer.addTo(CM.map);
  }
  cmPaintRadar();
 }).catch(function(){});}
function cmZoomBy(d){if(!CM.map)return;CM.userZoom=true;CM.map.setZoom(CM.map.getZoom()+d);}
function cmRecenter(){CM.userZoom=false;cmFit();}
function cmCtl(){if($('cmctl')||!CM.map)return;
 var zoom=L.DomUtil.create('div','cm-zoom');zoom.id='cmzoom';
 [['cmZin','+',function(){cmZoomBy(1);},'Zoom in'],['cmZout','\u2212',function(){cmZoomBy(-1);},'Zoom out'],['cmRecenter','\u25ce',cmRecenter,'Recenter cars']].forEach(function(row){
  var b=L.DomUtil.create('button','',zoom);b.type='button';b.id=row[0];b.textContent=row[1];b.setAttribute('aria-label',row[3]);b.title=row[3];b.onclick=function(ev){if(ev)ev.preventDefault();row[2]();};
 });
 L.DomEvent.disableClickPropagation(zoom);L.DomEvent.disableScrollPropagation(zoom);
 document.getElementById('cmap').appendChild(zoom);
 var wrap=L.DomUtil.create('div','cm-mapctl');wrap.id='cmctl';
 var b=L.DomUtil.create('button','cm-radar',wrap);b.type='button';b.textContent='Radar';b.setAttribute('aria-pressed','false');
 b.onclick=function(ev){if(ev)ev.preventDefault();cmToggleRadar();};
 L.DomEvent.disableClickPropagation(wrap);L.DomEvent.disableScrollPropagation(wrap);
 document.getElementById('cmap').appendChild(wrap);cmPaintRadar();}
function cmInit(){if(CM.map||!window.L)return CM.map;
 cmPreload();CM.map=L.map('cmap',{zoomControl:false,zoomSnap:0.25,zoomDelta:0.5,attributionControl:true,dragging:true,scrollWheelZoom:true,doubleClickZoom:true,boxZoom:false,keyboard:true,touchZoom:true,bounceAtZoomLimits:true,tap:true}).setView(CM.cen,11);
 CM.map.createPane('base');CM.map.getPane('base').style.zIndex=200;
 CM.map.getPane('base').style.filter='sepia(.3) hue-rotate(215deg) saturate(1.5) brightness(.9)';
 CM.map.createPane('radar');CM.map.getPane('radar').style.zIndex=350;CM.map.getPane('radar').style.pointerEvents='none';
 // Esri dark gray canvas (free, no key). CARTO dark_all now answers "API key required" for keyless requests.
 var E='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_';
 L.tileLayer(E+'Base/MapServer/tile/{z}/{y}/{x}',{maxZoom:16,pane:'base',attribution:'Esri, HERE, Garmin, © OpenStreetMap'}).addTo(CM.map);
 L.tileLayer(E+'Reference/MapServer/tile/{z}/{y}/{x}',{maxZoom:16,pane:'base'}).addTo(CM.map);
 CM.map.attributionControl.setPrefix(false);
 CM.map.on('zoomstart dragstart',function(){CM.userZoom=true;});
 CM.radarOn=cmRadarPref();cmCtl();cmLoadRadar();
 if(!CM.radarTimer)CM.radarTimer=setInterval(function(){if(vis())cmLoadRadar();},10*60*1000);
 return CM.map;}
function cmMsg(h){var m=$('cmmsg');m.innerHTML=h||'';m.hidden=!h;}
function cmFit(){if(!CM.map)return;CM.map.invalidateSize(false);if(CM.userZoom){cmUnclash();return;}
 var ll=Object.keys(CM.mk).map(function(k){return CM.mk[k].getLatLng();});
 if(!ll.length){CM.map.setView(CM.cen,11);return;}
 if(ll.length===1){CM.map.setView(ll[0],14,{animate:false});CM.map.panBy([0,-18],{animate:false});return;}
 CM.map.fitBounds(L.latLngBounds(ll),{paddingTopLeft:[88,Math.min(56,Math.round(CM.map.getSize().y*.36))],paddingBottomRight:[88,Math.min(48,Math.round(CM.map.getSize().y*.2))],maxZoom:15,animate:false});cmUnclash();}
// two labels sit above their dots; if they would collide, the lower car's label flips below its dot
function cmUnclash(){var ks=Object.keys(CM.mk);ks.forEach(function(k){var e=CM.mk[k].getElement();if(e)e.firstChild.classList.remove('dn');});if(ks.length<2)return;
 var p=ks.map(function(k){return CM.map.latLngToContainerPoint(CM.mk[k].getLatLng());}),e=ks.map(function(k){return CM.mk[k].getElement();});if(!e[0]||!e[1])return;
 var w=(e[0].firstChild.firstChild.offsetWidth+e[1].firstChild.firstChild.offsetWidth)/2+6;
 if(Math.abs(p[0].x-p[1].x)<w&&Math.abs(p[0].y-p[1].y)<30){var lo=p[0].y>=p[1].y?0:1;e[lo].firstChild.classList.add('dn');}}
function cmAge(iso){if(!iso)return null;var n=Date.parse(iso);return isNaN(n)?null:Date.now()-n;}
function cmStale(iso){var a=cmAge(iso);return a==null||a>15*60*1000;}
function cmStatus(c){if(c.state==='offline')return 'Offline';if(c.state==='asleep')return 'Asleep';
 if(c.shift_state&&c.shift_state!=='P')return c.speed?'Driving '+Math.round(c.speed)+' mph':'Driving';
 if(c.charging_state==='Charging')return 'Charging';return 'Parked';}
function cmBatt(c){return (c.battery_level==null||c.battery_level==='')?'—':(c.battery_level+'%');}
// "Home" check reuses the Worker's existing /eta?destination=home (same test the drive card uses: < 0.3 mi = there),
// only for parked cars and only when the parked spot changes, so no address is needed here.
function cmAtHome(c){if(c.shift_state&&c.shift_state!=='P')return Promise.resolve(false);
 if(c.lat==null||c.lon==null)return Promise.resolve(false);
 var ck=c.lat.toFixed(3)+','+c.lon.toFixed(3);if(ck in CM.home)return Promise.resolve(CM.home[ck]);
 return api('/eta?destination=home&only=fastest&origin='+c.lat.toFixed(5)+','+c.lon.toFixed(5)).then(function(j){var h=!!(j.fastest&&j.fastest.miles<0.3);CM.home[ck]=h;return h;}).catch(function(){return false;});}
function cmTxt(c,home){var st=cmStatus(c),batt=cmBatt(c);
 if(home)st=(st==='Charging'||st==='Home · Charging')?'Home · Charging':'Home';
 if(c.state==='offline'||c.state==='asleep')return batt+' · '+st+(cmStale(c.updated)?' · last known':'');
 return batt+' · '+st;}
function cmDest(c,w){return {name:c.name||w.n,who:w.n,address:'',lat:c.lat==null?null:+c.lat,lon:c.lon==null?null:+c.lon,
 battery:c.battery_level,battery_level:c.battery_level,range:c.est_range_mi,est_range_mi:c.est_range_mi,
 status:cmStatus(c),updated:c.updated,stale:cmStale(c.updated)};}
function cmDraw(name,cls,ll,txt,dest,rot){var ic=L.divIcon({className:'cmi car-photo-icon',iconSize:[0,0],iconAnchor:[0,0],html:'<div class="cmpin cmcar '+cls+(dest&&dest.stale?' stale':'')+'"><span class="cmlbl">'+esc(txt)+'</span>'+cmPhotoHtml(cls,rot)+'</div>'});
 if(CM.mk[name]){CM.mk[name].setLatLng(ll);CM.mk[name].setIcon(ic);}else CM.mk[name]=L.marker(ll,{icon:ic,interactive:true,keyboard:true,zIndexOffset:600}).addTo(CM.map);
 CM.mk[name].off('click');
 CM.mk[name].on('click',function(){if(window.openNav)openNav(dest);});}
function cmClear(){Object.keys(CM.mk).forEach(function(k){CM.map.removeLayer(CM.mk[k]);});CM.mk={};}
function cmSave(j){try{localStorage.setItem(CM_CACHE,JSON.stringify({at:Date.now(),j:j}));}catch(e){}}
function cmLoad(){try{var x=JSON.parse(localStorage.getItem(CM_CACHE)||'');return x&&x.j?x.j:null;}catch(e){return null;}}
function cmSrc(j,opt){var when=j&&j.fetched_at?new Date(j.fetched_at):new Date();
 var bits=[];
 if(opt&&opt.cached)bits.push(opt.err?'Last known · retrying':'Last known');
 else bits.push(opt&&opt.live?'Live':'');
 if(opt&&opt.partial)bits.push('1 car located');
 bits.push(hm(when));
 if(j&&j.fetched_at&&cmStale(j.fetched_at))bits.push('may be stale');
 return bits.filter(Boolean).join(' · ');}
function cmApply(j,opt){CM.last=j;var cs=(j.cars||[]).filter(function(c){return c.lat!=null&&c.lon!=null;});
 if(!cs.length){if(!(opt&&opt.cached))cmMsg('Waiting for the cars\u2019 locations…');return;}
 return Promise.all(cs.map(cmAtHome)).then(function(h){var seen={},it=cs.map(function(c,i){var w=cmWho(c);return {n:w.n,cls:w.cls,ll:L.latLng(c.lat,c.lon),t:cmTxt(c,h[i]),dest:cmDest(c,w),rot:cmRot(c)};});
  if(it.length===2&&it[0].ll.distanceTo(it[1].ll)<300){var a=it[0].n==='Anna'?it[0]:it[1],b=a===it[0]?it[1]:it[0];
   var t=a.t===b.t?'Anna & Weston · '+a.t:'Anna · '+a.t+'  ·  Weston · '+b.t;
   var both=Object.assign({},b.dest,{name:'Anna & Weston',batteries:[a.dest,b.dest]});
   it=[{n:'Both',cls:'b',ll:a.ll,t:t,dest:both,rot:0}];}
  else it.forEach(function(x){x.t=x.n+' · '+x.t;});
  it.forEach(function(x){cmDraw(x.n,x.cls,x.ll,x.t,x.dest,x.rot);seen[x.n]=1;});
  Object.keys(CM.mk).forEach(function(k){if(!seen[k]){CM.map.removeLayer(CM.mk[k]);delete CM.mk[k];}});
  cmMsg('');cmFit();cmTiles(cs);$('cmsrc').textContent=cmSrc(j,{live:opt&&opt.live,cached:opt&&opt.cached,err:opt&&opt.err,partial:cs.length<2});});}
function cars(){cmPlace();if(!cmInit()){$('cmsrc').textContent='';cmMsg('Map unavailable right now.');return;}
 if(!key()){cmClear();cmFit();cmTiles([]);$('cmsrc').textContent='';cmMsg('<b>Ask Weston for the 4-digit PIN to see both cars</b><span class="sub" style="display:block;max-width:22em">You only enter it once on this screen. It is not an API key.</span>'+PAIR_BTN);return;}
 api('/fleet').then(function(j){cmSave(j);CM.live=true;return cmApply(j,{live:true});})
 .catch(function(e){if(!key()){cars();return;}
  var cached=CM.last||cmLoad();
  if(cached){CM.live=false;cmApply(cached,{cached:true,err:true});}
  else{$('cmsrc').textContent='Retrying';cmMsg('Car locations unavailable right now. Retrying soon.');}});}
addEventListener('resize',function(){clearTimeout(CM.rt);CM.rt=setTimeout(function(){cmPlace();if(CM.map)cmFit();},150);});
// the tile's height settles after the other cards fill in, so refit whenever its box changes size
if(window.ResizeObserver&&$('cmap'))new ResizeObserver(function(){clearTimeout(CM.ft);CM.ft=setTimeout(cmFit,120);}).observe($('cmap'));

function cmTiles(cs){var box=$('cmtiles');if(!box)return;
 if(!cs||!cs.length){box.hidden=true;box.innerHTML='';return;}
 box.hidden=false;
 box.innerHTML=cs.map(function(c,i){var w=cmWho(c),b=c.battery_level,st=cmStatus(c),range=c.est_range_mi!=null?Math.round(c.est_range_mi)+' mi':'';
  return '<button type="button" class="cmtile '+w.cls+'" data-i="'+i+'"><img class="cmtile-car" src="'+(CM_PHOTO[w.cls]||CM_PHOTO.a)+'" alt=""><span class="cmtile-txt"><span class="nm">'+esc(w.n)+'</span><span class="big">'+(b==null||b===''?'—':b)+'%</span><span class="sub">'+esc(st)+(range?' · '+range:'')+(cmStale(c.updated)?' · last known':'')+'</span><span class="bar"><i style="width:'+(Number(b)||0)+'%"></i></span></span></button>';}).join('');
 var btns=box.querySelectorAll('.cmtile');
 for(var i=0;i<btns.length;i++){(function(c,w){btns[i].addEventListener('click',function(){if(window.openNav)openNav(cmDest(c,w));});})(cs[i],cmWho(cs[i]));}
}
function cmShow(){var page=$('sitespage');if(page)page.hidden=true;
 var el=$('carsmap');if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});
 el.classList.add('cmflash');setTimeout(function(){el.classList.remove('cmflash');},1400);
 if(CM.map){CM.userZoom=false;setTimeout(cmFit,250);}}
window.cmShow=cmShow;
window.cmRadarToggle=cmToggleRadar;
