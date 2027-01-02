import {events} from '../services.mjs'

export default function handler(req,res){
 if(req.method!=='GET')return res.status(405).end()
 return events(req,res)
}
