const SERVICE_CATALOG = {
  graphics: { name: "Digital graphics", totalNgn: 10000 },
  branding: { name: "Branding package", totalNgn: 25000 },
  landing: { name: "Landing page", totalNgn: 35000 },
  website: { name: "Business website", totalNgn: 75000 },
  assistant: { name: "AI assistant", totalNgn: 50000 },
  automation: { name: "Workflow automation", totalNgn: 50000 }
};
export function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});}
export function serviceFor(id){return SERVICE_CATALOG[id]||null;}
export function supabaseReady(env){return Boolean(env.SUPABASE_URL&&env.SUPABASE_SERVICE_ROLE_KEY);}
export function configReady(env){return Boolean(supabaseReady(env)&&env.PAYSTACK_SECRET_KEY);}
export function validEmail(v){return typeof v==="string"&&v.length<=180&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}
export function clean(v,max=200){return typeof v==="string"?v.trim().slice(0,max):"";}
export function sameOrigin(request){const origin=request.headers.get("Origin");return !origin||origin===new URL(request.url).origin;}
export async function supabaseRequest(env,path,options={}){const base=env.SUPABASE_URL.replace(/\/$/,"");return fetch(base+"/rest/v1/"+path,{...options,headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,authorization:"Bearer "+env.SUPABASE_SERVICE_ROLE_KEY,"content-type":"application/json",...(options.headers||{})}});}
export async function paystackRequest(env,path,options={}){return fetch("https://api.paystack.co"+path,{...options,headers:{authorization:"Bearer "+env.PAYSTACK_SECRET_KEY,"content-type":"application/json",...(options.headers||{})}});}