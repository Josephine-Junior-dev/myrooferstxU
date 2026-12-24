const MODEL=process.env.OPENAI_VISION_MODEL||"gpt-6-luna";
function send(res,status,obj){res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("Pragma","no-cache");res.setHeader("X-Content-Type-Options","nosniff");res.status(status).json(obj)}
function extractText(d){if(d.output_text)return d.output_text;const a=[];(d.output||[]).forEach(x=>(x.content||[]).forEach(c=>{if(c.type==="output_text"&&c.text)a.push(c.text)}));return a.join("\n").trim()}
module.exports=async function handler(req,res){
 if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
 if(!process.env.OPENAI_API_KEY)return send(res,503,{error:"AI service is not configured yet. Add OPENAI_API_KEY to the Vercel project environment."});
 const {image,concern,whenSeen,details}=req.body||{};
 if(typeof image!=="string"||!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(image))return send(res,400,{error:"Upload a JPG, PNG or WEBP roof photograph."});
 if(image.length>10500000)return send(res,413,{error:"Photo is too large. Please use an image under approximately 7 MB."});
 try{
  const r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({
   model:MODEL,max_output_tokens:850,
   instructions:"You are a cautious visual triage assistant supporting a roofing contractor. Examine the supplied homeowner photograph and the homeowner's stated concern. Only describe visible evidence; distinguish observation from possibility. If the image does not clearly show the roof, say so. Never declare a roof safe/unsafe, confirm hail damage, determine cause, estimate repair costs, determine insurance coverage, or prescribe repairs. Never infer hidden damage. Include: Summary; Visible observations; What cannot be confirmed from this image; Recommended safe next steps; urgency guidance. Use cautious language and recommend an in-person inspection for definitive assessment. For active water ingress, advise protecting people/property and contacting a qualified professional promptly. Never tell anyone to climb onto a roof. End with: AI preliminary guidance only—not a professional inspection, engineering opinion, insurance determination, or repair quote.",
   input:[{role:"user",content:[{type:"input_text",text:"Homeowner concern: "+String(concern||"Not specified").slice(0,250)+"\nFirst noticed: "+String(whenSeen||"Not specified").slice(0,100)+"\nAdditional details: "+String(details||"None").slice(0,800)+"\nCreate a preliminary photo-based roof concern report."},{type:"input_image",image_url:image,detail:"high"}]}]
  })});
  const data=await r.json();if(!r.ok)return send(res,r.status>=500?502:r.status,{error:data.error?.message||"Image assessment failed."});
  const report=extractText(data);if(!report)return send(res,502,{error:"The AI could not prepare a report from this image. Try a clearer photo."});
  return send(res,200,{report,model:MODEL,disclaimer:"AI preliminary guidance only. A qualified professional must inspect the roof."});
 }catch(e){return send(res,502,{error:"Could not reach the AI vision service. Please try again."})}
};
