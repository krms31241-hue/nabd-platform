const crypto=require('crypto');
const {pipe,redis,who}=require('./_lib');
function same(a,b){const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length===y.length&&crypto.timingSafeEqual(x,y);}
module.exports=async (req,res)=>{
  res.setHeader('Cache-Control','no-store');
  const key=process.env.ADMIN_KEY;
  if(!key)return res.status(401).json({ok:false});
  try{
    const fk='nabd:rl:adm:'+who(req);
    if((Number(await redis(['GET',fk]))||0)>=8)return res.status(429).json({ok:false});
    if(!same(req.headers['x-admin-key'],key)){await pipe([['INCR',fk],['EXPIRE',fk,900]]);return res.status(401).json({ok:false});}
    if(req.method==='GET'){
      const flat=(await redis(['HGETALL','nabd:leads']))||[];
      const leads=[];
      for(let i=0;i<flat.length;i+=2){
        let v;try{v=JSON.parse(flat[i+1]);}catch(e){v=null;}
        if(!v||typeof v!=='object')v={at:flat[i+1]};
        leads.push({email:flat[i],at:v.at||'',lang:v.lang||'',consent:!!v.c,unsub:!!v.u});
      }
      leads.sort(function(a,b){return a.at<b.at?1:-1;});
      return res.status(200).json({ok:true,total:leads.length,leads:leads});
    }
    if(req.method==='DELETE'){
      const email=String((req.body&&req.body.email)||'').trim().toLowerCase();
      if(!email)return res.status(400).json({ok:false});
      await redis(['HDEL','nabd:leads',email]);
      return res.status(200).json({ok:true});
    }
    return res.status(405).json({ok:false});
  }catch(e){return res.status(502).json({ok:false});}
};
