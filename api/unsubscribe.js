const crypto=require('crypto');
const {redis}=require('./_lib');
const {sign}=require('./_mail');
function same(a,b){const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length===y.length&&crypto.timingSafeEqual(x,y);}
const PAGE='<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><body style="font:18px/1.8 system-ui,sans-serif;text-align:center;padding:15vh 24px;background:#0e121e;color:#eef2ff"><p>تم إلغاء اشتراكك.</p><p>You have been unsubscribed.</p></body>';
module.exports=async (req,res)=>{
  res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','no-store');
  const e=String(req.query&&req.query.e||'').trim().toLowerCase(),t=req.query&&req.query.t;
  if(!e||!process.env.UPSTASH_REDIS_REST_URL||!(process.env.UNSUB_SECRET||process.env.ADMIN_KEY)||!same(t,sign(e)))return res.status(400).send('<meta charset="utf-8"><p>Invalid link / رابط غير صالح</p>');
  try{
    const raw=await redis(['HGET','nabd:leads',e]);
    if(raw){let v;try{v=JSON.parse(raw);}catch(x){v={at:raw};}
      v.u=new Date().toISOString();await redis(['HSET','nabd:leads',e,JSON.stringify(v)]);}
    return res.status(200).send(PAGE);
  }catch(x){return res.status(502).send('<meta charset="utf-8"><p>Error</p>');}
};
