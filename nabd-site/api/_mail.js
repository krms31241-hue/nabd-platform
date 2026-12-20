const crypto=require('crypto');
const secret=function(){return process.env.UNSUB_SECRET||process.env.ADMIN_KEY||'';};
const sign=function(e){return crypto.createHmac('sha256',secret()).update(e).digest('hex').slice(0,32);};
const base=function(){return process.env.SITE_URL||(process.env.VERCEL_URL?'https://'+process.env.VERCEL_URL:'');};
const TXT={
  ar:['مرحبا بك في نبض','شكرا لتسجيل اهتمامك بنبض. سنراسلك عند الإطلاق.','لإلغاء الاشتراك:'],
  en:['Welcome to Nabd','Thanks for registering your interest in Nabd. We’ll email you when we launch.','Unsubscribe:'],
  fr:['Bienvenue sur Nabd','Merci de votre intérêt pour Nabd. Nous vous écrirons au lancement.','Se désabonner :'],
  it:['Benvenuto su Nabd','Grazie per l’interesse in Nabd. Ti scriveremo al lancio.','Annulla l’iscrizione:'],
  zh:['欢迎来到 Nabd','感谢你登记关注 Nabd，上线时我们会通知你。','取消订阅：']
};
async function welcome(email,lang){
  const key=process.env.RESEND_API_KEY,from=process.env.FROM_EMAIL;
  if(!key||!from||!secret()||!base())return;
  const t=TXT[lang]||TXT.en,link=base()+'/api/unsubscribe?e='+encodeURIComponent(email)+'&t='+sign(email);
  try{
    await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({from:from,to:[email],subject:t[0],text:t[1]+'\n\n'+t[2]+' '+link,headers:{'List-Unsubscribe':'<'+link+'>'}}),signal:AbortSignal.timeout(5000)});
  }catch(e){}
}
module.exports={welcome,sign};
