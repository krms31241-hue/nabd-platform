const {pipe,who,hit}=require('./_lib');
const {welcome}=require('./_mail');
const EMAIL=/^[a-z0-9][^\s@]*@[^\s@]+\.[^\s@]+$/i;
const LANGS=['ar','en','fr','it','zh'];
module.exports=async (req,res)=>{
  if(req.method!=='POST')return res.status(405).json({ok:false});
  const b=req.body||{};
  if(b.website)return res.status(200).json({ok:true});            // honeypot: pretend success
  if(!(Number(b.ts)>=1500))return res.status(200).json({ok:true}); // submitted too fast: bot
  if(b.consent!==true)return res.status(400).json({ok:false,error:'consent'});
  const email=typeof b.email==='string'?b.email.trim().toLowerCase():'';
  if(email.length>254||!EMAIL.test(email))return res.status(400).json({ok:false,error:'invalid'});
  const lang=LANGS.indexOf(b.lang)>-1?b.lang:'en';
  if(!process.env.UPSTASH_REDIS_REST_URL||!process.env.UPSTASH_REDIS_REST_TOKEN)return res.status(500).json({ok:false,error:'storage'});
  try{
    if(!(await hit('nabd:rl:sub:'+who(req),5,60)))return res.status(429).json({ok:false,error:'rate'});
    const val=JSON.stringify({at:new Date().toISOString(),lang:lang,c:1});
    const r=await pipe([['HSETNX','nabd:leads',email,val]]);
    if(r[0]===1)await welcome(email,lang);
    return res.status(200).json({ok:true});
  }catch(e){return res.status(502).json({ok:false});}
};
