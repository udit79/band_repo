import {galleryCards} from '../src/sheet-gallery.js'

export default async function handler(req,res){
 if(req.method!=='GET')return res.status(405).end()
 res.setHeader('Cache-Control','no-store')
 try{return res.status(200).json(await galleryCards())}
 catch{return res.status(503).json({error:'Gallery unavailable'})}
}
