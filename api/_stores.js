const IDS=['pwa','apk','samsung','huawei','google_play','app_store'];
const NAMES={pwa:'PWA',apk:'APK / GitHub Releases',samsung:'Samsung Galaxy Store',huawei:'Huawei AppGallery',google_play:'Google Play',app_store:'App Store'};
const ON={pwa:true,apk:true};
function defaults(){const s={};IDS.forEach(function(id){s[id]={name:NAMES[id],enabled:!!ON[id],url:''};});return {version:1,updated_at:null,stores:s};}
function bad(code,id){const e=new Error(code);e.code=code;e.store=id;return e;}
function normUrl(u,id){
  if(u===undefined||u===null)return '';
  if(typeof u!=='string')throw bad('bad_url',id);
  u=u.trim();if(!u)return '';
  if(u.length>500)throw bad('bad_url',id);
  let p;try{p=new URL(u);}catch(e){throw bad('bad_url',id);}
  if(p.protocol!=='https:'||p.username||p.password)throw bad('bad_url',id);
  return p.href;
}
function load(raw){
  const d=defaults();let j;
  try{j=typeof raw==='string'?JSON.parse(raw):null;}catch(e){j=null;}
  if(!j||typeof j!=='object')return d;
  IDS.forEach(function(id){
    const s=j.stores&&j.stores[id];if(!s)return;
    if(typeof s.enabled==='boolean')d.stores[id].enabled=s.enabled;
    try{d.stores[id].url=normUrl(s.url,id);}catch(e){}
  });
  d.updated_at=j.updated_at||null;return d;
}
function merge(base,input){
  if(!input||typeof input!=='object')throw bad('bad_input');
  const out=JSON.parse(JSON.stringify(base));
  Object.keys(input).forEach(function(id){
    if(IDS.indexOf(id)<0)throw bad('unknown_store',id);
    const v=input[id]||{};
    if('enabled' in v){if(typeof v.enabled!=='boolean')throw bad('bad_enabled',id);out.stores[id].enabled=v.enabled;}
    if('url' in v)out.stores[id].url=normUrl(v.url,id);
  });
  return out;
}
function diff(a,b,actor,now,reset){
  const out=[];
  IDS.forEach(function(id){
    const x=a.stores[id],y=b.stores[id],base={store_id:id,store_name:y.name,actor:actor,timestamp:now};
    if(reset){
      if(x.enabled!==y.enabled||x.url!==y.url)out.push(Object.assign({},base,{action:'reset_defaults',old_value:{enabled:x.enabled,url:x.url},new_value:{enabled:y.enabled,url:y.url}}));
      return;
    }
    if(x.enabled!==y.enabled)out.push(Object.assign({},base,{action:y.enabled?'enabled':'disabled',old_value:x.enabled,new_value:y.enabled}));
    if(x.url!==y.url)out.push(Object.assign({},base,{action:'url_updated',old_value:x.url,new_value:y.url}));
  });
  return out;
}
const warnings=function(c){return IDS.filter(function(id){return c.stores[id].enabled&&!c.stores[id].url;});};
const publicStores=function(c){return IDS.filter(function(id){return c.stores[id].enabled&&c.stores[id].url;}).map(function(id){return {id:id,name:c.stores[id].name,url:c.stores[id].url};});};
module.exports={IDS,defaults,load,merge,diff,warnings,publicStores,normUrl};
