function send(res,status,obj){res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("Pragma","no-cache");res.setHeader("X-Content-Type-Options","nosniff");res.status(status).json(obj)}
function decodeDataUrl(value,types){
 const m=String(value||"").match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
 if(!m||!types.includes(m[1]))throw new Error("Use a JPG, PNG or WEBP image.");
 return {mime:m[1],buffer:Buffer.from(m[2],"base64")};
}
module.exports=async function handler(req,res){
 if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
 if(!process.env.OPENAI_API_KEY)return send(res,503,{error:"AI service is not configured yet. Add OPENAI_API_KEY to the Vercel project environment."});
 try{
  const {image,markup,material="architectural shingles",colour="charcoal"}=req.body||{};
  const source=decodeDataUrl(image,["image/jpeg","image/png","image/webp"]);
  const guide=decodeDataUrl(markup,["image/png"]);
  if(source.buffer.length>7*1024*1024||guide.buffer.length>3*1024*1024)return send(res,413,{error:"Please use a smaller photo (under 7 MB)."});
  const form=new FormData();
  form.append("model","gpt-image-2.6-sunburst");
  form.append("image[]",new Blob([source.buffer],{type:source.mime}),"home-photo."+({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[source.mime]));
  form.append("image[]",new Blob([guide.buffer],{type:"image/png"}),"roof-selection.png");
  form.append("prompt","The first image is the original house photograph. The second image is a visual guide showing the selected roof area in red. Photorealistically renovate ONLY the roof area indicated by the red marked outline/markup. This is an approximate visual guide, not a pixel-perfect mask. Replace the existing roof finish with "+String(material).slice(0,60)+" in "+String(colour).slice(0,40)+". Preserve the exact house architecture, roof geometry, roof pitch, ridgelines, chimneys, gutters, windows, walls, landscaping, vehicles, sky, camera angle, perspective, lighting and every object outside the marked roof area. Do not add dormers, change roof shape, enlarge the house, or alter anything outside the roof. Keep the result realistic like a professional roofing material visualization. If the marked boundary is ambiguous, make the smallest plausible change and preserve the original image.");
  form.append("quality","high");form.append("size","auto");form.append("output_format","jpeg");
  const r=await fetch("https://api.openai.com/v1/images/edits",{method:"POST",headers:{Authorization:"Bearer "+process.env.OPENAI_API_KEY},body:form});
  const data=await r.json();if(!r.ok)return send(res,r.status>=500?502:r.status,{error:data.error?.message||"The image editing provider rejected this request."});
  const b64=data.data?.[0]?.b64_json;if(!b64)return send(res,502,{error:"The image model did not return an edited image."});
  return send(res,200,{image:"data:image/jpeg;base64,"+b64,model:"gpt-image-2.6-sunburst"});
 }catch(e){return send(res,400,{error:e.message||"Could not process this photo."})}
};
