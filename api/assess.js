const MODEL=process.env.GROQ_VISION_MODEL||"meta-llama/llama-4-scout-17b-16e-instruct";
function send(res,status,obj){res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("Pragma","no-cache");res.setHeader("X-Content-Type-Options","nosniff");res.status(status).json(obj)}
module.exports=async function handler(req,res){
 if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
 if(!process.env.GROQ_API_KEY)return send(res,503,{error:"Groq is not configured. Add GROQ_API_KEY privately to this Vercel project's Environment Variables, then redeploy."});
 const {image,concern,whenSeen,details}=req.body||{};
 if(typeof image!=="string"||!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(image))return send(res,400,{error:"Upload a JPG, PNG or WEBP roof photograph."});
 if(image.length>10500000)return send(res,413,{error:"Photo is too large. Please use an image under approximately 7 MB."});
 try{
  const prompt="Examine this homeowner roof photograph and concern. Only describe visible evidence; distinguish observation from possibility. If the roof is not clearly visible, say so. Never declare a roof safe/unsafe, confirm hail damage, determine cause, estimate repair costs, determine insurance coverage, or prescribe repairs. Never infer hidden damage. Include: Summary; Visible observations; What cannot be confirmed from this image; Recommended safe next steps; urgency guidance. Recommend an in-person inspection for definitive assessment. For active water ingress, advise protecting people/property and contacting a qualified professional promptly. Never tell anyone to climb onto a roof. Homeowner concern: "+String(concern||"Not specified").slice(0,250)+". First noticed: "+String(whenSeen||"Not specified").slice(0,100)+". Additional details: "+String(details||"None").slice(0,800)+". End with: AI preliminary guidance only—not a professional inspection, engineering opinion, insurance determination, or repair quote.";
  const r=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+process.env.GROQ_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({
   model:MODEL,temperature:0.15,max_tokens:950,
   messages:[{role:"user",content:[{type:"text",text:prompt},{type:"image_url",image_url:{url:image}}]}]
  })});
  const data=await r.json();if(!r.ok)return send(res,r.status>=500?502:r.status,{error:data.error?.message||"Groq vision request failed."});
  const report=data.choices?.[0]?.message?.content?.trim();if(!report)return send(res,502,{error:"The AI could not prepare a report from this image. Try a clearer photo."});
  return send(res,200,{report,model:MODEL,provider:"Groq",disclaimer:"AI preliminary guidance only. A qualified professional must inspect the roof."});
 }catch(e){return send(res,502,{error:"Could not reach Groq. Please try again."})}
};
