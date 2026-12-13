import {clean,configReady,json,paystackRequest,sameOrigin,serviceFor,supabaseRequest,validEmail} from "../_lib.js";
export async function onRequestPost({request,env}){
 if(!sameOrigin(request))return json({error:"Request origin could not be verified."},403);
 if(!configReady(env))return json({error:"Secure checkout is not configured yet. Please contact MercySoul to agree your project first."},503);
 let body;try{body=await request.json();}catch{return json({error:"Please provide valid checkout details."},400);}
 const name=clean(body.name,100),email=clean(body.email,180).toLowerCase(),serviceId=clean(body.serviceId,40),service=serviceFor(serviceId);
 if(name.length<2||!validEmail(email)||!service)return json({error:"Please enter your name, a valid email and select an available service."},400);
 const amountNgn=Math.round(service.totalNgn/2),amountKobo=amountNgn*100,reference="MSD-"+crypto.randomUUID().replace(/-/g,"").toUpperCase();
 const inserted=await supabaseRequest(env,"mercysoul_orders",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({reference,service_id:serviceId,service_name:service.name,customer_name:name,customer_email:email,amount_ngn:amountNgn,amount_kobo:amountKobo,currency:"NGN",status:"pending"})});
 if(!inserted.ok)return json({error:"We could not create your order. Please try again later."},502);
 const orderRows=await inserted.json(),order=Array.isArray(orderRows)?orderRows[0]:null;
 if(!order?.id)return json({error:"The order could not be confirmed. Please contact MercySoul."},502);
 const callbackUrl=new URL("/",request.url).toString();
 const paystack=await paystackRequest(env,"/transaction/initialize",{method:"POST",body:JSON.stringify({email,amount:amountKobo,currency:"NGN",reference,callback_url:callbackUrl,metadata:{order_id:order.id,service_id:serviceId,customer_name:name}})});
 const result=await paystack.json().catch(()=>({}));
 if(!paystack.ok||!result.status||!result.data?.authorization_url){
  await supabaseRequest(env,"mercysoul_orders?id=eq."+encodeURIComponent(order.id),{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({status:"failed"})});
  return json({error:"The payment provider could not start checkout. Please try again or contact MercySoul."},502);
 }
 await supabaseRequest(env,"mercysoul_orders?id=eq."+encodeURIComponent(order.id),{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({paystack_access_code:result.data.access_code})});
 return json({authorization_url:result.data.authorization_url,reference},200);
}