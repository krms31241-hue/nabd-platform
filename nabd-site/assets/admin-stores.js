(function(){
var $=function(i){return document.getElementById(i)},cfg=null,loaded=false,audit=[];
var ORDER=['pwa','apk','samsung','huawei','google_play','app_store'];
var ACTIONS={enabled:'تفعيل',disabled:'إيقاف',url_updated:'تعديل الرابط',reset_defaults:'إعادة ضبط'};
function api(path,opt){opt=opt||{};opt.headers={'x-admin-key':K,'content-type':'application/json'};
  return fetch(path,opt).then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,status:r.status,j:j};});});}
function warnList(){return ORDER.filter(function(id){var s=cfg.stores[id];return s.enabled&&!s.url.trim();});}
function refresh(){
  var w=warnList();
  $('stWarn').textContent=w.length?'⚠ متاجر مفعّلة بلا رابط: '+w.map(function(id){return cfg.stores[id].name;}).join('، ')+' — لن تظهر للزوار حتى تضيف الرابط.':'';
  ORDER.forEach(function(id){
    var s=cfg.stores[id],b=document.querySelector('[data-bd="'+id+'"]');if(!b)return;
    b.className='bd'+(!s.enabled?'':(s.url.trim()?' on':' warn'));
    b.textContent=!s.enabled?'متوقف':(s.url.trim()?'مفعّل':'مفعّل بلا رابط');
  });
}
function drawStores(){
  var box=$('stList');box.textContent='';
  ORDER.forEach(function(id){
    var s=cfg.stores[id],row=document.createElement('div'),lab=document.createElement('label'),cb=document.createElement('input'),nm=document.createElement('span'),u=document.createElement('input'),bd=document.createElement('span');
    row.className='srow';cb.type='checkbox';cb.checked=s.enabled;cb.setAttribute('data-id',id);cb.setAttribute('aria-label',s.name);
    nm.textContent=s.name;lab.appendChild(cb);lab.appendChild(nm);
    u.type='url';u.value=s.url;u.placeholder='https://';u.setAttribute('data-url',id);u.setAttribute('aria-label','رابط '+s.name);
    bd.setAttribute('data-bd',id);
    cb.onchange=function(){cfg.stores[id].enabled=cb.checked;refresh();};
    u.oninput=function(){cfg.stores[id].url=u.value;refresh();};
    row.appendChild(lab);row.appendChild(u);row.appendChild(bd);box.appendChild(row);
  });
  refresh();
}
function fmt(v){if(typeof v==='boolean')return v?'مفعّل':'متوقف';if(v&&typeof v==='object')return (v.enabled?'مفعّل':'متوقف')+' · '+(v.url||'—');return v===''||v==null?'—':String(v);}
function drawAudit(){
  var fs=$('auStore').value,fa=$('auAct').value,rows=$('auRows');rows.textContent='';
  var list=audit.filter(function(e){return (!fs||e.store_id===fs)&&(!fa||e.action===fa);});
  $('auEmpty').textContent=list.length?'':'لا توجد سجلات.';
  list.forEach(function(e){
    var tr=document.createElement('tr');
    [new Date(e.timestamp).toLocaleString('ar-EG'),e.store_name,(ACTIONS[e.action]||e.action)+' ('+e.action+')',fmt(e.old_value),fmt(e.new_value),e.actor].forEach(function(t,i){
      var td=document.createElement('td');td.textContent=t;if(i===0)td.title=e.timestamp;if(i>=3&&i<=4)td.className='n';tr.appendChild(td);});
    rows.appendChild(tr);
  });
}
function loadAudit(){return api('/api/audit').then(function(r){if(r.ok){audit=r.j.entries||[];drawAudit();}});}
function loadAll(){
  loaded=true;
  var sel=$('auStore');ORDER.forEach(function(id){var o=document.createElement('option');o.value=id;o.textContent=id;sel.appendChild(o);});
  api('/api/stores?scope=admin',{method:'GET'}).then(function(r){
    if(!r.ok){$('stMsg').textContent='تعذر تحميل الإعدادات (تحقق من قاعدة البيانات).';return;}
    cfg=r.j.config;drawStores();return loadAudit();});
}
$('stSave').onclick=function(){
  var body={};ORDER.forEach(function(id){body[id]={enabled:cfg.stores[id].enabled,url:cfg.stores[id].url};});
  $('stMsg').textContent='';
  api('/api/stores',{method:'PUT',body:JSON.stringify({stores:body})}).then(function(r){
    if(!r.ok){$('stMsg').textContent=r.j&&r.j.error==='bad_url'?'رابط غير صالح لـ '+(r.j.store||'')+' (يجب أن يبدأ بـ https://).':'تعذر الحفظ.';return;}
    cfg=r.j.config;drawStores();$('stMsg').textContent='تم الحفظ ('+r.j.audit_added+' تغيير مسجّل).';return loadAudit();});
};
$('stReset').onclick=function(){
  if(!confirm('إعادة كل المتاجر إلى الإعدادات الافتراضية وحذف الروابط؟ سيُسجَّل الإجراء في السجل.'))return;
  api('/api/stores',{method:'POST',body:JSON.stringify({action:'reset'})}).then(function(r){
    if(!r.ok){$('stMsg').textContent='تعذر إعادة الضبط.';return;}
    cfg=r.j.config;drawStores();$('stMsg').textContent='تمت إعادة الضبط.';return loadAudit();});
};
$('auStore').onchange=drawAudit;$('auAct').onchange=drawAudit;
$('auExport').onclick=function(){
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(audit,null,2)],{type:'application/json'}));a.download='nabd-stores-audit.json';a.click();
};
var app=$('app');
function check(){if(!app.hidden&&!loaded)loadAll();}
new MutationObserver(check).observe(app,{attributes:true,attributeFilter:['hidden']});check();
})();
