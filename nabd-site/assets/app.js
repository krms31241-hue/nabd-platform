(function(){var s=document.getElementById('lang');if(!s)return;s.addEventListener('change',function(e){var m=location.pathname.match(/^\/(en|fr|it|zh)(\/.*)?$/),rest=m?(m[2]||'/'):location.pathname,l=e.target.value;location.href=(l==='ar'?'':'/'+l)+rest+location.hash;});})();
(function(){
var D=JSON.parse(document.getElementById('msgs').textContent),cur=document.documentElement.lang||'ar';
function T(k){return (D[cur]&&D[cur][k])||D.en[k]||D.ar[k]||'';}
var T_LOAD=Date.now();var CONTACT_EMAIL='nabdh202@gmail.com',ENDPOINT='/api/subscribe';
var mailEl=document.getElementById('mail');
if(CONTACT_EMAIL){var a=document.createElement('a');a.href='mailto:'+CONTACT_EMAIL;a.textContent=CONTACT_EMAIL;mailEl.textContent='';mailEl.appendChild(a);}
document.getElementById('go').addEventListener('click',function(){
  var v=document.getElementById('email').value.trim(),m=document.getElementById('msg');
  if(!/^\S+@\S+\.\S+$/.test(v)){m.textContent=T('m_bad');return;}
  if(!document.getElementById('consent').checked){m.textContent=T('m_consent');return;}
  if(ENDPOINT){fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:v,consent:true,lang:cur,website:document.getElementById('hp').value,ts:Date.now()-T_LOAD})}).then(function(r){m.textContent=r.ok?T('m_ok'):(r.status===429?T('m_rate'):T('m_fail'));if(r.ok)showShare();}).catch(function(){m.textContent=T('m_fail');});}
  else if(CONTACT_EMAIL){location.href='mailto:'+CONTACT_EMAIL+'?subject='+encodeURIComponent('تسجيل اهتمام بنبض')+'&body='+encodeURIComponent(v);m.textContent=T('m_mail');}
  else{m.textContent=T('m_off');}
});
document.getElementById('tbClose').addEventListener('click',function(){document.getElementById('topbar').hidden=true;});


function showShare(){var u=location.origin+location.pathname,t=T('sh_msg'),g=function(i){return document.getElementById(i);};
  g('shWa').href='https://wa.me/?text='+encodeURIComponent(t+' '+u);
  g('shFb').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(u);
  g('shX').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(t)+'&url='+encodeURIComponent(u);
  var c=g('shCp');c.onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){c.textContent=T('sh_done');}).catch(function(){});};
  g('share').hidden=false;}
fetch('/api/stores').then(function(r){return r.ok?r.json():null;}).then(function(j){
  if(!j||!j.stores||!j.stores.length)return;
  var box=document.getElementById('storeList');if(!box)return;box.textContent='';var n=0;
  j.stores.forEach(function(s){if(!/^https:\/\//.test(s.url))return;var a=document.createElement('a');a.className='store';a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=s.name;box.appendChild(a);n++;});
  if(!n)return;
  document.getElementById('download').hidden=false;var d=document.getElementById('dlNav');if(d)d.hidden=false;
  var tb=document.getElementById('topbar');if(tb){var sp=tb.querySelector('span'),ln=tb.querySelector('a');if(sp)sp.textContent=T('tb_live');if(ln){ln.textContent=T('tbl_live');ln.setAttribute('href','#download');}}
}).catch(function(){});
})();
