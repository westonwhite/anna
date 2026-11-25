// Pairing form + startup timers. The pairing code is exchanged with the Worker; the result is stored only in this browser.
function pairShow(on){$('pairbox').hidden=!on;if(on){$('pairmsg').className='';$('pairmsg').textContent='Ask Weston for a 6-digit code. You only do this once — it is not an API key.';setTimeout(function(){$('paircode').focus();},50);}}
$('pairx').onclick=function(){pairShow(false);};
$('paircode').addEventListener('input',function(){this.value=this.value.replace(/\D/g,'').slice(0,6);});
$('pairform').addEventListener('submit',function(ev){ev.preventDefault();var code=$('paircode').value.replace(/\D/g,''),m=$('pairmsg');
 if(code.length!==6){m.className='bad';m.textContent='Enter all 6 digits.';return;}
 $('pairgo').disabled=true;m.className='';m.textContent='Pairing…';
 fetch(WORKER+'/pair/redeem',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:code}),cache:'no-store'}).then(function(r){
  if(r.ok)return r.json().then(function(j){if(!j.k)throw new Error('bad response');
   try{localStorage.setItem(WK_KEY,j.k);}catch(e){throw new Error('this browser blocked storage');}
   $('paircode').value='';m.className='ok';m.textContent='Paired ✓';setTimeout(function(){pairShow(false);},900);carAndEta();cars();});
  m.className='bad';m.textContent=r.status===404?'Invalid or expired code. Get a new one and try again.':r.status===429?'Too many attempts. Wait 10 minutes.':'Pairing failed (HTTP '+r.status+').';})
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
