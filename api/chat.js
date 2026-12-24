function send(res,status,obj){res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("Pragma","no-cache");res.setHeader("X-Content-Type-Options","nosniff");res.status(status).json(obj)}
module.exports=async function handler(req,res){
 if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
 const message=String(req.body?.message||"").trim();
 if(!message||message.length>1800)return send(res,400,{error:"Enter a question of up to 1,800 characters."});
 const url=process.env.SUPABASE_URL||"https://ptluwoeogfkqavhspdjj.supabase.co";
 const key=process.env.SUPABASE_ANON_KEY || req.body?.supabaseAnonKey;
 if(!key)return send(res,503,{error:"Supabase connection is not configured. Add SUPABASE_ANON_KEY to this Vercel project and redeploy."});
 try{
  const r=await fetch(url+"/functions/v1/roofing-ai",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({action:"chat",message})});
  const data=await r.json();if(!r.ok)return send(res,r.status>=500?502:r.status,{error:data.error||"The Garage AI service could not complete the request."});
  return send(res,200,data);
 }catch(e){return send(res,502,{error:"Could not reach the Garage Supabase AI service. Please try again."})}
};