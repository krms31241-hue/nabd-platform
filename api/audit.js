const {redis,adminOk}=require('./_lib');
module.exports=async (req,res)=>{
  if(req.method!=='GET')return res.status(405).json({ok:false});
  if(!(await adminOk(req,res)))return;
  try{
    const raw=(await redis(['LRANGE','nabd:audit',0,-1]))||[];
    const entries=raw.map(function(x){try{return JSON.parse(x);}catch(e){return null;}}).filter(Boolean);
    entries.sort(function(a,b){return a.timestamp<b.timestamp?1:a.timestamp>b.timestamp?-1:0;});
    return res.status(200).json({ok:true,total:entries.length,entries:entries});
  }catch(e){return res.status(502).json({ok:false});}
};
