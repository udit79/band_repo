import {randomUUID} from 'node:crypto'
const attempts=new Map()
setInterval(()=>attempts.clear(),600000).unref()
export async function quote(req,res,{deliver,ip,parsed=false}){
  const reply=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
  if(!req.headers['content-type']?.startsWith('application/json')||req.headers['sec-fetch-site']==='cross-site')return reply(403,{error:'Invalid request'})
  let body
  try{
   if(parsed){
    body=req.body
    if(typeof body==='string')body=JSON.parse(body)
    if(JSON.stringify(body).length>5000)return reply(413,{error:'Request too large'})
   }else{
    let data=''
    req.setEncoding('utf8')
    for await(const chunk of req){data+=chunk;if(data.length>5000)return reply(413,{error:'Request too large'})}
    body=JSON.parse(data)
   }
  }catch{return reply(400,{error:'Invalid request'})}
  const values={}
  for(const key of ['name','email','occasion','city','date','phone']) {
    const str=body?.[key]??''
    if(typeof str!=='string'||str.length>(key==='phone'?30:150))return reply(400,{error:'Check your event details.'})
    values[key]=str.trim()
  }
  const {name,email,occasion,city,date}=values
  if(!name||!city||(email&&!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))||!['Wedding','Private celebration','Corporate event','Festival or concert','Other'].includes(occasion))return reply(422,{error:'Check your contact details, occasion and city.'})
  if(date && (!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||Date.parse(date)<Date.now()-172800000))return reply(422,{error:'Check your event date.'})
  if(!/^\+?(?:[ ().-]*[0-9]){7,15}[ ().-]*$/.test(values.phone))return reply(422,{error:'Please enter a valid phone number.'})
  if((attempts.get(ip)||0)>=12)return reply(429,{error:'Please wait a few minutes before trying again.'})
  attempts.set(ip,(attempts.get(ip)||0)+1)
  const id=randomUUID()
  try{await deliver(values,id)}
  catch{return reply(503,{error:'Please try again later. We couldn’t confirm delivery of your request.'})}
  reply(201,{id})
}
