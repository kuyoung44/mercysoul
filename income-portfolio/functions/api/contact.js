import {clean,json,sameOrigin,supabaseReady,supabaseRequest,validEmail} from "../_lib.js";
export async function onRequestPost({request,env}){
 if(!sameOrigin(request))return json({error:"Request origin could not be verified."},403);
 if(!supabaseReady(env))return json({error:"Enquiry service is not configured yet. Please try again later."},503);
 let body;try{body=await request.json();}catch{return json({error:"Please submit a valid enquiry."},400);}
 if(clean(body.website,200))return json({ok:true},202);
 const name=clean(body.name,100),email=clean(body.email,180).toLowerCase(),company=clean(body.company,120),service=clean(body.service,80),budget=clean(body.budget,80),message=clean(body.message,3000);
 if(name.length<2||!validEmail(email)||service.length<2||message.length<10)return json({error:"Please provide your name, a valid email, a service and a project message."},400);
 const response=await supabaseRequest(env,"mercysoul_leads",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({name,email,company:company||null,service_interest:service,budget:budget||null,message,status:"new"})});
 if(!response.ok)return json({error:"We could not save your enquiry. Please try again later."},502);
 return json({ok:true},201);
}