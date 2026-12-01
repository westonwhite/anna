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
   $('paircode').value='';m.className='ok';m.textContent='Paired ✓';setTimeout(function(){pairShow(false);},900);homeSync();carAndEta();cars();});
  m.className='bad';m.textContent=r.status===404?'Invalid PIN. Try again.':r.status===429?'Too many attempts. Wait 15 minutes.':'Pairing failed (HTTP '+r.status+').';})
 .catch(function(e){m.className='bad';m.textContent='Pairing failed: '+e.message;}).then(function(){$('pairgo').disabled=false;});});

function homeClass(b,extra){b.className='hbtn'+(extra?' '+extra:'');}
function homeSync(){var root=$('home');if(!root)return;var on=!!key(),btns=root.querySelectorAll('button[data-script]'),i;
 for(i=0;i<btns.length;i++){if(btns[i].getAttribute('data-busy')==='1')continue;btns[i].disabled=!on;}
 var note=$('homepair');if(note)note.hidden=on;}
function homeRestore(b,label){setTimeout(function(){b.textContent=label;homeClass(b,'');b.removeAttribute('data-busy');b.disabled=!key();},1500);}
function homeTap(b){if(!b||b.disabled||b.getAttribute('data-busy')==='1')return;
 if(!key()){pairShow(true);return;}
 var script=b.getAttribute('data-script')||'';if(!/^grok_[a-z0-9_]+$/.test(script))return;
 var label=b.getAttribute('data-label')||b.textContent;b.setAttribute('data-label',label);
 b.setAttribute('data-busy','1');b.disabled=true;homeClass(b,'');b.textContent='…';
 var settled=false;
 function finish(text,cls){if(settled)return;settled=true;b.textContent=text;homeClass(b,cls);homeRestore(b,label);}
 var timer=setTimeout(function(){finish('Fail','bad');},20000);
 apiPost('/ha-script',{script:script}).then(function(j){clearTimeout(timer);finish(j&&j.ok?'OK':'Fail',j&&j.ok?'ok':'bad');})
  .catch(function(e){clearTimeout(timer);finish(e&&e.status===429?'Wait':'Fail','bad');});}
(function(){var root=$('home');if(!root)return;
 root.addEventListener('click',function(ev){var el=ev.target;
  while(el&&el!==root){if(el.id==='homepair'){pairShow(true);return;}if(el.getAttribute&&el.getAttribute('data-script')){homeTap(el);return;}el=el.parentNode;}});})();

tick();wx();headlines();todo();marine();acotar();homeSync();carAndEta();cars();
setInterval(tick,10000);
setInterval(function(){if(vis())wx();},10*60e3);
setInterval(function(){if(vis())headlines();},5*60e3);
setInterval(function(){if(vis()){todoRender();acCount();}},60e3);
setInterval(function(){if(vis()){todo();marine();acotar();}},30*60e3);
setInterval(function(){if(vis())carAndEta();},3*60e3);
setInterval(function(){if(vis())cars();},60e3);
document.addEventListener('visibilitychange',function(){if(vis()){homeSync();carAndEta();cars();}});
