function send(res,status,obj){res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("Pragma","no-cache");res.setHeader("X-Content-Type-Options","nosniff");res.status(status).json(obj)}
module.exports=async function handler(req,res){
 if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
 const {image,concern,whenSeen,details}=req.body||{};
 if(typeof image!=="string"||!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(image))return send(res,400,{error:"Upload a JPG, PNG or WEBP roof photograph."});
 if(image.length>4200000)return send(res,413,{error:"Photo is too large for the secure preview service. Choose a smaller image."});
 const url=process.env.SUPABASE_URL||"https://ptluwoeogfkqavhspdjj.supabase.co";
 const key=process.env.SUPABASE_ANON_KEY || req.body?.supabaseAnonKey;
 if(!key)return send(res,503,{error:"Supabase connection is not configured. Add SUPABASE_ANON_KEY to this Vercel project and redeploy."});
 try{
  const r=await fetch(url+"/functions/v1/roofing-ai",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({action:"assess",image,concern,whenSeen,details})});
  const data=await r.json();if(!r.ok)return send(res,r.status>=500?502:r.status,{error:data.error||"The Garage AI service could not complete the assessment."});
  return send(res,200,data);
 }catch(e){return send(res,502,{error:"Could not reach the Garage Supabase AI service. Please try again."})}
};