const crypto=require('crypto');
async function pipe(cmds){
  const r=await fetch(process.env.UPSTASH_REDIS_REST_URL+'/pipeline',{method:'POST',headers:{Authorization:'Bearer '+process.env.UPSTASH_REDIS_REST_TOKEN},body:JSON.stringify(cmds)});
  if(!r.ok)throw new Error('redis');
  return (await r.json()).map(function(x){return x.result;});
}
async function redis(cmd){return (await pipe([cmd]))[0];}
function who(req){
  const raw=String((req.headers['x-forwarded-for']||'').split(',')[0]||(req.socket&&req.socket.remoteAddress)||'x').trim();
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0,16);
}
async function hit(key,limit,sec){
  const k=key+':'+Math.floor(Date.now()/(sec*1000));
  const r=await pipe([['INCR',k],['EXPIRE',k,sec*2]]);
  return r[0]<=limit;
}
async function adminOk(req,res){
  res.setHeader('Cache-Control','no-store');
  const key=process.env.ADMIN_KEY;
  if(!key){res.status(401).json({ok:false});return false;}
  const fk='nabd:rl:adm:'+who(req);
  if((Number(await redis(['GET',fk]))||0)>=8){res.status(429).json({ok:false});return false;}
  const a=Buffer.from(String(req.headers['x-admin-key']||'')),b=Buffer.from(key);
  if(!(a.length===b.length&&crypto.timingSafeEqual(a,b))){await pipe([['INCR',fk],['EXPIRE',fk,900]]);res.status(401).json({ok:false});return false;}
  return true;
}
module.exports={pipe,redis,who,hit,adminOk};
