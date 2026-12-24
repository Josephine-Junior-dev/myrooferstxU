function send(res,status,obj){res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("Pragma","no-cache");res.setHeader("X-Content-Type-Options","nosniff");res.status(status).json(obj)}
module.exports=async function handler(req,res){
 if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
 return send(res,503,{error:"Photorealistic roof image editing is not connected yet. Your Groq key can power roofing chat and photo understanding, but a separate image-generation/editing provider is required to render the new roof finish. No image was sent or charged for this request."});
};
