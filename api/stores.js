const {redis,pipe,adminOk}=require('./_lib');
const S=require('./_stores');
const hasRedis=function(){return process.env.UPSTASH_REDIS_REST_URL&&process.env.UPSTASH_REDIS_REST_TOKEN;};
module.exports=async (req,res)=>{
  try{
    if(req.method==='GET'&&!(req.query&&req.query.scope==='admin')){
      let cfg=S.defaults();
      if(hasRedis()){try{cfg=S.load(await redis(['GET','nabd:stores']));}catch(e){}}
      res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=300');
      return res.status(200).json({ok:true,stores:S.publicStores(cfg)});
    }
    if(!(await adminOk(req,res)))return;
    if(!hasRedis())return res.status(500).json({ok:false,error:'storage'});
    const cur=S.load(await redis(['GET','nabd:stores'])),now=new Date().toISOString();
    if(req.method==='GET')return res.status(200).json({ok:true,config:cur,warnings:S.warnings(cur)});
    let next,entries;
    if(req.method==='PUT'){
      next=S.merge(cur,(req.body||{}).stores);next.updated_at=now;entries=S.diff(cur,next,'local_admin',now,false);
    }else if(req.method==='POST'&&(req.body||{}).action==='reset'){
      next=S.defaults();next.updated_at=now;entries=S.diff(cur,next,'local_admin',now,true);
    }else return res.status(405).json({ok:false});
    const cmds=[['SET','nabd:stores',JSON.stringify(next)]];
    if(entries.length)cmds.push(['LPUSH','nabd:audit'].concat(entries.slice().reverse().map(function(e){return JSON.stringify(e);})));
    await pipe(cmds);
    return res.status(200).json({ok:true,config:next,warnings:S.warnings(next),audit_added:entries.length});
  }catch(e){
    if(e&&e.code)return res.status(400).json({ok:false,error:e.code,store:e.store});
    return res.status(502).json({ok:false});
  }
};
