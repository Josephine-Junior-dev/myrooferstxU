function send(res,status,obj){
 res.setHeader("Cache-Control","no-store, max-age=0");
 res.setHeader("X-Content-Type-Options","nosniff");
 res.status(status).json(obj);
}
const allowedMaterials={
 shingle:"architectural asphalt shingles with realistic overlapping shingle courses",
 metal:"standing-seam metal roofing with clean raised vertical seams",
 slate:"natural slate roofing with subtle irregular slate texture",
 tile:"high-quality clay roof tiles with realistic curved tile profiles"
};
const allowedColours={
 Charcoal:"deep charcoal grey", "Weathered brown":"weathered dark brown",
 "Slate grey":"cool slate grey", Burgundy:"muted burgundy red",
 Sand:"warm sand beige", "Deep blue":"deep blue-grey"
};
module.exports=async function handler(req,res){
 if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
 const token=process.env.REPLICATE_API_TOKEN;
 if(!token)return send(res,503,{error:"Photorealistic image editing is not configured yet. The site owner must add REPLICATE_API_TOKEN to Vercel environment variables."});
 const {image,material,colour}=req.body||{};
 if(typeof image!=="string"||!/^data:image\/(jpeg|png|webp);base64,/.test(image))return send(res,400,{error:"A valid marked roof photo is required."});
 if(image.length>1400000)return send(res,413,{error:"Photo is too large. Please use a smaller image and try again."});
 const materialText=allowedMaterials[material];
 const colourText=allowedColours[colour];
 if(!materialText||!colourText)return send(res,400,{error:"Choose a valid roofing material and colour."});
 const prompt="Edit this exact real estate photograph into a highly photorealistic roofing renovation preview. The homeowner has marked the roof area with a translucent red overlay and red boundary. Replace ONLY the roof surface inside that marked boundary with "+colourText+" "+materialText+". Remove all red markup completely. Keep the house architecture, roof geometry, ridgelines, slopes, chimneys, gutters, fascia, windows, walls, landscaping, trees, sky, shadows, camera angle, perspective, framing and every other object unchanged. Preserve the exact original building and scene. Make the new roof physically plausible, with realistic material texture, natural lighting, accurate perspective and consistent shadows. Do not redesign or enlarge the house. Do not add text, logos, people, or extra structures. If the marked area is ambiguous, make the smallest conservative roof-only change.";
 try{
  const upstream=await fetch("https://api.replicate.com/v1/predictions",{
   method:"POST",
   headers:{Authorization:"Bearer "+token,"Content-Type":"application/json",Prefer:"wait=60"},
   body:JSON.stringify({version:"black-forest-labs/flux-kontext-pro",input:{prompt,input_image:image,aspect_ratio:"match_input_image",output_format:"jpg",safety_tolerance:2,prompt_upsampling:false}})
  });
  const data=await upstream.json().catch(()=>({}));
  if(!upstream.ok)return send(res,upstream.status===429?429:502,{error:data.detail||data.error||"The image editing provider could not process this photo. Please try again."});
  if(data.status==="failed"||data.status==="canceled")return send(res,502,{error:data.error||"The image edit did not complete. Please try again."});
  let output=data.output;
  if(Array.isArray(output))output=output[0];
  if(output&&typeof output==="object"&&output.url)output=output.url;
  if(typeof output!=="string"||!/^https:\/\//.test(output))return send(res,504,{error:"The image editor is still processing. Please try again in a moment."});
  return send(res,200,{image:output,provider:"FLUX.1 Kontext Pro",note:"AI-generated visual concept. Confirm materials and measurements with a roofing professional."});
 }catch(e){
  return send(res,502,{error:"Could not reach the image editing provider. Please try again."});
 }
};
