import {configReady,json,paystackRequest,supabaseRequest} from "../_lib.js";
export async function onRequestGet({request,env}){
 if(!configReady(env))return json({error:"Payment verification is not configured."},503);
 const reference=new URL(request.url).searchParams.get("reference")||"";
 if(!/^MSD-[A-F0-9]{32}$/.test(reference))return json({error:"Invalid payment reference."},400);
 const lookup=await supabaseRequest(env,"mercysoul_orders?reference=eq."+encodeURIComponent(reference)+"&select=id,amount_kobo,status&limit=1");
 if(!lookup.ok)return json({error:"We could not find this order."},404);
 const rows=await lookup.json(),order=rows[0];if(!order)return json({error:"No order matches this payment reference."},404);
 if(order.status==="paid")return json({status:"paid",reference},200);
 const verified=await paystackRequest(env,"/transaction/verify/"+encodeURIComponent(reference)),result=await verified.json().catch(()=>({})),tx=result.data;
 if(!verified.ok||!result.status||tx?.status!=="success"||tx?.currency!=="NGN"||Number(tx?.amount)!==Number(order.amount_kobo))return json({status:"pending",error:"Payment has not been verified as successful. If you were charged, contact MercySoul with your reference."},202);
 const updated=await supabaseRequest(env,"mercysoul_orders?id=eq."+encodeURIComponent(order.id)+"&status=eq.pending",{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({status:"paid",paystack_transaction_id:String(tx.id),paid_at:new Date().toISOString()})});
 if(!updated.ok)return json({error:"Payment was verified but the order record could not be updated. Contact MercySoul with your reference."},502);
 return json({status:"paid",reference},200);
}