const MODEL = process.env.OPENAI_TEXT_MODEL || "gpt-6-luna";
function send(res,status,obj){res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("Pragma","no-cache");res.setHeader("X-Content-Type-Options","nosniff");res.status(status).json(obj)}
function extractText(data){
  if(data.output_text)return data.output_text;
  const out=[];(data.output||[]).forEach(item=>(item.content||[]).forEach(c=>{if(c.type==="output_text"&&c.text)out.push(c.text)}));
  return out.join("\n").trim();
}
module.exports=async function handler(req,res){
  if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
  if(!process.env.OPENAI_API_KEY)return send(res,503,{error:"AI service is not configured yet. Add OPENAI_API_KEY to the Vercel project environment."});
  const message=String(req.body?.message||"").trim();
  if(!message||message.length>1800)return send(res,400,{error:"Enter a question of up to 1,800 characters."});
  try{
    const r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({
      model:MODEL,max_output_tokens:500,
      instructions:"You are the homeowner-facing roofing information assistant for a proposed MyRoofersTX website add-on serving the Dallas–Fort Worth area. Be warm, concise and practical. Give general roofing education only. Never claim to be an employee or make promises about pricing, availability, warranties, coverage, or services not supplied in the conversation. For leaks, advise safe steps and prompt professional help; never advise climbing onto roofs. For insurance, do not interpret policy coverage or act as a public adjuster. Do not diagnose structural safety. Encourage the visitor to use the company's official contact form for an inspection or estimate. If asked for a company-specific fact you cannot verify, say so.",
      input:message
    })});
    const data=await r.json();if(!r.ok)return send(res,r.status>=500?502:r.status,{error:data.error?.message||"AI provider request failed."});
    const answer=extractText(data);if(!answer)return send(res,502,{error:"The AI returned an empty response. Please try again."});
    return send(res,200,{answer,model:MODEL});
  }catch(e){return send(res,502,{error:"Could not reach the AI service. Please try again."})}
};
