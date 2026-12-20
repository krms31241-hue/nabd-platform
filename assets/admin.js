var $=function(i){return document.getElementById(i)},K='',L=[];
function say(t){$('msg').textContent=t||''}
function hdr(){return{'x-admin-key':K,'content-type':'application/json'}}
function draw(){
  var rows=$('rows');rows.textContent='';
  var today=new Date().toISOString().slice(0,10),wk=Date.now()-7*864e5;
  $('n1').textContent=L.length;
  $('n2').textContent=L.filter(function(x){return x.at.slice(0,10)===today}).length;
  $('n3').textContent=L.filter(function(x){return Date.parse(x.at)>=wk}).length;
  L.forEach(function(x){
    var tr=document.createElement('tr'),a=document.createElement('td'),b=document.createElement('td'),l=document.createElement('td'),s=document.createElement('td'),c=document.createElement('td'),d=document.createElement('button');
    a.className='e';a.textContent=x.email;b.textContent=x.at.slice(0,10);l.textContent=x.lang||'';s.textContent=x.unsub?'ألغى الاشتراك':'مشترك';
    d.className='g';d.type='button';d.textContent='حذف';
    d.onclick=function(){if(!confirm('حذف '+x.email+'؟'))return;
      fetch('/api/leads',{method:'DELETE',headers:hdr(),body:JSON.stringify({email:x.email})}).then(function(r){if(r.ok){L=L.filter(function(y){return y!==x});draw()}else say('تعذر الحذف.')})};
    c.appendChild(d);tr.appendChild(a);tr.appendChild(b);tr.appendChild(l);tr.appendChild(s);tr.appendChild(c);rows.appendChild(tr)});
}
function load(){
  say('');
  fetch('/api/leads',{headers:hdr()}).then(function(r){
    if(r.status===401){sessionStorage.removeItem('k');say('المفتاح غير صحيح.');return null}
    if(!r.ok){say('تعذر الاتصال بقاعدة البيانات. راجع متغيرات البيئة.');return null}
    return r.json()}).then(function(j){
    if(!j)return;L=j.leads;$('login').hidden=true;$('app').hidden=false;draw()}).catch(function(){say('تعذر الاتصال.')});
}
$('go').onclick=function(){K=$('key').value.trim();if(!K)return;try{sessionStorage.setItem('k',K)}catch(e){}load()};
$('out').onclick=function(){try{sessionStorage.removeItem('k')}catch(e){}location.reload()};
$('copy').onclick=function(){var t=L.filter(function(x){return !x.unsub}).map(function(x){return x.email}).join('\n');
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){say('تم النسخ.')}).catch(function(){say('تعذر النسخ.')})};
$('csv').onclick=function(){
  var safe=function(v){return /^[=+\-@]/.test(v)?"'"+v:v};
  var t='\ufeffemail,date,lang,consent,unsubscribed\n'+L.map(function(x){return safe(x.email)+','+x.at+','+x.lang+','+(x.consent?'yes':'')+','+(x.unsub?'yes':'')}).join('\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='nabd-leads.csv';a.click()};
try{K=sessionStorage.getItem('k')||'';if(K)load()}catch(e){}
