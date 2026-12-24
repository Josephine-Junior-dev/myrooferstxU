const MODEL=process.env.GROQ_TEXT_MODEL||"llama-3.3-70b-versatile";
function send(res,status,obj){res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("Pragma","no-cache");res.setHeader("X-Content-Type-Options","nosniff");res.status(status).json(obj)}
module.exports=async function handler(req,res){
 if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
 if(!process.env.GROQ_API_KEY)return send(res,503,{error:"Groq is not configured. Add GROQ_API_KEY privately to this Vercel project's Environment Variables, then redeploy."});
 const message=String(req.body?.message||"").trim();
 if(!message||message.length>1800)return send(res,400,{error:"Enter a question of up to 1,800 characters."});
 try{
  const r=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+process.env.GROQ_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({
   model:MODEL,temperature:0.25,max_tokens:650,
   messages:[
    {role:"system",content:"You are a careful homeowner-facing roofing information assistant for an independent MyRoofersTX feature demonstration serving Dallas–Fort Worth. Be warm, concise and practical. Give general roofing education only. Never claim to be a company employee or make promises about pricing, availability, warranties, insurance coverage or services not confirmed. For leaks, advise safe steps and prompt professional help; never advise climbing onto roofs. Do not diagnose structural safety or interpret insurance policies. Encourage use of the official company contact form for an inspection or estimate. If a company-specific fact is unknown, say so."},
    {role:"user",content:message}
   ]
  })});
  const data=await r.json();if(!r.ok)return send(res,r.status>=500?502:r.status,{error:data.error?.message||"Groq request failed."});
  const answer=data.choices?.[0]?.message?.content?.trim();if(!answer)return send(res,502,{error:"The AI returned an empty response. Please try again."});
  return send(res,200,{answer,model:MODEL,provider:"Groq"});
 }catch(e){return send(res,502,{error:"Could not reach Groq. Please try again."})}
};
