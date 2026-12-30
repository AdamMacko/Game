// Vercel funkcia: vráti hre zoznam STUN/TURN serverov, aby sa mobily spojili aj cez mobilné dáta.
// Prístupy sú v nastaveniach Vercelu (Settings → Environment Variables), nie v kóde:
//   METERED_APP + METERED_KEY  názov aplikácie a API kľúč z dashboard.metered.ca
//   alebo TURN_ICE             celé pole iceServers ako JSON, skopírované z Metered dashboardu
module.exports=async(req,res)=>{
  res.setHeader("Cache-Control","no-store");
  try{
    if(process.env.TURN_ICE)return res.status(200).json(JSON.parse(process.env.TURN_ICE));
    const app=process.env.METERED_APP,key=process.env.METERED_KEY;
    if(!app||!key)return res.status(404).json({error:"TURN nie je nastavený"});
    const r=await fetch(`https://${app}.metered.live/api/v1/turn/credentials?apiKey=${encodeURIComponent(key)}`);
    if(!r.ok)return res.status(502).json({error:"Metered vrátil "+r.status});
    res.status(200).json(await r.json());
  }catch(e){res.status(500).json({error:"TURN sa nepodarilo načítať"})}
};
