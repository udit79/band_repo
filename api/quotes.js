import {quote} from '../quote.mjs'
import {notifyQuote} from '../services.mjs'

async function deliver(values,id){
 if(!process.env.DISCORD_WEBHOOK_URL)throw Error('Discord is not configured')
 await notifyQuote({...values,reference:id.slice(0,8).toUpperCase()})
}

export default function handler(req,res){
 if(req.method!=='POST')return res.status(405).end()
 const ip=req.headers['x-vercel-forwarded-for']?.split(',')[0]||req.socket.remoteAddress
 return quote(req,res,{deliver,ip,parsed:true})
}
