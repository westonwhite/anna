// Pairing form + startup timers. The pairing code is exchanged with the Worker; the result is stored only in this browser.
function pairShow(on){$('pairbox').hidden=!on;if(on){$('pairmsg').className='';$('pairmsg').textContent='Ask Weston for the 4-digit PIN. You only do this once — it is not an API key.';setTimeout(function(){$('paircode').focus();},50);}}
$('pairx').onclick=function(){pairShow(false);};
$('paircode').addEventListener('input',function(){this.value=this.value.replace(/\D/g,'').slice(0,4);});
$('pairform').addEventListener('submit',function(ev){ev.preventDefault();var code=$('paircode').value.replace(/\D/g,''),m=$('pairmsg');
 if(code.length!==4){m.className='bad';m.textContent='Enter all 4 digits.';return;}
 $('pairgo').disabled=true;m.className='';m.textContent='Pairing…';
 fetch(WORKER+'/pair/redeem',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:code}),cache:'no-store'}).then(function(r){
  if(r.ok)return r.json().then(function(j){if(!j.k)throw new Error('bad response');
   try{localStorage.setItem(WK_KEY,j.k);}catch(e){throw new Error('this browser blocked storage');}
   $('paircode').value='';m.className='ok';m.textContent='Paired ✓';setTimeout(function(){pairShow(false);},900);carAndEta();cars();syncHome();});
  m.className='bad';m.textContent=r.status===404?'Invalid PIN. Try again.':r.status===429?'Too many attempts. Wait 15 minutes.':'Pairing failed (HTTP '+r.status+').';})
 .catch(function(e){m.className='bad';m.textContent='Pairing failed: '+e.message;}).then(function(){$('pairgo').disabled=false;});});

tick();wx();headlines();todo();marine();acotar();carAndEta();cars();
setInterval(tick,10000);
setInterval(function(){if(vis())wx();},10*60e3);
setInterval(function(){if(vis())headlines();},5*60e3);
setInterval(function(){if(vis()){todoRender();acCount();}},60e3);
setInterval(function(){if(vis()){todo();marine();acotar();}},30*60e3);
setInterval(function(){if(vis())carAndEta();},3*60e3);
setInterval(function(){if(vis())cars();},60e3);
document.addEventListener('visibilitychange',function(){if(vis()){carAndEta();cars();}});

function syncHome(){
 var on=!!key(),root=$('home');if(!root)return;
 var btns=root.querySelectorAll('button[data-script],button[data-do]');
 for(var i=0;i<btns.length;i++){var b=btns[i];if(b.getAttribute('data-busy')==='1')continue;b.disabled=!on;if(on)b.removeAttribute('title');else b.title='Enter the PIN to use this';}
 var p=$('homepair');if(p)p.hidden=on;
}
function runHome(btn){
 if(!key()){pairShow(true);return;}
 if(btn.getAttribute('data-busy')==='1')return;
 var script=btn.getAttribute('data-script'),act=btn.getAttribute('data-do'),lbl=btn.getAttribute('data-lbl')||btn.textContent;
 btn.setAttribute('data-lbl',lbl);
 if(btn.getAttribute('data-confirm')&&btn.getAttribute('data-armed')!=='1'){btn.setAttribute('data-armed','1');btn.classList.add('arm');btn.textContent='Tap again to open';setTimeout(function(){if(btn.getAttribute('data-armed')==='1'&&btn.getAttribute('data-busy')!=='1'){btn.removeAttribute('data-armed');btn.classList.remove('arm');btn.textContent=lbl;}},4000);return;}
 btn.removeAttribute('data-armed');btn.classList.remove('arm');btn.setAttribute('data-busy','1');btn.disabled=true;
 btn.classList.remove('ok','bad');btn.textContent='…';
 var ac=typeof AbortController!=='undefined'?new AbortController():null,timer=setTimeout(function(){if(ac)ac.abort();},12000);
 (act?apiPost('/ha-do',{action:act},ac&&ac.signal):apiPost('/ha-script',{script:script},ac&&ac.signal)).then(function(j){
  btn.classList.add(j.ok?'ok':'bad');btn.textContent=j.ok?'OK':'Fail';
  if(j.status===401){pairShow(true);syncHome();}
 }).catch(function(){btn.classList.add('bad');btn.textContent='Fail';}).then(function(){
  clearTimeout(timer);
  setTimeout(function(){btn.classList.remove('ok','bad');btn.textContent=lbl;btn.removeAttribute('data-busy');syncHome();},1600);
 });
}
var homeEl=$('home');
if(homeEl)homeEl.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[data-script],button[data-do]');if(b)runHome(b);});
var ho=$('homeopen'),hx=$('homex');
if(ho)ho.onclick=function(){homeEl.hidden=false;syncHome();};
if(hx)hx.onclick=function(){homeEl.hidden=true;};
var homePair=$('homepair');
if(homePair)homePair.onclick=function(){pairShow(true);};
syncHome();
