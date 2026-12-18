import {configReady,json,paystackRequest,supabaseRequest} from "../_lib.js";

async function validSignature(rawBody,signature,secret){
 if(!signature||!secret)return false;
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-512"},false,["sign"]);
 const signed=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(rawBody));
 const expected=Array.from(new Uint8Array(signed),b=>b.toString(16).padStart(2,"0")).join("");
 if(signature.length!==expected.length)return false;
 let diff=0;for(let i=0;i<expected.length;i++)diff|=expected.charCodeAt(i)^signature.charCodeAt(i);
 return diff===0;
}
export async function onRequestPost({request,env}){
 if(!configReady(env))return json({error:"Webhook is not configured."},503);
 const rawBody=await request.text();
 const signature=request.headers.get("x-paystack-signature")||"";
 if(!await validSignature(rawBody,signature,env.PAYSTACK_SECRET_KEY))return json({error:"Invalid webhook signature."},401);
 let event;try{event=JSON.parse(rawBody);}catch{return json({error:"Invalid event payload."},400);}
 if(event.event!=="charge.success")return json({received:true},200);
 const tx=event.data||{},reference=String(tx.reference||"");
 if(!/^MSD-[A-F0-9]{32}$/.test(reference))return json({received:true},200);
 const lookup=await supabaseRequest(env,"mercysoul_orders?reference=eq."+encodeURIComponent(reference)+"&select=id,amount_kobo,status&limit=1");
 if(!lookup.ok)return json({error:"Order lookup failed."},502);
 const rows=await lookup.json(),order=rows[0];if(!order)return json({received:true},200);
 if(order.status==="paid")return json({received:true},200);
 if(tx.status!=="success"||tx.currency!=="NGN"||Number(tx.amount)!==Number(order.amount_kobo))return json({error:"Transaction details do not match the order."},400);
 const updated=await supabaseRequest(env,"mercysoul_orders?id=eq."+encodeURIComponent(order.id)+"&status=eq.pending",{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({status:"paid",paystack_transaction_id:String(tx.id),paid_at:new Date().toISOString()})});
 if(!updated.ok)return json({error:"Order update failed."},502);
 return json({received:true},200);
}